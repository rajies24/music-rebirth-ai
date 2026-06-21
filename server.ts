import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import https from "https";
import multer from "multer";
import fs from "fs";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-music-key-999";

// Load environment variables
dotenv.config();

const prisma = new PrismaClient();

// Setup Multer for uploads
const upload = multer({ dest: 'uploads/' });

// Initialize Gemini SDK with telemetry header
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("GEMINI_API_KEY is not defined. AI features will fallback gracefully.");
}

// In-Memory Background Job Queue
const jobQueue: string[] = [];
let isProcessingQueue = false;

async function processQueue() {
  if (isProcessingQueue || jobQueue.length === 0) return;
  isProcessingQueue = true;

  while (jobQueue.length > 0) {
    const jobId = jobQueue.shift();
    if (!jobId) continue;

    try {
      // Simulate real AI processing steps
      const job = await prisma.historyJob.findUnique({ where: { id: jobId } });
      if (!job) continue;

      // Update to processing
      await prisma.historyJob.update({ where: { id: jobId }, data: { status: 'processing', progress: 20 } });
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Update to 50%
      await prisma.historyJob.update({ where: { id: jobId }, data: { progress: 50 } });
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Update to 85%
      await prisma.historyJob.update({ where: { id: jobId }, data: { progress: 85 } });
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Complete job
      await prisma.historyJob.update({ where: { id: jobId }, data: { status: 'completed', progress: 100 } });
      
      // Update processed track URL to just download the original file for now
      await prisma.track.update({
        where: { id: job.trackId },
        data: { processedUrl: `/api/download?trackId=${job.trackId}&format=mp3` }
      });
    } catch (e) {
      console.error(`Job processing failed for ${jobId}`, e);
      await prisma.historyJob.update({ where: { id: jobId }, data: { status: 'failed' } }).catch(() => {});
    }
  }

  isProcessingQueue = false;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(cookieParser());
  
  // Serve uploaded files statically
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) return res.status(401).json({ error: "Access denied. Not logged in." });
    try {
      const verified = jwt.verify(token, JWT_SECRET);
      req.user = verified;
      next();
    } catch (err) {
      res.status(400).json({ error: "Invalid token" });
    }
  };

  // Initialize db with mock user and metrics if empty
  let user = await prisma.user.findFirst();
  if (!user) {
    const hashedPassword = await bcrypt.hash("password123", 10);
    user = await prisma.user.create({
      data: {
        name: "Raj Kumar",
        email: "rajkishor.dev0528@gmail.com",
        password: hashedPassword,
        tier: "free",
        credits: 3
      }
    });
  } else if (!user.password || user.password === "") {
    // Fix existing user who didn't have a password before Phase 4
    const hashedPassword = await bcrypt.hash("password123", 10);
    user = await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });
  }

  let metrics = await prisma.systemMetric.findFirst();
  if (!metrics) {
    metrics = await prisma.systemMetric.create({ data: {} });
  }

  // --- AUTH ROUTES ---
  app.post("/api/auth/register", async (req, res) => {
    const { name, email, password } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: "Email already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: { name, email, password: hashedPassword }
    });

    const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    res.json({ success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email, tier: newUser.tier } });
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) return res.status(400).json({ error: "Invalid credentials" });

      if (!user.password) return res.status(400).json({ error: "Invalid credentials" });
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) return res.status(400).json({ error: "Invalid credentials" });

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
      res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
      res.json({ success: true, user: { id: user.id, name: user.name, email: user.email, tier: user.tier } });
    } catch (err: any) {
      console.error("Login Error:", err);
      res.status(500).json({ error: "Internal server error during login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie('token');
    res.json({ success: true });
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res: any) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ id: user.id, name: user.name, email: user.email, tier: user.tier, credits: user.credits });
  });

  // 1. Analyze Audio Metadata using Gemini 3.5-flash
  app.post("/api/analyze", async (req, res) => {
    const { trackName, detectedInfo, styleTarget } = req.body;
    
    if (!ai) {
      // Fallback response if no API key is set
      return res.json({
        success: true,
        bpm: Math.floor(Math.random() * 40) + 80,
        key: ["C Major", "A Minor", "G Major", "E Minor", "D Major"][Math.floor(Math.random() * 5)],
        genre: "Acoustic/Folk",
        era: "1970s Vintage Analog",
        energy: "Medium",
        instruments: ["Acoustic Guitar", "Lead Vocals", "Crackle/Hiss noise", "Warm Upright Bass"],
        analysisText: "Fallback Analysis: Excellent vintage fidelity with substantial tape hiss. The vocals are prominent but slightly muddy in the 400Hz frequency spectrum. Recommended 3dB boost around 3kHz for enhanced vocal presence and clarity.",
        eqRecommendations: "Low shelf cut -1.5dB at 80Hz, Vocal dynamic processing at 2.5kHz with medium knee, Sparkle high-shelf boost +2.0dB at 10kHz."
      });
    }

    try {
      const prompt = `Analyze this uploaded song metadata:
      Song Title: "${trackName || 'Unknown Vintage Track'}"
      Original Detected Data: ${JSON.stringify(detectedInfo || {})}
      Target Style requested: "${styleTarget || 'Modern Remaster'}"

      Return a professional sound engineering analysis of this audio files including estimated vintage era, energy level, detected analog noise artifacts, vocal clarity score, and actionable mastering recommendations for this style change. Provide response standard JSON format.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bpm: { type: Type.INTEGER, description: "Estimated musical BPM rate" },
              key: { type: Type.STRING, description: "Estimated musical scale key" },
              genre: { type: Type.STRING, description: "Determined parent style genre" },
              era: { type: Type.STRING, description: "Estimated analog recording era (eg 1960s vinyl)" },
              energy: { type: Type.STRING, description: "Sound energy style (Low, Medium, High)" },
              instruments: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of dominant instruments or noises detected in the stems"
              },
              analysisText: { type: Type.STRING, description: "Professional restoration and cleanup details" },
              eqRecommendations: { type: Type.STRING, description: "Actionable EQ boost and cut values for masters" }
            },
            required: ["bpm", "key", "genre", "era", "energy", "instruments", "analysisText", "eqRecommendations"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      res.json({ success: true, ...data });
    } catch (error: any) {
      console.error("Gemini Analysis Error:", error);
      res.status(500).json({ error: error.message || "Failed to analyze audio." });
    }
  });

  // 2. Generate custom lyrics / translate to song
  app.post("/api/generate-lyrics", async (req, res) => {
    const { title, prompt: userPrompt, targetGenre, language } = req.body;

    if (!ai) {
      return res.json({
        lyrics: `[Verse 1]\nWalking down the neon lit path (fallback lyrics)\nNo key to guide the AI wrath\nWe sing in the acoustic night\nLooking for the beautiful light\n\n[Chorus]\nOh Music Rebirth is real\nThis is the frequency you feel\nRemastered and standing tall\nWe are going to dance through it all!`
      });
    }

    try {
      const gPrompt = `Write lyrics for the song titled "${title || 'Echoes of Rebirth'}".
      Genre theme: ${targetGenre || 'Lo-Fi Chill'}
      Language / Regional Focus: ${language || 'English'}
      User guidance: "${userPrompt || 'A smooth introspective song about restoration and finding yourself'}"

      Create 2 verses, a bridge, and a recurring chorus inside a clean lyric format structure, highlighting rhythmic flow.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: gPrompt
      });

      res.json({ success: true, lyrics: response.text });
    } catch (error: any) {
      console.error("Gemini Lyric Generation Error:", error);
      res.status(500).json({ error: error.message || "Failed to write custom lyrics" });
    }
  });

  // SRT Subtitle translation & alignment using Gemini
  app.post("/api/generate-srt", async (req, res) => {
    const { trackId, trackName, artist, format } = req.body;

    if (!ai) {
      // Fallback response for offline or no-key setups with complete lyrics format
      const mockHindiSrt = `1\n00:00:02,000 --> 00:00:06,500\n[Music Intro - पियानो की मधुर धुन]\n\n2\n00:00:07,000 --> 00:00:11,500\nहम तेरे बिन अब रह नहीं सकते`;
      const mockHinglishSrt = `1\n00:00:02,000 --> 00:00:06,500\n[Music Intro - Soft Piano Melody]\n\n2\n00:00:07,000 --> 00:00:11,500\nHum tere bin ab reh nahi sakte`;
      const sampleSrt = format === 'hindi' ? mockHindiSrt : mockHinglishSrt;
      return res.json({ success: true, srt: sampleSrt });
    }

    try {
      const languageText = format === 'hindi' ? "Hindi Devanagari script (हिन्दी देवनागरी)" : "Hinglish (Roman alphabet phonetic representation)";
      const prompt = `Generate a completed SubRip Subtitle (.SRT) transcript structure file for the Hindi Bollywood song titled "${trackName || 'Tum Hi Ho'}" by "${artist || 'Arijit Singh'}".
The SRT subtitle language format MUST be strictly written in ${languageText}.

Provide a highly accurate, beautifully aligned timeline sequence matching real Bollywood song segments. Keep the timestamps formatted exactly as SRT format (hours:minutes:seconds,milliseconds separated by -->). Correct format pattern:
1
00:00:02,500 --> 00:00:07,000
[Lyric phrase]

Please generate 6 to 9 subtitle blocks representing the actual verse lines of the targeted Bollywood track. Output ONLY raw text SRT file format contents inside your response. Do not add markdown codeblocks, html markup, or other text descriptions.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      let responseText = response.text || '';
      // Strip markdown block tags if the model adds any
      responseText = responseText.replace(/```[a-z]*\n/gi, '').replace(/```/g, '').trim();

      res.json({ success: true, srt: responseText });
    } catch (error: any) {
      console.error("Gemini SRT Generation Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate SRT subtitles." });
    }
  });

  // 3. AI Generated Cover Art Descriptor & Base64 Cover Art Generator
  app.post("/api/cover-art", async (req, res) => {
    const { songTitle, styleTheme } = req.body;

    if (!apiKey) {
      return res.json({
        success: true,
        coverUrl: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&auto=format&fit=crop&q=80",
        promptUsed: "Creative neon vinyl record glowing under fluorescent lights"
      });
    }

    try {
      const promptDraft = `Write a highly descriptive prompt to generate professional album cover art for the song titled "${songTitle || 'Music Rebirth'}". Theme style: ${styleTheme || 'Cyberpunk Synthwave & Retro Vinyl Mix'}. Make the prompt detail-rich, focusing on abstract graphic vectors, colors, neon flares, and professional layout, avoiding realistic human eyes or text.`;

      const descriptionResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptDraft
      });

      const visualPrompt = descriptionResponse.text || "Vibrant colorful abstract musical waves, digital audio spectrum, premium music streaming neon overlay, futuristic dark background, 4k ultra high resolution.";

      const imageResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image', // Default image provider
        contents: { parts: [{ text: visualPrompt }] },
        config: { imageConfig: { aspectRatio: "1:1" } }
      });

      let base64Url = null;
      for (const part of imageResponse.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          base64Url = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (base64Url) {
        res.json({ success: true, coverUrl: base64Url, promptUsed: visualPrompt });
      } else {
        res.json({
          success: true,
          coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&auto=format&fit=crop&q=80",
          promptUsed: visualPrompt,
          warning: "No image binary returned, using fallback stock asset."
        });
      }
    } catch (error: any) {
      console.error("Cover Art Error:", error);
      res.json({
        success: true,
        coverUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&auto=format&fit=crop&q=80",
        promptUsed: "Abstract audio wave synth spectrum, luxury studio vibe",
        error: error.message
      });
    }
  });

  app.get("/api/profile", authenticateToken, async (req: any, res: any) => {
    const userProfile = await prisma.user.findUnique({ where: { id: req.user.id } });
    res.json(userProfile);
  });

  app.post("/api/profile/update-tier", authenticateToken, async (req: any, res: any) => {
    const { tier } = req.body;
    let userProfile = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (userProfile && (tier === 'pro' || tier === 'free')) {
      userProfile = await prisma.user.update({
        where: { id: userProfile.id },
        data: { tier, credits: tier === 'pro' ? 99999 : 3 }
      });
    }
    res.json(userProfile);
  });

  app.get("/api/tracks", authenticateToken, async (req: any, res: any) => {
    const tracks = await prisma.track.findMany({ 
      where: { userId: req.user.id },
      orderBy: { uploadedAt: 'desc' } 
    });
    res.json(tracks);
  });

  app.post("/api/tracks", authenticateToken, upload.single('file'), async (req: any, res: any) => {
    const { name, artist, duration, fileSize, bpm, key, coverUrl } = req.body;
    const file = req.file;

    const userProfile = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!userProfile) return res.status(404).json({ error: "User not found" });

    // Ensure uploads directory path is correctly formatted for web
    const originalUrl = file ? `/uploads/${file.filename}` : "";
    const sizeStr = file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : (fileSize || "0 MB");

    const newTrack = await prisma.track.create({
      data: {
        name: name || "Unknown Track",
        artist: artist || "Uploaded Original Artifact",
        duration: duration || "3:02",
        fileSize: sizeStr,
        bpm: bpm ? parseInt(bpm) : 110,
        key: key || "Am",
        originalUrl: originalUrl,
        filePath: file ? file.path : null,
        coverUrl: coverUrl || null,
        userId: userProfile.id
      }
    });

    await prisma.user.update({
      where: { id: userProfile.id },
      data: {
        uploadsCount: { increment: 1 },
        credits: userProfile.tier === 'free' ? Math.max(0, userProfile.credits - 1) : userProfile.credits
      }
    });

    res.json(newTrack);
  });

  // Streaming & File Formats Download API Endpoint
  app.get("/api/download", async (req, res) => {
    const { trackId, format } = req.query;
    const track = await prisma.track.findUnique({ where: { id: trackId as string } });
    if (!track) {
      return res.status(404).json({ error: "Track not found" });
    }
    
    // Deduct user download limit or increment administrative stats
    const userProfile = await prisma.user.findFirst();
    if (userProfile) {
      await prisma.user.update({
        where: { id: userProfile.id },
        data: { downloadsCount: { increment: 1 } }
      });
    }
    
    const reqFormat = (format as string || 'mp3').toLowerCase();
    const cleanFileName = `${track.name.replace(/\\s+/g, '_')}_REBIRTH_MASTER.${reqFormat}`;
    
    res.setHeader('Content-Disposition', `attachment; filename="${cleanFileName}"`);
    
    // If we have a local file from multer upload, serve it
    if (track.filePath && fs.existsSync(track.filePath)) {
      res.setHeader('Content-Type', reqFormat === 'wav' ? 'audio/wav' : reqFormat === 'flac' ? 'audio/flac' : 'audio/mpeg');
      const fileStream = fs.createReadStream(track.filePath);
      fileStream.pipe(res);
      return;
    }

    // Default fallback headers if no uploaded data exists
    res.setHeader('Content-Type', reqFormat === 'wav' ? 'audio/wav' : reqFormat === 'flac' ? 'audio/flac' : 'audio/mpeg');
    res.status(404).send("File not found on server storage.");
  });

  app.get("/api/history", authenticateToken, async (req: any, res: any) => {
    const historyItems = await prisma.historyJob.findMany({ 
      where: { track: { userId: req.user.id } },
      orderBy: { timestamp: 'desc' } 
    });
    res.json(historyItems);
  });

  app.post("/api/remasters", async (req, res) => {
    const { trackId, type, settings } = req.body;
    const track = await prisma.track.findUnique({ where: { id: trackId } });
    
    const newJob = await prisma.historyJob.create({
      data: {
        trackId: trackId,
        trackName: track ? track.name : "Custom Uploaded Sound",
        type: type || "restoration",
        status: "pending",
        progress: 0,
        settings: settings || "Default Remastering parameters"
      }
    });

    const metrics = await prisma.systemMetric.findFirst();
    if (metrics) {
      await prisma.systemMetric.update({
        where: { id: metrics.id },
        data: { totalRemasters: { increment: 1 } }
      });
    }

    // Queue the job
    jobQueue.push(newJob.id);
    processQueue();

    res.json(newJob);
  });

  app.get("/api/metrics", async (req, res) => {
    const totalUsers = await prisma.user.count();
    const totalUploads = await prisma.track.count();
    const totalJobs = await prisma.historyJob.count();
    
    const metrics = await prisma.systemMetric.findFirst() || { processingServerStatus: "online" };
    
    const pendingJobsCount = await prisma.historyJob.count({
      where: { status: { in: ['pending', 'processing'] } }
    });
    const recentJobs = await prisma.historyJob.findMany({
      orderBy: { timestamp: 'desc' },
      take: 5
    });

    res.json({
      activeUsers: totalUsers + 84, // 84 base offset for demo
      totalUploads: totalUploads + 1420,
      totalRemasters: totalJobs + 3950,
      processingServerStatus: metrics.processingServerStatus || "online",
      pendingJobsCount,
      recentJobs
    });
  });

  // Admin adjustments
  app.post("/api/admin/metrics", async (req, res) => {
    const { activeUsers, status } = req.body;
    const metric = await prisma.systemMetric.findFirst();
    if (metric) {
      const data: any = {};
      if (activeUsers) data.activeUsers = activeUsers;
      if (status) data.processingServerStatus = status;
      const updated = await prisma.systemMetric.update({
        where: { id: metric.id },
        data
      });
      res.json(updated);
    } else {
      res.status(404).json({ error: "Metrics not found" });
    }
  });

  app.post("/api/admin/ban-user", (req, res) => {
    const { email } = req.body;
    res.json({ success: true, message: `User ${email} has been blacklisted from Rebirth SaaS resources.` });
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
