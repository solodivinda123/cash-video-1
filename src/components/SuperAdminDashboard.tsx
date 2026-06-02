/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, AdminUser, Transaction, FraudAlert, SystemSettings } from '../types';
import {
  Shield, Users, Award, DollarSign, Settings, AlertOctagon, UserMinus, Plus, Trash2, Edit, Save, CheckCircle,
  TrendingDown, TrendingUp, Sparkles, Download, Bell, HelpCircle, Eye
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line } from 'recharts';

interface SuperAdminDashboardProps {
  users: User[];
  admins: AdminUser[];
  transactions: Transaction[];
  alerts: FraudAlert[];
  settings: SystemSettings;
  onUpdateSettings: (newSettings: SystemSettings) => void;
  onAddAdmin: (admin: Omit<AdminUser, 'id' | 'createdAt'>) => void;
  onUpdateAdminStatus: (adminId: string, status: 'active' | 'suspended') => void;
  onDeleteAdmin: (adminId: string) => void;
  onClearFraudulentGains: (userId: string) => void;
  onBlockIp: (ip: string) => void;
  onResolveAlert: (alertId: string) => void;
  onTriggerGlobalNotification: (title: string, msg: string) => void;
}

export function SuperAdminDashboard({
  users,
  admins,
  transactions,
  alerts,
  settings,
  onUpdateSettings,
  onAddAdmin,
  onUpdateAdminStatus,
  onDeleteAdmin,
  onClearFraudulentGains,
  onBlockIp,
  onResolveAlert,
  onTriggerGlobalNotification
}: SuperAdminDashboardProps) {
  // Tabs: 'stats' | 'admins' | 'fraud' | 'settings' | 'finances'
  const [activeTab, setActiveTab] = useState<'stats' | 'admins' | 'fraud' | 'settings' | 'finances'>('stats');

  // New admin form fields
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [adminPermVideo, setAdminPermVideo] = useState(true);
  const [adminPermPayment, setAdminPermPayment] = useState(true);
  const [adminPermModeration, setAdminPermModeration] = useState(false);
  const [adminPermUsers, setAdminPermUsers] = useState(false);
  const [adminPermWithdrawal, setAdminPermWithdrawal] = useState(true);

  // Mass notification form
  const [notifHeader, setNotifHeader] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notificationSuccess, setNotificationSuccess] = useState(false);

  // Financial Export mock
  const [isExporting, setIsExporting] = useState(false);

  // System settings states
  const [savedSettings, setSavedSettings] = useState<SystemSettings>({ ...settings });
  const [successSettingsSaved, setSuccessSettingsSaved] = useState(false);

  // Chart Mocks
  const chartData = [
    { name: 'Lun', gains: 12000, retraits: 8000, profit: 4000 },
    { name: 'Mar', gains: 15400, retraits: 10000, profit: 5400 },
    { name: 'Mer', gains: 18900, retraits: 15000, profit: 3900 },
    { name: 'Jeu', gains: 22000, retraits: 12000, profit: 10000 },
    { name: 'Ven', gains: 28000, retraits: 20000, profit: 8000 },
    { name: 'Sam', gains: 35000, retraits: 25000, profit: 10000 },
    { name: 'Dim', gains: 42000, retraits: 30000, profit: 12000 },
  ];

  const paidWithdrawals = transactions.filter(t => t.type === 'withdrawal' && t.status === 'completed');
  const totalPaidSum = paidWithdrawals.reduce((acc, c) => acc + c.amount, 0);

  const activeUsers = users.filter(u => u.status === 'active');
  const bannedUsers = users.filter(u => u.status === 'banned');

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminName || !newAdminEmail || !newAdminPassword) return;

    const perms: ('video' | 'payment' | 'moderation' | 'users' | 'withdrawal')[] = [];
    if (adminPermVideo) perms.push('video');
    if (adminPermPayment) perms.push('payment');
    if (adminPermModeration) perms.push('moderation');
    if (adminPermUsers) perms.push('users');
    if (adminPermWithdrawal) perms.push('withdrawal');

    onAddAdmin({
      name: newAdminName,
      email: newAdminEmail,
      status: 'active',
      permissions: perms,
      createdBy: 'Super Admin - Abraham',
      password: newAdminPassword
    });

    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPassword('');
    setAdminPermVideo(true);
    setAdminPermPayment(true);
    setAdminPermModeration(false);
    setAdminPermUsers(false);
    setAdminPermWithdrawal(true);
  };

  const handleUpdateSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(savedSettings);
    setSuccessSettingsSaved(true);
    setTimeout(() => setSuccessSettingsSaved(false), 3000);
  };

  const triggerExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert("✓ Rapport financier exporté avec succès sous format PDF/Excel (Données simulées).");
    }, 1500);
  };

  const handleSendMassNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifHeader || !notifBody) return;
    onTriggerGlobalNotification(notifHeader, notifBody);
    setNotificationSuccess(true);
    setNotifHeader('');
    setNotifBody('');
    setTimeout(() => setNotificationSuccess(false), 4000);
  };

  return (
    <div className="space-y-6 text-gray-100">
      {/* SUPER ADMIN BANNER HEADER */}
      <div id="super-admin-header" className="bg-gradient-to-r from-purple-950 via-gray-950 to-amber-950/20 p-5 rounded-3xl border border-purple-500/20 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/25 rounded-2xl text-purple-300 border border-purple-500/20">
            <Shield className="w-8 h-8 text-purple-400 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-white flex items-center gap-2">
              <span>SUPER VISION - CONTRÔLE CENTRAL</span>
              <span className="text-[10px] uppercase font-mono bg-purple-500/30 text-purple-300 border border-purple-500/50 px-2 py-0.5 rounded-full font-bold">
                PROPRIÉTAIRE PLATFORME
              </span>
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Architecture SaaS complète : gérez les administrateurs, configurez les barèmes financiers et surveillez la fraude en temps réel.
            </p>
          </div>
        </div>

        {/* Floating Quick view switch tabs */}
        <div className="flex flex-wrap items-center gap-1 bg-black/40 border border-gray-800 p-1.5 rounded-2xl w-fit">
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${activeTab === 'stats' ? 'bg-purple-800 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Vue Globale
          </button>
          <button
            onClick={() => setActiveTab('admins')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${activeTab === 'admins' ? 'bg-purple-800 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Admins
          </button>
          <button
            onClick={() => setActiveTab('fraud')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${activeTab === 'fraud' ? 'bg-purple-800 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Sécurité & Triches
          </button>
          <button
            onClick={() => setActiveTab('finances')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${activeTab === 'finances' ? 'bg-purple-800 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Rapports
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${activeTab === 'settings' ? 'bg-purple-800 text-white' : 'text-gray-400 hover:text-white'}`}
          >
            Paramètres
          </button>
        </div>
      </div>

      {activeTab === 'stats' && (
        <>
          {/* Key Metric Blocks */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in">
            <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Total Inscrits
              </span>
              <span className="text-2xl font-mono font-extrabold text-white block mt-1">{users.length}</span>
              <p className="text-[10px] text-green-400 mt-1 font-mono">100% de croissance mensuelle</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> Payout Total payé
              </span>
              <span className="text-2xl font-mono font-extrabold text-green-400 block mt-1">
                {totalPaidSum.toLocaleString()} FC
              </span>
              <p className="text-[10px] text-gray-500 mt-1 font-mono">Retraits validés</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" /> Chiffre d'Affaire (Simulé)
              </span>
              <span className="text-2xl font-mono font-extrabold text-amber-500 block mt-1">
                {(totalPaidSum * 2.1).toLocaleString()} FC
              </span>
              <p className="text-[10px] text-green-400 mt-1 font-mono">Publicités et sponsors</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 p-4 rounded-2xl">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <AlertOctagon className="w-3.5 h-3.5" /> Suspects / Bloqués
              </span>
              <span className="text-2xl font-mono font-extrabold text-red-500 block mt-1">
                {bannedUsers.length}
              </span>
              <p className="text-[10px] text-red-400 mt-1 font-mono">Activité anormale détectée</p>
            </div>
          </div>

          {/* Graphical Analytics (Recharts!) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-gray-900 border border-gray-800 p-5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-gray-850 pb-3">
                <h3 className="text-xs font-bold tracking-wider text-white uppercase">
                  Statistiques de Performance Financière (Semaine en cours)
                </h3>
                <span className="text-[10px] text-purple-400 font-mono">MODÈLE MULTIPLIER : {settings.rewardPerWatchMultiplier}x</span>
              </div>

              {/* Chart Implementation using Recharts */}
              <div className="h-64 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                    <XAxis dataKey="name" stroke="#666" />
                    <YAxis stroke="#666" />
                    <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333', borderRadius: '12px' }} />
                    <Bar dataKey="gains" fill="#F59E0B" name="Revenus Pubs (FC)" />
                    <Bar dataKey="retraits" fill="#A855F7" name="Retraits payés (FC)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Mass Broadcaster / Mass Notification Panel */}
            <div className="bg-gray-900 border border-gray-850 p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-purple-300 uppercase tracking-widest flex items-center gap-1 border-b border-gray-850 pb-3 mb-4">
                  <Bell className="w-4 h-4 text-purple-400" /> Notification Globale de Masse
                </h3>
                <p className="text-[11px] text-gray-450 leading-relaxed mb-4">
                  Distribuez une alerte système instantanée s'affichant sur l'écran et la boîte de réception de l'ensemble des spectateurs actifs du site (ex. bonus de week-end, maintenance programmée).
                </p>

                <form onSubmit={handleSendMassNotification} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400">Objet de l'alerte</label>
                    <input
                      type="text"
                      placeholder="Ex. 🎁 Weekend Bonus Double gains !"
                      value={notifHeader}
                      onChange={(e) => setNotifHeader(e.target.value)}
                      className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400">Contenu de la notification</label>
                    <textarea
                      placeholder="Ex: Visionnez vos clips préférés et gagnez x2 sur chaque vue pendant 48 heures !"
                      value={notifBody}
                      onChange={(e) => setNotifBody(e.target.value)}
                      className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                      rows={3}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-purple-700 hover:bg-purple-600 text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer active:scale-97 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/15"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Propager aux Utilisateurs</span>
                  </button>
                </form>

                {notificationSuccess && (
                  <div className="mt-3 bg-purple-950/40 text-purple-300 border border-purple-500/30 text-[10px] p-2 rounded-xl text-center font-semibold animate-pulse">
                    ✓ Notification système de masse déployée sur tous les appareils !
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ADMINISTRATOR SUB-ACCOUNTS MANAGER */}
      {activeTab === 'admins' && (
        <div className="space-y-6 animate-fade-in">
          {/* Create admin account form */}
          <form onSubmit={handleCreateAdmin} className="bg-gray-900 border border-gray-800 p-5 rounded-3xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="md:col-span-2 lg:col-span-5 border-b border-gray-850 pb-2 mb-2">
              <h3 className="text-xs font-bold text-purple-300 uppercase tracking-widest">
                Créer un Nouveau Collaborateur Administrateur
              </h3>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-450">Nom complet</label>
              <input
                type="text"
                placeholder="Ex. Sophie Laurent"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-450">E-mail de connexion</label>
              <input
                type="email"
                placeholder="sophie.pay@youtubetv.com"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-455">Mot de passe de l'admin</label>
              <input
                type="text"
                placeholder="Ex. MotDePasseSecu1"
                value={newAdminPassword}
                onChange={(e) => setNewAdminPassword(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-xl p-2 text-xs text-white font-mono"
                required
              />
            </div>

            {/* Micro permissions */}
            <div className="space-y-1 bg-black/40 border border-gray-800 p-2 rounded-xl">
              <span className="text-[9px] font-mono text-gray-500 block uppercase font-bold">Privilèges spécifiques</span>
              <div className="flex flex-wrap gap-2 mt-1">
                <label className="flex items-center gap-1 text-[10px] text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={adminPermVideo} onChange={(e) => setAdminPermVideo(e.target.checked)} />
                  <span>Vidéos</span>
                </label>
                <label className="flex items-center gap-1 text-[10px] text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={adminPermPayment} onChange={(e) => setAdminPermPayment(e.target.checked)} />
                  <span>Finance</span>
                </label>
                <label className="flex items-center gap-1 text-[10px] text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={adminPermModeration} onChange={(e) => setAdminPermModeration(e.target.checked)} />
                  <span>Modération et sécurité des comptes</span>
                </label>
                <label className="flex items-center gap-1 text-[10px] text-gray-300 cursor-pointer">
                  <input type="checkbox" checked={adminPermUsers} onChange={(e) => setAdminPermUsers(e.target.checked)} />
                  <span>Membres</span>
                </label>
                <label className="flex items-center gap-1 text-[10px] text-purple-300 cursor-pointer font-semibold">
                  <input type="checkbox" checked={adminPermWithdrawal} onChange={(e) => setAdminPermWithdrawal(e.target.checked)} />
                  <span>Demandes d'encaissement en attente</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs rounded-xl active:scale-95 transition-all cursor-pointer shadow-lg shadow-indigo-900/30 w-full"
            >
              Créer Administrateur
            </button>
          </form>

          {/* List of current administrators */}
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-gray-850 pb-3">
              Administrateurs Actifs de la Plateforme ({admins.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {admins.map((adm) => (
                <div key={adm.id} className="bg-black/35 border border-gray-850 p-4 rounded-2xl flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white">{adm.name}</h4>
                        <p className="text-[10px] text-gray-500 font-mono">{adm.email}</p>
                        {adm.password && (
                          <p className="text-[10px] text-amber-550/90 font-mono mt-1.5">
                            Mot de passe : <span className="text-white font-semibold bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/15 select-all">{adm.password}</span>
                          </p>
                        )}
                      </div>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase font-mono ${adm.status === 'active' ? 'bg-green-950 text-green-300' : 'bg-yellow-905 text-yellow-300'}`}>
                        {adm.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[9px] text-gray-400 font-mono uppercase block">Permissions</span>
                      <div className="flex flex-wrap gap-1">
                        {adm.permissions.map((p) => (
                          <span key={p} className="bg-purple-900/30 text-purple-300 border border-purple-500/20 px-1.5 py-0.5 rounded text-[9px] font-mono capitalize">
                            {p === 'withdrawal' ? "Demandes d'encaissement en attente" : p === 'moderation' ? "Modération et sécurité des comptes" : p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-gray-850 pt-3">
                    {adm.status === 'active' ? (
                      <button
                        onClick={() => onUpdateAdminStatus(adm.id, 'suspended')}
                        className="px-2 py-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 rounded text-[9px] font-bold cursor-pointer transition-all"
                      >
                        Suspendre
                      </button>
                    ) : (
                      <button
                        onClick={() => onUpdateAdminStatus(adm.id, 'active')}
                        className="px-2 py-1 bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded text-[9px] font-bold cursor-pointer transition-all"
                      >
                        Autoriser
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteAdmin(adm.id)}
                      className="px-2 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded text-[9px] font-bold cursor-pointer transition-all"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ADVANCED FRAUD INTERCEPTION WORKSPACE */}
      {activeTab === 'fraud' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 space-y-4">
            <div className="border-b border-gray-850 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-purple-300 uppercase tracking-widest flex items-center gap-1">
                  <AlertOctagon className="w-4 h-4 text-purple-400" /> Centre Anti-Fraude de Surveillance de Sessions
                </h3>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Détection des multi-comptes, changement de géo-IP intempestif, outils de scraping Selenium ou bypass de la barre de progression.
                </p>
              </div>

              <span className="text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-500/30 px-2.5 py-1 rounded-full">
                Statut : Protection Active IA
              </span>
            </div>

            {/* List of system alerts logs */}
            <div className="space-y-3.5">
              {alerts.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-xs">
                  Aucun incident suspect détecté aujourd'hui.
                </div>
              ) : (
                alerts.map((al) => (
                  <div key={al.id} className="bg-black/35 border border-gray-850 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{al.userName}</span>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                          al.severity === 'high' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30'
                        }`}>
                          Gravité {al.severity}
                        </span>
                        <span className="text-[9px] bg-purple-900/30 text-purple-300 px-1.5 py-0.2 rounded font-mono">
                          {al.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300">{al.description}</p>
                      <div className="text-[10px] text-gray-500 font-mono">
                        IP Suspecte : <span className="text-yellow-400">{al.ipAddress}</span> • Relevé le : {new Date(al.createdAt).toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {al.status === 'resolved' ? (
                        <span className="text-green-500 font-bold bg-green-500/10 px-2.5 py-1 rounded font-mono text-[10px] flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Résolu
                        </span>
                      ) : (
                        <>
                          <button
                            onClick={() => onClearFraudulentGains(al.userId)}
                            className="px-2.5 py-1.5 bg-yellow-500/15 hover:bg-yellow-500 text-black hover:font-bold rounded-xl text-[10px] font-semibold transition-all cursor-pointer"
                            title="Remettre immédiatement à 0 le solde du tricheur"
                          >
                            Annuler Gains Cheat
                          </button>
                          <button
                            onClick={() => onBlockIp(al.ipAddress)}
                            className="px-2.5 py-1.5 bg-red-500/15 hover:bg-red-500 text-white rounded-xl text-[10px] font-semibold transition-all cursor-pointer"
                            title="Bannir définitivement cette adresse IP"
                          >
                            Bloquer IP
                          </button>
                          <button
                            onClick={() => onResolveAlert(al.id)}
                            className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl text-[10px] font-semibold transition-all cursor-pointer"
                          >
                            Ignorer Alert
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* DETAILED FINANCIALS EXPORTER AND TIMELINE */}
      {activeTab === 'finances' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-gray-900 border border-gray-800 p-5 rounded-3xl space-y-4">
            <div className="border-b border-gray-850 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Rapports de Clôture Hebdomadaire & Finances
                </h3>
                <p className="text-[11px] text-gray-450">
                  Bilan analytique des finances, bénéfices générés, taux d’abandon fiscal et encaissement mobiles.
                </p>
              </div>

              <button
                onClick={triggerExport}
                disabled={isExporting}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-semibold text-xs rounded-xl hover:scale-102 active:scale-97 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{isExporting ? 'EXPORTATION EN COURS...' : 'EXPORT RAPPORT PDF'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-black/40 border border-gray-850 p-4 rounded-2xl space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase block">Rétribution Globale Spectateurs</span>
                <span className="text-xl font-mono font-bold text-purple-400">{totalPaidSum.toLocaleString()} FC</span>
                <p className="text-[10px] text-gray-500">Montant total liquidé par Mobile Money, PayPal et Crypto.</p>
              </div>
              <div className="bg-black/40 border border-gray-850 p-4 rounded-2xl space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase block">Chiffre D'affaires Estimé Pubs</span>
                <span className="text-xl font-mono font-bold text-amber-500">{(totalPaidSum * 2).toLocaleString()} FC</span>
                <p className="text-[10px] text-gray-500">Incomes issus des encarts publicitaires configurés.</p>
              </div>
              <div className="bg-black/40 border border-gray-850 p-4 rounded-2xl space-y-1">
                <span className="text-[10px] font-mono text-gray-500 uppercase block">Bénéfice Net Plateforme</span>
                <span className="text-xl font-mono font-bold text-green-400">{(totalPaidSum * 1).toLocaleString()} FC</span>
                <p className="text-[10px] text-gray-500">Marge brute nette estimée après taxes (55% de marge).</p>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-mono font-bold text-gray-400 block pb-1">TIMELINE DES 5 DERNIÈRES TRANSACTIONS</span>
              <div className="space-y-2">
                {transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="bg-black/20 p-3 rounded-xl flex items-center justify-between text-xs border border-gray-850 font-mono">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${tx.type === 'withdrawal' ? 'bg-red-500' : 'bg-green-500'}`} />
                      <div>
                        <span className="font-semibold text-white block">{tx.userName}</span>
                        <span className="text-[10px] text-gray-500 capitalize">{tx.type.replace('_', ' ')}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`font-bold block ${tx.type === 'withdrawal' ? 'text-red-400' : 'text-green-400'}`}>
                        {tx.type === 'withdrawal' ? '-' : '+'}{tx.amount.toLocaleString()} FC
                      </span>
                      <span className="text-[9px] text-gray-500">{new Date(tx.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETE PLATFORM SETTINGS ENGINE */}
      {activeTab === 'settings' && (
        <form onSubmit={handleUpdateSettingsSubmit} className="bg-gray-905 border border-gray-800 p-6 rounded-3xl space-y-6 animate-fade-in0">
          <div className="border-b border-gray-850 pb-3">
            <h3 className="text-xs font-bold text-purple-300 uppercase tracking-widest">
              Paramètres Architecturaux Globaux de la Plateforme
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left box: Main settings */}
            <div className="bg-black/45 border border-gray-850 p-4 rounded-2xl space-y-4">
              <span className="text-[11px] font-mono font-bold text-purple-400 block border-b border-gray-850 pb-1 uppercase">
                Général & Branding
              </span>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400">Nom du site</label>
                <input
                  type="text"
                  value={savedSettings.siteName}
                  onChange={(e) => setSavedSettings({ ...savedSettings, siteName: e.target.value })}
                  className="w-full bg-black border border-gray-850 rounded-xl p-2 text-xs text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400">Enseigne En-tête (Logo texte)</label>
                <input
                  type="text"
                  value={savedSettings.logoUrl}
                  onChange={(e) => setSavedSettings({ ...savedSettings, logoUrl: e.target.value })}
                  className="w-full bg-black border border-gray-855 rounded-xl p-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="space-y-0.5">
                  <label className="text-[11px] font-bold text-gray-200">Mode Maintenance</label>
                  <p className="text-[9px] text-gray-500">Rend le site temporairement inaccessible.</p>
                </div>
                <input
                  type="checkbox"
                  checked={savedSettings.maintenanceMode}
                  onChange={(e) => setSavedSettings({ ...savedSettings, maintenanceMode: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded"
                />
              </div>
            </div>

            {/* Middle box: scale configs */}
            <div className="bg-black/45 border border-gray-850 p-4 rounded-2xl space-y-4">
              <span className="text-[11px] font-mono font-bold text-purple-400 block border-b border-gray-850 pb-1 uppercase">
                Moteur de Récompenses
              </span>

              <div className="space-y-1.55">
                <div className="flex justify-between">
                  <label className="text-[11px] font-medium text-gray-400">Multiplicateur de visionnage</label>
                  <span className="text-[11px] font-mono font-bold text-amber-500">{savedSettings.rewardPerWatchMultiplier}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="3"
                  step="0.1"
                  value={savedSettings.rewardPerWatchMultiplier}
                  onChange={(e) => setSavedSettings({ ...savedSettings, rewardPerWatchMultiplier: Number(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-450 block font-medium">Parrainage (FC)</label>
                  <input
                    type="number"
                    value={savedSettings.referralReward}
                    onChange={(e) => setSavedSettings({ ...savedSettings, referralReward: Number(e.target.value) })}
                    className="w-full bg-black border border-gray-850 rounded-xl p-2 text-xs text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-455 block font-medium">Bonus Connexion (FC)</label>
                  <input
                    type="number"
                    value={savedSettings.dailyBonusBase}
                    onChange={(e) => setSavedSettings({ ...savedSettings, dailyBonusBase: Number(e.target.value) })}
                    className="w-full bg-black border border-gray-855 rounded-xl p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between py-1 border-t border-gray-850 pt-3">
                <div className="space-y-0.5">
                  <label className="text-[11px] font-semibold text-gray-200">Publicités Externes</label>
                  <p className="text-[9px] text-gray-500">Monétisation par interstitiels.</p>
                </div>
                <input
                  type="checkbox"
                  checked={savedSettings.adsEnabled}
                  onChange={(e) => setSavedSettings({ ...savedSettings, adsEnabled: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded"
                />
              </div>
            </div>

            {/* Right box: checkout barèmes */}
            <div className="bg-black/45 border border-gray-850 p-4 rounded-2xl space-y-4">
              <span className="text-[11px] font-mono font-bold text-purple-400 block border-b border-gray-850 pb-1 uppercase">
                Limites & Retraits / Sécurité
              </span>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-450 block font-semibold">Min Retrait (FC)</label>
                  <input
                    type="number"
                    value={savedSettings.minWithdrawalLimit}
                    onChange={(e) => setSavedSettings({ ...savedSettings, minWithdrawalLimit: Number(e.target.value) })}
                    className="w-full bg-black border border-gray-850 rounded-xl p-2 text-xs text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-455 block font-semibold">Frais Retrait (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={savedSettings.withdrawalFeePercent}
                    onChange={(e) => setSavedSettings({ ...savedSettings, withdrawalFeePercent: Number(e.target.value) })}
                    className="w-full bg-black border border-gray-855 rounded-xl p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between py-1 border-t border-gray-850 pt-3">
                <div className="space-y-0.5">
                  <label className="text-[11px] font-bold text-gray-200">Double Authentification</label>
                  <p className="text-[9px] text-gray-500">Double auth OTP simulée à l'inscription.</p>
                </div>
                <input
                  type="checkbox"
                  checked={savedSettings.doubleAuthEnabled}
                  onChange={(e) => setSavedSettings({ ...savedSettings, doubleAuthEnabled: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs rounded-xl hover:scale-102 active:scale-97 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>SAUVEGARDER LA CONFIG CONFIGURATION</span>
            </button>
          </div>

          {successSettingsSaved && (
            <div className="bg-green-950/40 text-green-300 border border-green-500/30 text-xs p-2.5 rounded-xl text-center font-bold animate-pulse">
              ✓ Les paramètres ont été modifiés et enregistrés dans la configuration locale de la plateforme.
            </div>
          )}
        </form>
      )}
    </div>
  );
}
