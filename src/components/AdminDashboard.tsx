/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Video, User, Transaction, SystemSettings } from '../types';
import { Play, Plus, Coins, ShieldAlert, Award, ThumbsUp, Check, X, Ban, RefreshCw, Upload, Film, Trash, Lock } from 'lucide-react';

interface AdminDashboardProps {
  videos: Video[];
  users: User[];
  transactions: Transaction[];
  onAddVideo: (video: Omit<Video, 'id' | 'createdAt' | 'viewsCount' | 'likesCount' | 'sharesCount'>) => void;
  onDeleteVideo: (videoId: string) => void;
  onUpdateUserStatus: (userId: string, status: 'active' | 'suspended' | 'banned') => void;
  onApproveWithdrawal: (txId: string) => void;
  onRejectWithdrawal: (txId: string) => void;
  settings: SystemSettings;
  adminPermissions?: ('video' | 'payment' | 'moderation' | 'users' | 'withdrawal')[];
}

export function AdminDashboard({
  videos,
  users,
  transactions,
  onAddVideo,
  onDeleteVideo,
  onUpdateUserStatus,
  onApproveWithdrawal,
  onRejectWithdrawal,
  settings,
  adminPermissions = []
   }: AdminDashboardProps) {
  const hasVideoPermission = adminPermissions.includes('video');
  const hasPaymentPermission = adminPermissions.includes('payment');
  const hasModerationPermission = adminPermissions.includes('moderation');
  const hasUsersPermission = adminPermissions.includes('users');
  const hasWithdrawalPermission = adminPermissions.includes('withdrawal');
  // Mock form values for add video
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('Music');
  const [newReward, setNewReward] = useState(250);
  const [newDuration, setNewDuration] = useState(20);
  const [newUrl, setNewUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [newThumb, setNewThumb] = useState('https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400&auto=format&fit=crop');
  const [newMaxViews, setNewMaxViews] = useState(300);
  const [showAddForm, setShowAddForm] = useState(false);

  const pendingWithdrawals = transactions.filter(tx => tx.type === 'withdrawal' && tx.status === 'pending');
  const finishedWithdrawals = transactions.filter(tx => tx.type === 'withdrawal' && tx.status === 'completed');

  const totalPayoutPending = pendingWithdrawals.reduce((acc, curr) => acc + curr.amount, 0);
  const totalPayoutFinished = finishedWithdrawals.reduce((acc, curr) => acc + curr.amount, 0);

  const handleCreateVideoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;

    onAddVideo({
      title: newTitle.trim(),
      description: newDesc.trim() || 'Aucune description disponible.',
      videoUrl: newUrl.trim(),
      thumbnailUrl: newThumb.trim(),
      rewardAmount: Number(newReward),
      category: newCategory,
      duration: Number(newDuration),
      watchTimeRequired: Math.round(Number(newDuration) * 0.8),
      tags: [newCategory.toLowerCase(), 'rewards'],
      featured: false,
      scheduledAt: null,
      maxViews: Number(newMaxViews),
      remainingViews: Number(newMaxViews)
    });

    // Reset fields
    setNewTitle('');
    setNewDesc('');
    setNewReward(200);
    setNewDuration(15);
    setNewMaxViews(300);
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6 text-gray-100 p-1 sm:p-2">
      {/* Title block */}
      <div id="admin-dashboard-header" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-850 pb-4">
        <div>
          <h1 className="text-xl font-display font-bold bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
            TABLEAU DE BORD ADMINISTRATEUR
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Gérez la distribution des récompenses vidéo, modérez les retraités et examinez la liste globale des utilisateurs.
          </p>
        </div>
        {hasVideoPermission ? (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-semibold text-xs rounded-xl hover:scale-103 active:scale-97 transition-all cursor-pointer shadow-lg shadow-amber-500/10"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>PUBLIER UNE VIDÉO</span>
          </button>
        ) : (
          <button
            disabled
            className="flex items-center gap-1.5 px-4 py-2 bg-gray-800 text-gray-500 font-semibold text-xs rounded-xl border border-gray-750 cursor-not-allowed"
            title="Sujet à l'approbation du Super Admin"
          >
            <Lock className="w-4 h-4 shrink-0 text-red-500" />
            <span>PUBLIER (VERROUILLÉ)</span>
          </button>
        )}
      </div>

      {/* Admin Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 block">Total Utilisateurs</span>
            {hasUsersPermission ? (
              <span className="text-xl font-mono font-bold text-white">{users.length}</span>
            ) : (
              <span className="text-xs text-red-400 font-mono font-bold flex items-center gap-1 bg-red-950/25 px-2 py-0.5 rounded border border-red-900/40">
                <Lock className="w-3 h-3 text-red-500" /> Verrouillé
              </span>
            )}
          </div>
          <div className="p-3 bg-blue-500/15 text-blue-400 rounded-xl">
            <Coins className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 block">Vidéos Actives</span>
            {hasVideoPermission ? (
              <span className="text-xl font-mono font-bold text-white">{videos.length}</span>
            ) : (
              <span className="text-xs text-red-400 font-mono font-bold flex items-center gap-1 bg-red-950/25 px-2 py-0.5 rounded border border-red-900/40">
                <Lock className="w-3 h-3 text-red-500" /> Verrouillé
              </span>
            )}
          </div>
          <div className="p-3 bg-amber-500/15 text-amber-500 rounded-xl">
            <Film className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 block">Retraits en Attente</span>
            {hasWithdrawalPermission ? (
              <span className="text-xl font-mono font-bold text-amber-500">{pendingWithdrawals.length}</span>
            ) : (
              <span className="text-xs text-red-400 font-mono font-bold flex items-center gap-1 bg-red-950/25 px-2 py-0.5 rounded border border-red-900/40">
                <Lock className="w-3 h-3 text-red-500" /> Verrouillé
              </span>
            )}
          </div>
          <div className="p-3 bg-yellow-500/15 text-yellow-500 rounded-xl">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 block">Encaissements Distribués</span>
            {hasPaymentPermission ? (
              <span className="text-xl font-mono font-bold text-green-400">
                {totalPayoutFinished.toLocaleString()} FC
              </span>
            ) : (
              <span className="text-xs text-red-400 font-mono font-bold flex items-center gap-1 bg-red-950/25 px-2 py-0.5 rounded border border-red-900/40">
                <Lock className="w-3 h-3 text-red-500" /> Verrouillé
              </span>
            )}
          </div>
          <div className="p-3 bg-green-500/15 text-green-400 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Dynamic Video Publisher Creator Card */}
      {showAddForm && hasVideoPermission && (
        <form onSubmit={handleCreateVideoSubmit} className="bg-gray-900 border border-amber-500/20 p-5 rounded-2xl space-y-4">
          <h2 className="text-sm font-bold text-amber-400 flex items-center gap-1.5 border-b border-gray-850 pb-2">
            <Upload className="w-4 h-4" /> Publier un Nouveau Contenu avec Récompense
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-400">Titre de la vidéo</label>
              <input
                type="text"
                placeholder="Ex. Best Electro Hits 2026"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs focus:border-amber-500 text-white"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400">Catégorie</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white"
                >
                  <option value="Music">Music</option>
                  <option value="Film">Film</option>
                  <option value="Serie">Serie</option>
                  <option value="Theatre">Theatre</option>
                  <option value="Comedi">Comedi</option>
                  <option value="Sport">Sport</option>
                  <option value="News">News</option>
                  <option value="Pub">Pub</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400">Gains par vue (FC)</label>
                <input
                  type="number"
                  placeholder="250"
                  value={newReward}
                  onChange={(e) => setNewReward(Number(e.target.value))}
                  className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white"
                  min={50}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-400">Source Vidéo MP4 (URL Publique)</label>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400">Durée en secondes</label>
                <input
                  type="number"
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white"
                  min={10}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400">Image Miniature Thumbnail</label>
                <input
                  type="url"
                  value={newThumb}
                  onChange={(e) => setNewThumb(e.target.value)}
                  className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-amber-400 font-mono">Object View (Max Vues)</label>
                <input
                  type="number"
                  value={newMaxViews}
                  onChange={(e) => setNewMaxViews(Number(e.target.value))}
                  className="w-full bg-black border border-amber-500/30 rounded-xl p-2 text-xs text-yellow-400 font-mono"
                  min={1}
                  required
                  title="Object View Limit System - Nombre de visionnages de la vidéo avant d'être retirée du catalogue"
                />
              </div>
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-[11px] font-medium text-gray-400">Description</label>
              <textarea
                placeholder="Description concise du contenu..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white"
                rows={2}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-gray-850 hover:bg-gray-800 rounded-xl text-xs text-gray-300 transition-all cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold text-xs rounded-xl hover:scale-102 transition-all cursor-pointer"
            >
              Mettre en ligne et distribuer
            </button>
          </div>
        </form>
      )}

      {/* Grid: Left - Pending withdrawals approval panel, Right - General catalog manager */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PENDING CASH OUT PANEL */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <div className="border-b border-gray-850 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>Demandes d’Encaissement en Attente ({pendingWithdrawals.length})</span>
            </h2>
            <span className="text-[10px] font-mono bg-yellow-500/10 text-yellow-400 px-2 py-0.5 rounded-full">
              Volume : {totalPayoutPending.toLocaleString()} FC
            </span>
          </div>

          {!hasWithdrawalPermission && (
            <div className="bg-amber-950/20 border border-amber-500/20 p-3 rounded-xl flex items-start gap-2.5 text-amber-300 text-[11px] leading-relaxed">
              <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold uppercase tracking-wider block mb-0.5 text-amber-400">Privilège requis</span>
                Vous ne disposez pas du privilège spécifique <strong className="font-semibold text-white">"Demandes d'encaissement en attente"</strong>. Gérer ou approuver les demandes de retrait est actuellement verrouillé sur votre compte de démonstration.
              </div>
            </div>
          )}

          <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
            {pendingWithdrawals.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs font-sans">
                Aucune demande de retrait en attente de traitement.
              </div>
            ) : (
              pendingWithdrawals.map((tx) => (
                <div key={tx.id} className="bg-black/40 border border-gray-850 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white">{tx.userName}</span>
                      <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.2 rounded font-mono font-bold">
                        {tx.paymentMethod}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 font-mono">
                      Bénéficiaire : {tx.paymentRecipient}
                    </p>
                    <p className="text-[10px] text-gray-500 font-mono">
                      Demandé le : {new Date(tx.createdAt).toLocaleDateString()} à {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-black text-amber-400 pr-2">
                      -{tx.amount.toLocaleString()} FC
                    </span>
                    {!hasWithdrawalPermission ? (
                      <span className="text-[10px] text-red-400 font-mono flex items-center gap-1 bg-red-950/20 px-2.5 py-1 rounded-xl border border-red-900/40 select-none">
                        <Lock className="w-3 h-3 shrink-0" /> Verrouillé
                      </span>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onApproveWithdrawal(tx.id)}
                          className="p-1.5 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg hover:bg-green-500 hover:text-black transition-all cursor-pointer"
                          title="Approuver le retrait"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onRejectWithdrawal(tx.id)}
                          className="p-1.5 bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                          title="Rejeter et recréditer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* VIDEOS MANAGER LIST */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <div className="border-b border-gray-850 pb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Film className="w-4 h-4 text-amber-500" />
              <span>Catalogue Vidéos ({videos.length})</span>
            </h2>
          </div>

          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {videos.map((vid) => (
              <div key={vid.id} className="flex items-center justify-between bg-black/30 p-2.5 rounded-xl border border-gray-850">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    referrerPolicy="no-referrer"
                    className="w-12 h-10 object-cover rounded-lg shrink-0 border border-gray-800"
                  />
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-white block truncate max-w-[140px]" title={vid.title}>
                      {vid.title}
                    </span>
                    <div className="flex flex-col gap-0.5 mt-0.5">
                      <span className="text-[10px] text-gray-500 capitalize">{vid.category} • {vid.duration}s</span>
                      <span className="text-[9px] font-mono text-yellow-500/85">
                        Object View: <span className="font-bold text-yellow-400">{vid.remainingViews !== undefined ? vid.remainingViews : (vid.maxViews || 300)}</span> / {vid.maxViews || 300}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-amber-500 font-bold">{vid.rewardAmount} FC</span>
                  {hasVideoPermission ? (
                    <button
                      onClick={() => onDeleteVideo(vid.id)}
                      className="p-1.5 bg-gray-800 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-all cursor-pointer border border-transparent hover:border-red-500/20"
                      title="Supprimer la vidéo"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span
                      className="p-1.5 bg-gray-850/60 text-gray-600 rounded-lg border border-gray-800/80 cursor-not-allowed inline-flex items-center justify-center"
                      title="Privilège 'Vidéos' requis par le Super Admin"
                    >
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* USER LIST MODERATION CARD */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
        <div className="border-b border-gray-850 pb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-amber-500" />
            <span>Modération et Sécurité des Comptes ({users.length})</span>
          </h2>
        </div>

        {!hasUsersPermission ? (
          <div className="bg-red-950/10 border border-red-900/10 p-12 rounded-2xl text-center space-y-4 max-w-lg mx-auto my-6">
            <div className="inline-block bg-red-500/10 p-3 rounded-full border border-red-500/20 text-red-400">
              <Lock className="w-8 h-8 scale-110" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Accès aux membres verrouillé</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Le privilège spécifique <strong className="font-semibold text-white">"Membres"</strong> est requis pour consulter, chercher, ou afficher la base de données des utilisateurs.
              </p>
            </div>
          </div>
        ) : (
          <>
            {!hasModerationPermission && (
              <div className="bg-amber-950/20 border border-amber-500/20 p-3 rounded-xl flex items-start gap-2.5 text-amber-300 text-[11px] leading-relaxed">
                <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold uppercase tracking-wider block mb-0.5 text-amber-400">Privilège requis</span>
                  Vous ne disposez pas du privilège spécifique <strong className="font-semibold text-white">"Modération et sécurité des comptes"</strong>. Suspendre, réactiver ou bannir des membres est actuellement verrouillé sur votre compte de démonstration.
                </div>
              </div>
            )}

            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-left text-xs text-gray-300 border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 uppercase text-[10px] font-mono whitespace-nowrap">
                    <th className="py-3 px-4">Utilisateur</th>
                    <th className="py-3 px-4">Rôle</th>
                    <th className="py-3 px-4">Solde</th>
                    <th className="py-3 px-4 text-center">Historique</th>
                    <th className="py-3 px-4">IP Enregistrement</th>
                    <th className="py-3 px-4">Dernière connexion</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-850 whitespace-nowrap">
                  {users.map((usr) => (
                    <tr key={usr.id} className="hover:bg-black/25">
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-white">{usr.name}</span>
                          <span className="text-[10px] text-gray-500">{usr.email}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono capitalize">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          usr.role === 'superadmin' ? 'bg-purple-900/40 text-purple-300 border border-purple-500/20' :
                          usr.role === 'admin' ? 'bg-blue-900/40 text-blue-300 border border-blue-500/20' :
                          'bg-gray-800 text-gray-300'
                        }`}>
                          {usr.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-amber-500 font-bold">
                        {usr.balance.toLocaleString()} FC
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono">
                        <span className="text-xs text-gray-400">{usr.watchHistoryCount} vus</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-gray-400">
                        {usr.registrationIp}
                      </td>
                      <td className="py-3.5 px-4 text-gray-400 font-mono">
                        {new Date(usr.lastActivityAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono">
                        {!hasModerationPermission ? (
                          <span className="text-[10px] text-red-400 font-mono inline-flex items-center gap-1 bg-red-950/20 px-2.5 py-1 rounded-xl border border-red-900/40 select-none">
                            <Lock className="w-3 h-3 shrink-0 animate-pulse" /> Verrouillé
                          </span>
                        ) : usr.role === 'superadmin' ? (
                          <span className="text-[10px] text-purple-400 font-mono inline-flex items-center gap-1 bg-purple-950/30 px-2.5 py-1 rounded-xl border border-purple-900/40 select-none">
                            <Lock className="w-3 h-3 shrink-0 text-purple-400" /> Protégé (Super Admin)
                          </span>
                        ) : usr.status === 'banned' ? (
                          <span className="text-red-500 font-bold bg-red-550/10 px-2 py-0.5 rounded font-mono text-[10px]">
                            COMPTE BANNI
                          </span>
                        ) : usr.status === 'suspended' ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded font-mono text-[10px] font-bold mr-1">
                              SUSPENDU
                            </span>
                            <button
                              onClick={() => onUpdateUserStatus(usr.id, 'active')}
                              className="px-2.5 py-1 bg-green-500/10 hover:bg-green-500 hover:text-black border border-green-500/30 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                            >
                              Réactiver
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => onUpdateUserStatus(usr.id, 'suspended')}
                              className="px-2 py-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 border border-yellow-500/30 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                            >
                              Suspendre
                            </button>
                            <button
                              onClick={() => onUpdateUserStatus(usr.id, 'banned')}
                              className="px-2 py-1 bg-red-500/10 hover:bg-red-500/25 text-red-400 border border-red-500/30 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
                            >
                              Bannir
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
