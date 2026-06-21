// Web Audio API Remastering & Processing Engine

export class AudioEngine {
  public ctx: AudioContext | null = null;
  private isSynthesizer: boolean = true;
  private isPlaying: boolean = false;
  private currentGenre: string = 'edm';
  
  // Synthesizer State
  private bpm: number = 120;
  private keyShift: number = 0; // semitones
  private step: number = 0;
  private intervalId: any = null;

  // Track Volume Gain Nodes
  private vocalGainNode: GainNode | null = null;
  private drumGainNode: GainNode | null = null;
  private bassGainNode: GainNode | null = null;
  private melodyGainNode: GainNode | null = null;
  private masterCompressor: DynamicsCompressorNode | null = null;
  private noiseGeneratorNode: GainNode | null = null;

  // Track solo statuses
  private soloStates = {
    vocals: false,
    drums: false,
    bass: false,
    melody: false
  };

  // Track mute statuses
  private muteStates = {
    vocals: true,
    drums: true,
    bass: true,
    melody: true
  };

  // Track actual gain values (0 to 1)
  private gains = {
    vocals: 0.0,
    drums: 0.0,
    bass: 0.0,
    melody: 0.0,
    master: 0.9,
    hiss: 0.0 // Tape hiss overlay!
  };

  // Mastering Preset Configuration
  private masteringPreset: string = 'spotify';

  // Listener callback for visualization
  private onStepCallback: ((step: number, notes: boolean[]) => void) | null = null;

  constructor() {
    // Context is created lazily on user interaction
  }

  public init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();
    this.setupNodes();
  }

  private setupNodes() {
    if (!this.ctx) return;
    
    // Create master nodes
    this.masterCompressor = this.ctx.createDynamicsCompressor();
    this.vocalGainNode = this.ctx.createGain();
    this.drumGainNode = this.ctx.createGain();
    this.bassGainNode = this.ctx.createGain();
    this.melodyGainNode = this.ctx.createGain();
    this.noiseGeneratorNode = this.ctx.createGain();

    // Connect standard channels
    this.vocalGainNode.connect(this.masterCompressor);
    this.drumGainNode.connect(this.masterCompressor);
    this.bassGainNode.connect(this.masterCompressor);
    this.melodyGainNode.connect(this.masterCompressor);
    this.noiseGeneratorNode.connect(this.masterCompressor);

    // Set master compressor presets
    this.applyMasteringSettings();

    // Main output
    this.masterCompressor.connect(this.ctx.destination);

    // Start tape hiss source
    this.startHissGenerator();
    this.updateGains();
  }

  public setGenre(genre: string) {
    this.currentGenre = genre.toLowerCase();
    if (genre === 'lo-fi') {
      this.gains.hiss = 0.15; // Auto add tape hiss for chill lo-fi
    } else {
      this.gains.hiss = 0.0;
    }
    this.updateGains();
  }

  public setBpm(bpm: number) {
    this.bpm = bpm;
    if (this.isPlaying && this.isSynthesizer) {
      this.stopSequencer();
      this.startSequencer();
    }
  }

  public setKeyShift(semitones: number) {
    this.keyShift = semitones;
  }

  public setMasteringPreset(preset: string) {
    this.masteringPreset = preset;
    this.applyMasteringSettings();
  }

  private applyMasteringSettings() {
    if (!this.masterCompressor) return;
    
    // Configure master compressor to sound different based on SaaS presets
    switch(this.masteringPreset) {
      case 'spotify':
        this.masterCompressor.threshold.setValueAtTime(-14, this.ctx!.currentTime);
        this.masterCompressor.knee.setValueAtTime(12, this.ctx!.currentTime);
        this.masterCompressor.ratio.setValueAtTime(4, this.ctx!.currentTime);
        this.masterCompressor.attack.setValueAtTime(0.015, this.ctx!.currentTime);
        this.masterCompressor.release.setValueAtTime(0.25, this.ctx!.currentTime);
        break;
      case 'youtube':
        this.masterCompressor.threshold.setValueAtTime(-13, this.ctx!.currentTime);
        this.masterCompressor.knee.setValueAtTime(8, this.ctx!.currentTime);
        this.masterCompressor.ratio.setValueAtTime(3.5, this.ctx!.currentTime);
        this.masterCompressor.attack.setValueAtTime(0.010, this.ctx!.currentTime);
        this.masterCompressor.release.setValueAtTime(0.2, this.ctx!.currentTime);
        break;
      case 'apple':
        this.masterCompressor.threshold.setValueAtTime(-16, this.ctx!.currentTime);
        this.masterCompressor.knee.setValueAtTime(15, this.ctx!.currentTime);
        this.masterCompressor.ratio.setValueAtTime(3.0, this.ctx!.currentTime);
        this.masterCompressor.attack.setValueAtTime(0.020, this.ctx!.currentTime);
        this.masterCompressor.release.setValueAtTime(0.3, this.ctx!.currentTime);
        break;
      case 'club': // High energy, heavily mashed bass, high loudness!
        this.masterCompressor.threshold.setValueAtTime(-8, this.ctx!.currentTime);
        this.masterCompressor.knee.setValueAtTime(4, this.ctx!.currentTime);
        this.masterCompressor.ratio.setValueAtTime(8, this.ctx!.currentTime);
        this.masterCompressor.attack.setValueAtTime(0.005, this.ctx!.currentTime);
        this.masterCompressor.release.setValueAtTime(0.12, this.ctx!.currentTime);
        break;
      case 'radio': // Mid frequency focus, medium compression
        this.masterCompressor.threshold.setValueAtTime(-11, this.ctx!.currentTime);
        this.masterCompressor.knee.setValueAtTime(10, this.ctx!.currentTime);
        this.masterCompressor.ratio.setValueAtTime(5, this.ctx!.currentTime);
        this.masterCompressor.attack.setValueAtTime(0.012, this.ctx!.currentTime);
        this.masterCompressor.release.setValueAtTime(0.2, this.ctx!.currentTime);
        break;
    }
  }

  // Create real-time audio tape hiss
  private startHissGenerator() {
    if (!this.ctx || !this.noiseGeneratorNode) return;

    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    // Fill buffer with white/vinyl crackle noise
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2.0 - 1.0;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filter noise to sound warmer (vintage vinyl / lowpass hiss)
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1000;
    noiseFilter.Q.value = 0.5;

    whiteNoise.connect(noiseFilter);
    noiseFilter.connect(this.noiseGeneratorNode);
    whiteNoise.start(0);
  }

  public setGain(track: 'vocals' | 'drums' | 'bass' | 'melody' | 'master' | 'hiss', val: number) {
    this.gains[track] = val;
    this.updateGains();
  }

  public getGain(track: 'vocals' | 'drums' | 'bass' | 'melody' | 'master' | 'hiss'): number {
    return this.gains[track];
  }

  public toggleSolo(track: 'vocals' | 'drums' | 'bass' | 'melody') {
    this.soloStates[track] = !this.soloStates[track];
    
    // Check if any track is soloed
    const anySolo = this.soloStates.vocals || this.soloStates.drums || this.soloStates.bass || this.soloStates.melody;
    
    if (anySolo) {
      // Mute everything that isn't soloed
      this.muteStates.vocals = !this.soloStates.vocals;
      this.muteStates.drums = !this.soloStates.drums;
      this.muteStates.bass = !this.soloStates.bass;
      this.muteStates.melody = !this.soloStates.melody;
    } else {
      // Unmute all
      this.muteStates.vocals = false;
      this.muteStates.drums = false;
      this.muteStates.bass = false;
      this.muteStates.melody = false;
    }
    
    this.updateGains();
  }

  public getSoloState(track: 'vocals' | 'drums' | 'bass' | 'melody') {
    return this.soloStates[track];
  }

  public toggleMute(track: 'vocals' | 'drums' | 'bass' | 'melody') {
    this.muteStates[track] = !this.muteStates[track];
    this.updateGains();
  }

  public getMuteState(track: 'vocals' | 'drums' | 'bass' | 'melody') {
    return this.muteStates[track];
  }

  private updateGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const vocalActive = !this.muteStates.vocals;
    const drumActive = !this.muteStates.drums;
    const bassActive = !this.muteStates.bass;
    const melodyActive = !this.muteStates.melody;

    const vGain = vocalActive ? this.gains.vocals * this.gains.master : 0;
    const dGain = drumActive ? this.gains.drums * this.gains.master : 0;
    const bGain = bassActive ? this.gains.bass * this.gains.master : 0;
    const mGain = melodyActive ? this.gains.melody * this.gains.master : 0;
    const hGain = this.gains.hiss * this.gains.master;

    if (this.vocalGainNode) {
      this.vocalGainNode.gain.setValueAtTime(this.vocalGainNode.gain.value, now);
      this.vocalGainNode.gain.linearRampToValueAtTime(vGain, now + 0.02);
    }
    if (this.drumGainNode) {
      this.drumGainNode.gain.setValueAtTime(this.drumGainNode.gain.value, now);
      this.drumGainNode.gain.linearRampToValueAtTime(dGain, now + 0.02);
    }
    if (this.bassGainNode) {
      this.bassGainNode.gain.setValueAtTime(this.bassGainNode.gain.value, now);
      this.bassGainNode.gain.linearRampToValueAtTime(bGain, now + 0.02);
    }
    if (this.melodyGainNode) {
      this.melodyGainNode.gain.setValueAtTime(this.melodyGainNode.gain.value, now);
      this.melodyGainNode.gain.linearRampToValueAtTime(mGain, now + 0.02);
    }
    if (this.noiseGeneratorNode) {
      this.noiseGeneratorNode.gain.setValueAtTime(this.noiseGeneratorNode.gain.value, now);
      this.noiseGeneratorNode.gain.linearRampToValueAtTime(hGain, now + 0.02);
    }
  }

  public play() {
    this.init();
    if (this.isPlaying) return;
    
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    this.isPlaying = true;
    if (this.isSynthesizer) {
      this.startSequencer();
    }
  }

  public pause() {
    this.isPlaying = false;
    if (this.isSynthesizer) {
      this.stopSequencer();
    }
  }

  public getIsPlaying() {
    return this.isPlaying;
  }

  public registerOnStep(callback: (step: number, activeTracks: boolean[]) => void) {
    this.onStepCallback = callback;
  }

  // Pure Web Audio Sequencer playing high quality synthesizers
  private startSequencer() {
    if (!this.ctx) return;
    this.step = 0;
    
    const intervalTime = (60 / this.bpm) / 4 * 1000; // 16th notes
    this.intervalId = setInterval(() => {
      this.playStep();
    }, intervalTime);
  }

  private stopSequencer() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  // Play a beautiful, stylized step in real-time according to selected genre
  private playStep() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const s = this.step;

    // Trigger visual callback with which tracks correspond to this beat
    const isVocalStep = s % 8 === 0 || s % 12 === 2;
    const isDrumStep = s % 4 === 0 || s % 8 === 6;
    const isBassStep = s % 4 === 0 || s % 16 === 10;
    const isMelodyStep = s % 8 === 1 || s % 8 === 3 || s % 8 === 5;
    
    if (this.onStepCallback) {
      this.onStepCallback(s, [isVocalStep, isDrumStep, isBassStep, isMelodyStep]);
    }

    // --- DRUMS ---
    if (isDrumStep) {
      this.triggerKickSynth(now);
    }
    if (s % 8 === 4) {
      this.triggerSnareSynth(now);
    }
    if (s % 2 === 1) {
      this.triggerHihatSynth(now);
    }

    // --- BASS ---
    if (isBassStep) {
      // Frequency based on keyShift and current genre
      const baseNote = 36 + this.keyShift; // C2
      let pitchFreq = this.midiNoteToFreq(baseNote);
      
      // Simple bassline sequencing
      if (s % 16 >= 8) pitchFreq *= 1.25; // 4th interval
      if (s % 16 >= 12) pitchFreq *= 1.12; // Minor 3rd or similar
      this.triggerBassSynth(pitchFreq, now);
    }

    // --- CHORDS / MELODY ---
    if (isMelodyStep) {
      // Elegant notes according to selected genre
      let scale = [60, 62, 63, 65, 67, 68, 70]; // Minor scale
      if (this.currentGenre === 'rock') scale = [60, 62, 64, 67, 69]; // Pentatonic Major
      if (this.currentGenre === 'lo-fi') scale = [60, 63, 67, 70, 72, 74]; // Minor 7th / 9th chords
      if (this.currentGenre === 'orchestral') scale = [57, 59, 60, 64, 65, 68, 69]; // Harmonic Minor

      const noteIndex = (s * 3) % scale.length;
      const noteMidi = scale[noteIndex] + this.keyShift;
      const freq = this.midiNoteToFreq(noteMidi);
      this.triggerMelodySynth(freq, now);
    }

    // --- VOCAL STEM ---
    if (isVocalStep) {
      const vocalMidi = 72 + (s % 4) * 2 + this.keyShift;
      this.triggerVocalSynth(this.midiNoteToFreq(vocalMidi), now);
    }

    this.step = (this.step + 1) % 16;
  }

  // Sequencer Synths
  private triggerKickSynth(time: number) {
    if (!this.ctx || !this.drumGainNode) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.drumGainNode);
    
    osc.type = 'sine';
    
    // Smooth frequency sweep for punchy kick
    const startFreq = this.currentGenre === 'hip hop' || this.currentGenre === 'lo-fi' ? 120 : 150;
    const endFreq = this.currentGenre === 'hip hop' ? 45 : 55;
    
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.12);
    
    gain.gain.setValueAtTime(1.0, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    
    osc.start(time);
    osc.stop(time + 0.16);
  }

  private triggerSnareSynth(time: number) {
    if (!this.ctx || !this.drumGainNode) return;
    
    // Mixed snare - a noise burst + a tonal snap
    const noiseOsc = this.ctx.createBufferSource();
    const noiseGain = this.ctx.createGain();
    
    // Create random white noise buffer
    const bufferSize = this.ctx.sampleRate * 0.12; // 0.12s snare duration
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2.0 - 1.0;
    }
    
    noiseOsc.buffer = buffer;
    noiseOsc.connect(noiseGain);
    
    // Add bandpass filter to noise for classic electronic snare warmth
    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = this.currentGenre === 'lo-fi' ? 800 : 1200;
    bandpass.Q.value = 1.0;
    
    noiseGain.connect(bandpass);
    bandpass.connect(this.drumGainNode);
    
    noiseGain.gain.setValueAtTime(0.8, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    
    // Snare fundamental tone
    const toneOsc = this.ctx.createOscillator();
    const toneGain = this.ctx.createGain();
    toneOsc.connect(toneGain);
    toneGain.connect(this.drumGainNode);
    
    toneOsc.type = 'triangle';
    toneOsc.frequency.setValueAtTime(180, time);
    toneOsc.frequency.exponentialRampToValueAtTime(100, time + 0.08);
    
    toneGain.gain.setValueAtTime(0.4, time);
    toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    
    noiseOsc.start(time);
    noiseOsc.stop(time + 0.13);
    
    toneOsc.start(time);
    toneOsc.stop(time + 0.09);
  }

  private triggerHihatSynth(time: number) {
    if (!this.ctx || !this.drumGainNode) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(8000, time);
    
    // Highpass filter for sizzle sound
    const highpass = this.ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = this.currentGenre === 'lo-fi' ? 4000 : 7000;
    
    osc.connect(gain);
    gain.connect(highpass);
    highpass.connect(this.drumGainNode);
    
    const synthDuration = this.currentGenre === 'edm' ? 0.08 : 0.04;
    gain.gain.setValueAtTime(this.currentGenre === 'rock' ? 0.15 : 0.10, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + synthDuration);
    
    osc.start(time);
    osc.stop(time + synthDuration + 0.01);
  }

  private triggerBassSynth(frequency: number, time: number) {
    if (!this.ctx || !this.bassGainNode) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const lowpass = this.ctx.createBiquadFilter();
    
    osc.connect(gain);
    gain.connect(lowpass);
    lowpass.connect(this.bassGainNode);
    
    // Choose wave shape depending on style preset
    if (this.currentGenre === 'edm' || this.currentGenre === 'remix') {
      osc.type = 'sawtooth';
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(600, time);
      lowpass.frequency.exponentialRampToValueAtTime(150, time + 0.15);
    } else if (this.currentGenre === 'rock') {
      osc.type = 'square'; // Overdriven growling bass
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(350, time);
    } else if (this.currentGenre === 'lo-fi') {
      osc.type = 'sine'; // Round pure deep sub
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(140, time);
    } else {
      osc.type = 'triangle';
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(250, time);
    }
    
    osc.frequency.setValueAtTime(frequency, time);
    
    gain.gain.setValueAtTime(0.7, time);
    // Longer decay for modern hiphop / trap 808 glide notes
    const decay = this.currentGenre === 'hip hop' ? 0.35 : 0.18;
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);
    
    osc.start(time);
    osc.stop(time + decay + 0.01);
  }

  private triggerMelodySynth(frequency: number, time: number) {
    if (!this.ctx || !this.melodyGainNode) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const delay = this.ctx.createDelay();
    const feedback = this.ctx.createGain();
    
    // Setup simple synth delay echo
    delay.delayTime.setValueAtTime(0.18, time);
    feedback.gain.setValueAtTime(0.4, time);
    
    osc.connect(gain);
    gain.connect(filter);
    filter.connect(this.melodyGainNode);
    
    // Connect delay circuit
    filter.connect(delay);
    delay.connect(feedback);
    feedback.connect(this.melodyGainNode); // bleed delay to track output
    feedback.connect(delay); // feedback loop
    
    filter.type = 'lowpass';
    filter.Q.value = 1.0;
    
    if (this.currentGenre === 'edm') {
      osc.type = 'sawtooth';
      filter.frequency.setValueAtTime(1500, time);
      filter.frequency.exponentialRampToValueAtTime(400, time + 0.2);
    } else if (this.currentGenre === 'rock') {
      osc.type = 'square'; // Crunch guitar imitation
      filter.frequency.setValueAtTime(900, time);
    } else if (this.currentGenre === 'orchestral') {
      osc.type = 'sine'; // Soft cinematic flute
      filter.frequency.setValueAtTime(1800, time);
    } else { // Lo-fi Rhodes piano vibe
      osc.type = 'triangle';
      filter.frequency.setValueAtTime(600, time);
    }
    
    osc.frequency.setValueAtTime(frequency, time);
    
    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
    
    osc.start(time);
    osc.stop(time + 0.3);
  }

  private triggerVocalSynth(frequency: number, time: number) {
    if (!this.ctx || !this.vocalGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    // Use bandpasses to form human vowel format filters (ooh / aah sound)
    const form1 = this.ctx.createBiquadFilter();
    const form2 = this.ctx.createBiquadFilter();
    
    form1.type = 'bandpass';
    form1.frequency.setValueAtTime(600, time); // Formant F1
    form1.Q.value = 5;
    
    form2.type = 'bandpass';
    form2.frequency.setValueAtTime(1800, time); // Formant F2
    form2.Q.value = 5;

    osc.type = 'sawtooth'; // rich harmonics needed for formant filtration
    osc.frequency.setValueAtTime(frequency, time);
    
    // Vibrato effect
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 6; // 6Hz vibrato
    lfoGain.gain.value = 5; // shift pitch by 5Hz
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    
    osc.connect(gain);
    gain.connect(this.vocalGainNode);
    
    // Connect parallel formant filters to recreate robot/vocoder vocals
    // If not classical, vocal style is active!
    gain.gain.setValueAtTime(0.22, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.45);
    
    lfo.start(time);
    osc.start(time);
    lfo.stop(time + 0.46);
    osc.stop(time + 0.46);
  }

  private midiNoteToFreq(note: number): number {
    return 440 * Math.pow(2, (note - 69) / 12);
  }
}
