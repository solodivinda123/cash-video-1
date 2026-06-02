/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Transaction, SystemSettings } from '../types';
import {
  Wallet, Award, Clock, Users, ArrowDownRight, ArrowUpRight, Check, X,
  BadgeAlert, Copy, CheckCircle, ChevronRight, HelpCircle, Flame, Calendar,
  Eye, EyeOff
} from 'lucide-react';

interface WalletViewProps {
  currentUser: User;
  transactions: Transaction[];
  settings: SystemSettings;
  onClaimDaily: () => void;
  onRequestWithdrawal: (amount: number, method: string, details: string) => { success: boolean; message: string };
  onApplyReferral: (code: string) => { success: boolean; message: string };
}

export function WalletView({
  currentUser,
  transactions,
  settings,
  onClaimDaily,
  onRequestWithdrawal,
  onApplyReferral
}: WalletViewProps) {
  const [withdrawAmount, setWithdrawAmount] = useState<number>(settings.minWithdrawalLimit);
  const [withdrawMethod, setWithdrawMethod] = useState<string>('Mobile Money');
  const [withdrawDetails, setWithdrawDetails] = useState<string>('');
  const [withdrawPhone, setWithdrawPhone] = useState<string>('');
  const [referralInput, setReferralInput] = useState<string>('');

  const [withdrawStatus, setWithdrawStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [referralStatus, setReferralStatus] = useState<{ success: boolean; message: string } | null>(null);

  const [copiedCode, setCopiedCode] = useState(false);
  const [showBalance, setShowBalance] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('wallet_show_balance');
      return stored !== 'false';
    } catch {
      return true;
    }
  });

  const toggleShowBalance = () => {
    setShowBalance(prev => {
      const newVal = !prev;
      try {
        localStorage.setItem('wallet_show_balance', String(newVal));
      } catch (e) {}
      return newVal;
    });
  };

  // Filter transactions belonging to this user
  const userTx = transactions.filter(t => t.userId === currentUser.id);

  // Fee calculation
  const fee = (withdrawAmount * settings.withdrawalFeePercent) / 100;
  const netAmount = Math.max(0, withdrawAmount - fee);

  const isBanned = currentUser.status === 'banned';

  // Check if daily rewards already claimed today (comparison with UTC date)
  const todaySlash = new Date().toISOString().split('T')[0];
  const isDailyClaimedToday = currentUser.lastClaimedDate === todaySlash;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentUser.referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawStatus(null);

    const phoneVal = withdrawPhone.trim();
    if (!phoneVal) {
      setWithdrawStatus({ success: false, message: 'Veuillez saisir votre numéro de téléphone (Obligatoire).' });
      return;
    }

    let compiledDetails = '';
    if (withdrawMethod === 'Mobile Money') {
      compiledDetails = `${phoneVal} (Mobile Money)`;
    } else {
      const detailsVal = withdrawDetails.trim();
      if (!detailsVal) {
        setWithdrawStatus({ success: false, message: 'Veuillez saisir les coordonnées de paiement de destination.' });
        return;
      }
      compiledDetails = `Tél: ${phoneVal} | Détails: ${detailsVal}`;
    }

    const res = onRequestWithdrawal(Number(withdrawAmount), withdrawMethod, compiledDetails);
    setWithdrawStatus(res);

    if (res.success) {
      setWithdrawDetails('');
      setWithdrawPhone('');
    }
  };

  const handleReferralSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReferralStatus(null);
    if (!referralInput.trim()) return;

    const res = onApplyReferral(referralInput.trim());
    setReferralStatus(res);
    if (res.success) {
      setReferralInput('');
    }
  };

  if (currentUser.role === 'admin') {
    return (
      <div className="bg-[#0b0c16]/80 border border-red-500/20 p-8 rounded-3xl max-w-lg mx-auto text-center space-y-5 shadow-[0_0_50px_rgba(239,68,68,0.05)] mt-12 animate-fade-in font-sans">
        <div className="inline-block bg-red-500/10 p-4 rounded-full border border-red-500/20 text-red-400 mb-2">
          <BadgeAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-base font-bold text-white uppercase tracking-wider">
            Accès Refusé aux Administrateurs
          </h3>
          <p className="text-xs text-gray-400 leading-relaxed max-w-md mx-auto">
            Les administrateurs ne peuvent pas posséder de portefeuille de gains, ni de bonus de présence quotidienne, ni de système de parrainage affilié, ni demander un encaissement. Ces fonctionnalités sont réservées exclusivement aux profils d'utilisateurs.
          </p>
        </div>
        <div className="pt-2 border-t border-gray-800/60 max-w-sm mx-auto text-[10px] text-gray-500 font-mono uppercase tracking-wider">
          Compte Admin : {currentUser.email} • Rôle : {currentUser.role}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-gray-100 p-1 sm:p-2">
      {/* LEFT 2 COLS: Wallet, Payout logs and rewards triggers */}
      <div className="lg:col-span-2 space-y-6">
        {/* Core Wallet Display */}
        <div id="user-wallet-banner" className="relative overflow-hidden bg-gradient-to-br from-amber-600 via-yellow-600 to-amber-950 p-6 rounded-3xl border border-amber-500/20 shadow-xl">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 bg-black/20 text-black px-2.5 py-1 rounded-xl w-fit mb-2 border border-black/10">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[11px] font-mono font-extrabold tracking-wider uppercase">
                  {currentUser.name}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-black/80 font-mono font-black tracking-wider uppercase block">
                  VOTRE SOLDE ACTUEL
                </span>
                <button
                  type="button"
                  onClick={toggleShowBalance}
                  className="text-black/60 hover:text-black hover:bg-black/10 transition-all p-1 rounded-lg flex items-center justify-center cursor-pointer"
                  title={showBalance ? "Masquer le solde" : "Afficher le solde"}
                >
                  {showBalance ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <h2 className="text-3xl font-mono font-black text-black tracking-tight">
                {showBalance ? `${currentUser.balance.toLocaleString()} FC` : '•••••• FC'}
              </h2>
              <p className="text-[10px] text-black/70 font-sans font-medium">
                ≃ {showBalance ? (currentUser.balance / 655).toFixed(2) : '••••'} USD • Transactions sécurisées instantanées
              </p>
            </div>

            <div className="p-3.5 bg-black/25 text-amber-400 rounded-2xl border border-amber-500/20">
              <Wallet className="w-7 h-7" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-black/15 text-xs text-black/90">
            <div>
              <span className="opacity-75 block text-[10px] font-mono font-bold">STREAK QUOTIDIEN</span>
              <span className="font-mono font-black block text-sm mt-0.5 flex items-center gap-1">
                <Flame className="w-4 h-4 fill-red-800 text-red-850 stroke-[2.5]" />
                {currentUser.dailyStreak} JOURS
              </span>
            </div>
            <div>
              <span className="opacity-75 block text-[10px] font-mono font-bold">PARRAINAGES</span>
              <span className="font-mono font-black block text-sm mt-0.5">{currentUser.referredCount} INSCRITS</span>
            </div>
            <div>
              <span className="opacity-75 block text-[10px] font-mono font-bold">TYPE COMPTE</span>
              <span className="font-mono font-black block text-sm mt-0.5 capitalize">{currentUser.role}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Claim Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Claim Box */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-500" /> Bonus de présence quotidienne
              </h3>
              <p className="text-[11px] text-gray-400 leading-normal">
                Revenez chaque jour pour débloquer de nouveaux bonus en FC et maintenir votre séquence d'activité active.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={onClaimDaily}
                disabled={isDailyClaimedToday || isBanned}
                className={`w-full py-2.5 rounded-xl text-xs font-bold font-sans transition-all active:scale-97 cursor-pointer ${
                  isDailyClaimedToday
                    ? 'bg-gray-800 text-gray-500 border border-transparent cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-lg shadow-amber-500/15 font-extrabold'
                }`}
              >
                {isDailyClaimedToday ? '✓ BONUS DU JOUR DÉJA DUPLICABLE' : `RÉCUPÉRER MON BONUS DE +${settings.dailyBonusBase} FC`}
              </button>
              <span className="text-[9px] text-gray-500 block text-center">
                Mise à jour automatique à 00:00 UTC. Actuel: {new Date().toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Referral system code box */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-4 h-4 text-amber-500" /> Système de parrainage affilié
              </h3>
              <p className="text-[11px] text-gray-450 leading-normal">
                Partagez votre code d'invitation avec vos proches. Vous gagnez automatiquement <span className="text-amber-400 font-bold">+{settings.referralReward} FC</span> pour chaque filleul vérifié.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex bg-black border border-gray-800 rounded-xl p-1.5 justify-between items-center">
                <span className="text-xs font-mono font-bold text-white pl-2">
                  CODE : {currentUser.referralCode}
                </span>

                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-3 py-1.5 bg-gray-850 hover:bg-gray-800 text-gray-300 text-[10px] font-bold rounded-lg transition-all active:scale-90 cursor-pointer border border-gray-800"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? 'Copié !' : 'Copier'}</span>
                </button>
              </div>

              {/* Apply Sponsor code */}
              {!currentUser.referredBy ? (
                <form onSubmit={handleReferralSubmit} className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Saisir parrain..."
                    value={referralInput}
                    onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                    className="flex-grow bg-black border border-gray-800 rounded-xl px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="bg-gray-800 hover:bg-gray-700 hover:text-white px-3 py-1.5 text-xs rounded-xl font-bold transition-all text-gray-300 cursor-pointer"
                  >
                    Valider
                  </button>
                </form>
              ) : (
                <div className="bg-green-950/20 text-green-400 border border-green-500/20 text-[10px] rounded-lg p-1 text-center font-semibold">
                  Sponsorisé par le code "{currentUser.referredBy}" ✓
                </div>
              )}

              {referralStatus && (
                <div className={`text-[10px] font-semibold text-center ${referralStatus.success ? 'text-green-400' : 'text-red-400'}`}>
                  {referralStatus.message}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* History Tx list */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 space-y-4">
          <div className="border-b border-gray-850 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span>Historique des flux de transactions ({userTx.length})</span>
            </h3>
          </div>

          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
            {userTx.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs">
                Aucune transaction répertoriée dans votre journal.
              </div>
            ) : (
              [...userTx].reverse().map((tx) => (
                <div key={tx.id} className="bg-black/35 p-3.5 rounded-xl border border-gray-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl border ${
                      tx.type === 'withdrawal'
                        ? 'bg-red-500/10 text-red-500 border-red-500/20'
                        : 'bg-green-500/10 text-green-500 border-green-500/20'
                    }`}>
                      {tx.type === 'withdrawal' ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      )}
                    </div>
                    <div>
                      <span className="font-bold text-white block capitalize">
                        {tx.type.split('_').join(' ')}
                      </span>
                      <span className="text-[10px] text-gray-550 block font-mono">
                        {new Date(tx.createdAt).toLocaleDateString()} • {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto border-t sm:border-t-0 border-gray-850/40 pt-2 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className={`font-mono font-black text-sm block ${
                        tx.type === 'withdrawal' ? 'text-red-400' : 'text-green-400'
                      }`}>
                        {tx.type === 'withdrawal' ? '-' : '+'}{tx.amount.toLocaleString()} FC
                      </span>
                      {tx.paymentMethod && (
                        <span className="text-[9px] font-mono text-gray-400 uppercase">
                          {tx.paymentMethod}
                        </span>
                      )}
                    </div>

                    {/* Transaction status indicator badges */}
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded font-mono ${
                      tx.status === 'completed' ? 'bg-green-950 text-green-300' :
                      tx.status === 'pending' ? 'bg-yellow-950 text-yellow-300 animate-pulse' :
                      'bg-red-950 text-red-300'
                    }`}>
                      {tx.status === 'completed' ? 'Traité' :
                       tx.status === 'pending' ? 'Attente' :
                       'Réjeté'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* RIGHT 1 COL: Withdrawal cashout form */}
      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="border-b border-gray-850 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4 text-amber-500" />
              <span>Demander un encaissement</span>
            </h3>
          </div>

          <form onSubmit={handleWithdrawSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-400">Mode de décaissement</label>
              <select
                value={withdrawMethod}
                onChange={(e) => setWithdrawMethod(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white cursor-pointer"
              >
                <option value="Mobile Money">Mobile Money (Orange, Wave, MTN, Moov)</option>
                <option value="PayPal">PayPal International</option>
                <option value="Virement">Virement Bancaire Direct</option>
                <option value="Crypto">Crypto Monnaies (USDT TRC20)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-400">
                <label className="text-[11px] font-medium">Montant à retirer (FC)</label>
                <span>Frais: {settings.withdrawalFeePercent}%</span>
              </div>
              <input
                type="number"
                min={settings.minWithdrawalLimit}
                max={settings.maxWithdrawalLimit}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                required
              />
              <span className="text-[10px] text-gray-500 block">
                Limites: Min {settings.minWithdrawalLimit} FC | Max {settings.maxWithdrawalLimit} FC
              </span>
            </div>

            <div className="bg-black/40 border border-gray-850 p-3 rounded-2xl space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-400">Frais d'envoi déduits :</span>
                <span className="font-mono text-xs text-gray-300">-{fee.toFixed(0)} FC</span>
              </div>
              <div className="flex justify-between border-t border-gray-850 pt-1 mt-1">
                <span className="text-gray-300 font-bold">Montant net à recevoir :</span>
                <span className="font-mono text-sm text-amber-400 font-extrabold">{netAmount.toFixed(0)} FC</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-medium text-gray-400 flex items-center gap-1">
                <span>Numéro de Téléphone</span>
                <span className="text-amber-500 font-bold">*</span>
              </label>
              <input
                type="tel"
                placeholder="Ex. +225 0709876543 (Wave/Orange/MTN)"
                value={withdrawPhone}
                onChange={(e) => setWithdrawPhone(e.target.value)}
                className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                required
              />
            </div>

            {withdrawMethod !== 'Mobile Money' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-gray-400 flex items-center gap-1">
                  <span>
                    {withdrawMethod === 'PayPal' ? 'Adresse E-mail PayPal' :
                     withdrawMethod === 'Crypto' ? 'Adresse de portefeuille TRON (USDT TRC-20)' :
                     'Coordonnées Bancaires (IBAN / RIB / SWIFT)'}
                  </span>
                  <span className="text-amber-500 font-bold">*</span>
                </label>
                <input
                  type="text"
                  placeholder={
                    withdrawMethod === 'PayPal' ? 'Ex. mon-email@gmail.com' :
                    withdrawMethod === 'Crypto' ? 'Ex. TYU788HJG76Fvbh88...' :
                    'Ex: Bank of Africa, IBAN FR76...'
                  }
                  value={withdrawDetails}
                  onChange={(e) => setWithdrawDetails(e.target.value)}
                  className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={currentUser.balance < withdrawAmount || isBanned}
              className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-97 ${
                currentUser.balance < withdrawAmount
                  ? 'bg-gray-800 text-gray-500 border border-transparent cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black shadow-lg shadow-amber-500/15'
              }`}
            >
              {currentUser.balance < withdrawAmount ? 'SOLDE INSUFFISANT' : 'TRANSMETTRE LA DEMANDE'}
            </button>
          </form>
        </div>

        {withdrawStatus && (
          <div className={`mt-4 text-xs p-3 rounded-xl text-center font-bold border ${
            withdrawStatus.success
              ? 'bg-green-950/20 text-green-300 border-green-500/20'
              : 'bg-red-950/20 text-red-300 border-red-500/20'
          }`}>
            {withdrawStatus.message}
          </div>
        )}
      </div>
    </div>
  );
}
