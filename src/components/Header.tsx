import React from 'react';
import { Music, Crown, ShieldAlert, Sparkles, User, Layers } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  user: UserProfile | null;
  onUpdateTier: (tier: 'free' | 'pro') => void;
  onShowAdmin: () => void;
  showAdmin: boolean;
  onLogout: () => void;
}

export default function Header({ user, onUpdateTier, onShowAdmin, showAdmin, onLogout }: HeaderProps) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md px-6 py-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-indigo-600/25 animate-pulse">
            <Music className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              Music Rebirth AI
            </h1>
            <p className="text-xs text-zinc-500 font-mono">VINTAGE RESTORATION & REMASTERING SUITE</p>
          </div>
        </div>

        {/* Dashboard Actions and Pricing Toggles */}
        <div className="flex items-center flex-wrap gap-4">
          {user ? (
            <>
              {/* Credits Display */}
              <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2">
                <div className="flex flex-col">
                  <span className="text-xs text-zinc-400">Restoration Credits</span>
                  <span className="text-sm font-bold font-mono text-zinc-100">
                    {user.tier === 'pro' ? 'Unlimited' : `${user.credits} / 3 Daily`}
                  </span>
                </div>
                {user.tier === 'free' && (
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                )}
                {user.tier === 'pro' && (
                  <Crown className="w-4 h-4 text-amber-400 fill-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
                )}
              </div>

              {/* Pricing Tier Toggle Buttons */}
              <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-1">
                <button
                  onClick={() => onUpdateTier('free')}
                  className={`px-3 py-1 text-xs rounded-md font-medium transition-all ${
                    user.tier === 'free'
                      ? 'bg-zinc-800 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Free Plan
                </button>
                <button
                  onClick={() => onUpdateTier('pro')}
                  className={`px-3 py-1 text-xs rounded-md font-medium flex items-center gap-1 transition-all ${
                    user.tier === 'pro'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-black shadow-sm font-bold'
                      : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
                  }`}
                >
                  <Crown className="w-3 h-3" />
                  Pro Plan (HD)
                </button>
              </div>

              {/* Admin Control Toggle */}
              <button
                onClick={onShowAdmin}
                className={`px-4 py-2 text-xs rounded-md border font-medium flex items-center gap-1.5 transition-all ${
                  showAdmin
                    ? 'bg-red-950/40 text-red-400 border-red-800/80'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {showAdmin ? 'Close Console' : 'Admin Console'}
              </button>

              {/* User badge */}
              <div className="flex items-center gap-2.5 pl-2 border-l border-zinc-800">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700">
                  <User className="w-4 h-4 text-zinc-300" />
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-medium text-zinc-200">{user.name}</span>
                  <span className="text-[10px] font-mono text-zinc-400 leading-none">{user.email}</span>
                </div>
                <button
                  onClick={onLogout}
                  className="text-xs text-red-400 hover:text-red-300 ml-2 font-mono cursor-pointer"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="text-xs font-mono text-zinc-500">Not Logged In</div>
          )}
        </div>

      </div>
    </header>
  );
}
