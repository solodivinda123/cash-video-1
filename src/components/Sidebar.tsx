/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, UserRole } from '../types';
import { Home, Wallet, Heart, Info, Landmark, ShieldCheck, UserCheck, Settings, Users, FolderHeart } from 'lucide-react';

interface SidebarProps {
  currentRole: UserRole | undefined;
  activeView: string;
  onSelectView: (view: string) => void;
  currentUser: User | null;
}

export function Sidebar({ currentRole, activeView, onSelectView, currentUser }: SidebarProps) {
  const isBanned = currentUser?.status === 'banned';

  return (
    <>
      {/* LEFT SIDEBAR FOR DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 bg-[#070B14]/65 border-r border-white/5 p-4 shrink-0 justify-between">
        <div className="space-y-6">
          {/* Main User Section */}
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-gray-500 uppercase px-3">
              NAVIGATION
            </span>
            <nav className="mt-2 space-y-1">
              <button
                onClick={() => onSelectView('feed')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeView === 'feed'
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Home className="w-4.5 h-4.5 shrink-0" />
                <span>Accueil Vidéos</span>
              </button>

              {currentRole !== 'admin' && (
                <button
                  onClick={() => {
                    if (currentUser) onSelectView('wallet');
                    else onSelectView('about');
                  }}
                  disabled={isBanned}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isBanned ? 'opacity-30 cursor-not-allowed' : ''
                  } ${
                    activeView === 'wallet'
                      ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/10'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                  }`}
                >
                  <Wallet className="w-4.5 h-4.5 shrink-0" />
                  <span>Portefeuille & Gains</span>
                </button>
              )}

              <button
                onClick={() => {
                  if (currentUser) onSelectView('favorites');
                  else onSelectView('about');
                }}
                disabled={isBanned}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isBanned ? 'opacity-30 cursor-not-allowed' : ''
                } ${
                  activeView === 'favorites'
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Heart className="w-4.5 h-4.5 shrink-0" />
                <span>Mes Favoris</span>
              </button>

              <button
                onClick={() => onSelectView('about')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  activeView === 'about'
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/10'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Info className="w-4.5 h-4.5 shrink-0" />
                <span>À propos & Tarifs</span>
              </button>
            </nav>
          </div>

          {/* Administrator Panel (Admin or SuperAdmin) */}
          {(currentRole === 'admin' || currentRole === 'superadmin') && (
            <div>
              <span className="text-[10px] font-mono font-bold tracking-widest text-amber-500 uppercase px-3 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> GESTION ADMIN
              </span>
              <nav className="mt-2 space-y-1">
                <button
                  onClick={() => onSelectView('admin_dash')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    activeView === 'admin_dash'
                      ? 'bg-amber-500/20 border border-amber-500/55 text-amber-400 font-bold'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                  }`}
                >
                  <Landmark className="w-4.5 h-4.5 shrink-0" />
                  <span>Dashboard Admin</span>
                </button>
              </nav>
            </div>
          )}

          {/* Super Administrator Panel (Only SuperAdmin) */}
          {currentRole === 'superadmin' && (
            <div>
              <span className="text-[10px] font-mono font-bold tracking-widest text-purple-400 uppercase px-3 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" /> SUPER PRIVILÈGES
              </span>
              <nav className="mt-2 space-y-1">
                <button
                  onClick={() => onSelectView('super_dash')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    activeView === 'super_dash'
                      ? 'bg-purple-500/20 border border-purple-500/55 text-purple-300 font-bold'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                  }`}
                >
                  <Settings className="w-4.5 h-4.5 shrink-0" />
                  <span>Dashboard Super</span>
                </button>
              </nav>
            </div>
          )}
        </div>

        {/* Brand signature */}
        <div className="border-t border-gray-800/50 pt-4 px-3">
          <div className="flex items-center gap-1.5 text-xs text-amber-500/80 font-mono font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            <span>MOCK SYSTEM EN LIGNE</span>
          </div>
          <p className="text-[9px] text-gray-500 mt-1">
            CASHVIDEO REWARDS v1.4.0
          </p>
        </div>
      </aside>

      {/* BOTTOM NAVIGATION FOR MOBILE DEVICES (TikTok Style) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#070B14]/90 border-t border-white/5 backdrop-blur-lg flex items-center justify-around z-40 px-2 pb-safe">
        <button
          onClick={() => onSelectView('feed')}
          className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
            activeView === 'feed' ? 'text-amber-500' : 'text-gray-400'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[9px] mt-1 font-medium">Accueil</span>
        </button>

        {currentRole !== 'admin' && (
          <button
            onClick={() => {
              if (currentUser) onSelectView('wallet');
              else onSelectView('about');
            }}
            disabled={isBanned}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
              isBanned ? 'opacity-20' : ''
            } ${activeView === 'wallet' ? 'text-amber-500' : 'text-gray-400'}`}
          >
            <Wallet className="w-5 h-5" />
            <span className="text-[9px] mt-1 font-medium">Gains</span>
          </button>
        )}

        {/* Context Admin view for quick mob access */}
        {(currentRole === 'admin' || currentRole === 'superadmin') ? (
          <button
            onClick={() => onSelectView('admin_dash')}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
              activeView === 'admin_dash' ? 'text-amber-400 font-bold' : 'text-gray-400'
            }`}
          >
            <Landmark className="w-5 h-5" />
            <span className="text-[9px] mt-1 font-medium">Admin</span>
          </button>
        ) : (
          <button
            onClick={() => {
              if (currentUser) onSelectView('favorites');
              else onSelectView('about');
            }}
            disabled={isBanned}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
              isBanned ? 'opacity-20' : ''
            } ${activeView === 'favorites' ? 'text-amber-500' : 'text-gray-400'}`}
          >
            <Heart className="w-5 h-5" />
            <span className="text-[9px] mt-1 font-medium">Favoris</span>
          </button>
        )}

        {currentRole === 'superadmin' && (
          <button
            onClick={() => onSelectView('super_dash')}
            className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
              activeView === 'super_dash' ? 'text-purple-400 font-bold' : 'text-gray-400'
            }`}
          >
            <UserCheck className="w-5 h-5" />
            <span className="text-[9px] mt-1 font-medium">Super</span>
          </button>
        )}

        <button
          onClick={() => onSelectView('about')}
          className={`flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
            activeView === 'about' ? 'text-amber-500' : 'text-gray-400'
          }`}
        >
          <Info className="w-5 h-5" />
          <span className="text-[9px] mt-1 font-medium">Aide</span>
        </button>
      </nav>
    </>
  );
}
