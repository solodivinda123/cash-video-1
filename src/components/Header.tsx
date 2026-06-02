/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Tv, Wallet, User as UserIcon, LogOut, ShieldAlert, Sparkles, SwitchCamera, Key, Mail } from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  onLogout: () => void;
  onSwitchUser: (userId: string) => void;
  allUsers: User[];
  onOpenAuthModal: () => void;
  activeView?: string;
}

export function Header({
  currentUser,
  onLogout,
  onSwitchUser,
  allUsers,
  onOpenAuthModal,
  activeView
}: HeaderProps) {
  const [showSimMenu, setShowSimMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#070B14]/80 backdrop-blur-md border-b border-white/5 px-4 py-3 flex items-center justify-between">
      {/* Platform Branding */}
      <div id="yt-logo-container" className="flex items-center gap-2">
        <div className="w-10 h-10 bg-gradient-to-tr from-[#F59E0B] to-[#B45309] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.3)]">
          <Tv className="w-6 h-6 text-white stroke-[2.5]" />
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-lg tracking-wider bg-gradient-to-r from-white via-gray-100 to-amber-400 bg-clip-text text-transparent">
            CASHVIDEO
          </span>
          <span className="text-[10px] text-amber-500 font-mono tracking-widest font-bold -mt-1">
            REWARDS NETWORK
          </span>
        </div>
      </div>

      {/* Main Bar Navigation & Simulator Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* DEV Sandbox Quick Switcher */}
        {activeView === 'super_dash' && (
          <div className="relative">
            <button
              id="sand-box-switch-btn"
              onClick={() => setShowSimMenu(!showSimMenu)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/30 rounded-xl text-yellow-400 text-xs font-mono hover:bg-[#111827] active:scale-95 transition-all cursor-pointer"
              title="Sélecteur rapide de rôles pour la démonstration"
            >
              <SwitchCamera className="w-3.5 h-3.5 animate-spin-slow text-yellow-400" />
              <span className="hidden md:inline">DEMO SIMULATEUR</span>
              <span className="text-[10px] bg-yellow-500/20 text-yellow-300 px-1.5 py-0.5 rounded font-mono font-bold">
                {currentUser ? currentUser.role.substring(0, 5).toUpperCase() : 'GUEST'}
              </span>
            </button>

            {showSimMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-[#0A0F1F] border border-white/10 rounded-2xl p-4 shadow-2xl z-50 animate-fade-in text-gray-200">
                <div className="text-xs font-bold text-yellow-400 tracking-wider font-mono border-b border-white/5 pb-2 mb-3 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> MOCK ROLES SIMULATEUR
                </div>
                <p className="text-[11px] text-gray-400 mb-3 leading-relaxed">
                  Basculez entre les rôles listés dans le cahier des charges pour tester instantanément leurs vues et privilèges respectifs.
                </p>
                <div className="space-y-1.5">
                  {allUsers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        onSwitchUser(u.id);
                        setShowSimMenu(false);
                      }}
                      className={`w-full text-left p-2 rounded-xl flex items-center justify-between text-xs transition-all ${
                        currentUser?.id === u.id
                          ? 'bg-amber-500/20 border border-amber-500/50 text-white'
                          : 'bg-black/40 border border-white/5 text-gray-300 hover:bg-gray-800'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold block truncate max-w-[140px]">{u.name}</span>
                        <span className="text-[10px] font-mono text-gray-400">{u.email}</span>
                      </div>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold font-mono uppercase ${
                        u.role === 'superadmin' ? 'bg-purple-900/50 text-purple-300 border border-purple-500/30' :
                        u.role === 'admin' ? 'bg-blue-900/50 text-blue-300 border border-blue-500/30' :
                        u.status === 'banned' ? 'bg-red-900/50 text-red-300' : 'bg-green-950 text-green-300'
                      }`}>
                        {u.status === 'banned' ? 'Banni' : u.role}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {currentUser ? (
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Wallet Quick View */}
            <div className="bg-[#111827] border border-white/5 rounded-xl px-2.5 sm:px-3 py-1.5 flex items-center gap-2">
              <div className="p-1 bg-amber-500/10 rounded-lg shrink-0">
                <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
              </div>
              <div className="flex flex-col text-right">
                <span className="text-[10px] text-gray-400 font-sans hidden md:inline">Portefeuille</span>
                <span className="text-xs font-mono font-bold text-amber-500 whitespace-nowrap">
                  {currentUser.balance.toLocaleString()} FC
                </span>
              </div>
            </div>

            {/* Profile Menu Badge */}
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-xs font-semibold text-gray-100 max-w-[110px] truncate">{currentUser.name}</span>
                <span className="text-[10px] text-gray-400 capitalize">{currentUser.role}</span>
              </div>
              <button
                onClick={onLogout}
                className="p-2 bg-[#111827] border border-white/5 rounded-xl hover:bg-red-500/10 hover:border-red-500/30 text-gray-400 hover:text-red-400 transition-all active:scale-95 cursor-pointer"
                title="Déconnexion"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenAuthModal}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-black text-xs font-bold rounded-xl active:scale-95 hover:shadow-lg hover:shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Key className="w-3.5 h-3.5" />
            <span>CONNEXION</span>
          </button>
        )}
      </div>
    </header>
  );
}
