/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, AdminUser, Video, Transaction, Comment, FraudAlert, SystemSettings } from './types';
import {
  initializeStorage, getSavedData, saveData,
  SEED_VIDEOS, SEED_USERS, SEED_ADMINS, SEED_TRANSACTIONS, SEED_COMMENTS, SEED_ALERTS, DEFAULT_SETTINGS
} from './mockData';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { VideoPlayer } from './components/VideoPlayer';
import { AdminDashboard } from './components/AdminDashboard';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { WalletView } from './components/WalletView';
import {
  Tv, Film, Wallet, ShieldAlert, Sparkles, AlertTriangle, Key, Mail,
  X, Check, Lock, Info, Users, ArrowUpRight, Award, Plus, Compass, ChevronRight
} from 'lucide-react';

// Synchronously initialize the local storage space immediately on module load to prevent race conditions with useState
initializeStorage();

export const isCategoryMatch = (videoCategory: string, filterCategory: string): boolean => {
  const vCat = (videoCategory || '').trim().toLowerCase();
  const fCat = (filterCategory || '').trim().toLowerCase();
  if (fCat === 'tous') return true;
  if (vCat === fCat) return true;
  
  // Normalize French & English categories
  if (fCat === 'music' || fCat === 'musique') {
    return vCat === 'music' || vCat === 'musique';
  }
  if (fCat === 'pub' || fCat === 'publicite' || fCat === 'publicité' || fCat === 'advertising') {
    return vCat === 'pub' || vCat === 'publicite' || vCat === 'publicité' || vCat === 'advertising';
  }
  if (fCat === 'theatre' || fCat === 'théâtre') {
    return vCat === 'theatre' || vCat === 'théâtre';
  }
  if (fCat === 'comedi' || fCat === 'comedie' || fCat === 'comédie') {
    return vCat === 'comedi' || vCat === 'comedie' || vCat === 'comédie';
  }
  return false;
};

export default function App() {
  // Init data
  useEffect(() => {
    initializeStorage();
  }, []);

  // Persistent States
  const [videos, setVideos] = useState<Video[]>(() => getSavedData('videos', SEED_VIDEOS));
  const [users, setUsers] = useState<User[]>(() => {
    const list = getSavedData('users', SEED_USERS);
    return list.map(u => u.role === 'superadmin' ? { ...u, status: 'active' as const } : u);
  });
  const [admins, setAdmins] = useState<AdminUser[]>(() => getSavedData('admins', SEED_ADMINS));
  const [transactions, setTransactions] = useState<Transaction[]>(() => getSavedData('transactions', SEED_TRANSACTIONS));
  const [comments, setComments] = useState<Comment[]>(() => getSavedData('comments', SEED_COMMENTS));
  const [alerts, setAlerts] = useState<FraudAlert[]>(() => getSavedData('alerts', SEED_ALERTS));
  const [settings, setSettings] = useState<SystemSettings>(() => getSavedData('settings', DEFAULT_SETTINGS));

  // In-memory UI flags
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const list = getSavedData('users', SEED_USERS);
    const updatedList = list.map(u => u.role === 'superadmin' ? { ...u, status: 'active' as const } : u);
    // Default to the standard User role so that "Abraham Lumbuku" (superadmin) requires manual password authorization
    return updatedList.find(u => u.role === 'user') || updatedList[0] || null;
  });

  const [activeView, setActiveView] = useState<string>('feed');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(() => {
    const list = getSavedData('videos', SEED_VIDEOS);
    return list[0] || null;
  });
  const [feedCategory, setFeedCategory] = useState<string>('Tous');

  const playerRef = useRef<HTMLDivElement>(null);

  const handleSelectVideoAndScroll = (vid: Video) => {
    setSelectedVideo(vid);
    setActiveView('feed');
    setTimeout(() => {
      playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  // Active floating broadcast
  const [broadcastNotification, setBroadcastNotification] = useState<{ title: string; text: string } | null>(null);

  // Authentication Dialog States
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  // Super Admin switch authentication states
  const [pendingSuperAdminUser, setPendingSuperAdminUser] = useState<User | null>(null);
  const [superAdminPassInput, setSuperAdminPassInput] = useState('');
  const [superAdminPassError, setSuperAdminPassError] = useState('');

  // Save changes to localStorage on any state modification
  useEffect(() => {
    saveData('videos', videos);
  }, [videos]);

  useEffect(() => {
    saveData('users', users);
  }, [users]);

  useEffect(() => {
    saveData('admins', admins);
  }, [admins]);

  useEffect(() => {
    saveData('transactions', transactions);
  }, [transactions]);

  useEffect(() => {
    saveData('comments', comments);
  }, [comments]);

  useEffect(() => {
    saveData('alerts', alerts);
  }, [alerts]);

  useEffect(() => {
    saveData('settings', settings);
  }, [settings]);

  // Deep-link routing logic to select video if "video" query param is present on mount
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const videoId = queryParams.get('video');
    if (videoId) {
      const matchedVideo = videos.find(v => v.id === videoId);
      if (matchedVideo) {
        setSelectedVideo(matchedVideo);
        setActiveView('feed');
        // Smoothly scroll down to the player if it's there
        setTimeout(() => {
          playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
      }
    }
  }, [videos]);

  // Handle sudden role / user switches from the demo sandbox launcher
  const handleSwitchUser = (userId: string) => {
    const found = users.find(u => u.id === userId);
    if (found) {
      if (found.role === 'superadmin' || found.email === 'abrahamlumbuku@gmail.com') {
        setPendingSuperAdminUser(found);
        setSuperAdminPassInput('');
        setSuperAdminPassError('');
        return;
      }
      setCurrentUser(found);
      // Auto transition to appropriate views for smooth UX
      if (found.role === 'superadmin') {
        setActiveView('super_dash');
      } else if (found.role === 'admin') {
        setActiveView('admin_dash');
      } else {
        setActiveView('feed');
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveView('feed');
  };

  // 📺 VIDEO REWARDS FLOW
  const handleRewardClaimed = (videoId: string, amount: number, rewardType: 'watch_reward' | 'share_bonus' | 'like_bonus' = 'watch_reward') => {
    if (!currentUser) return;

    // Apply multiplier configured in settings only for actual watching rewards
    const scaledAmount = rewardType === 'watch_reward'
      ? Math.round(amount * settings.rewardPerWatchMultiplier)
      : amount;

    // Update viewer balance
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          balance: u.balance + scaledAmount,
          watchHistoryCount: rewardType === 'watch_reward' ? u.watchHistoryCount + 1 : u.watchHistoryCount
        };
      }
      return u;
    });
    setUsers(updatedUsers);

    // update in-memory active copy
    const activeCopy = updatedUsers.find(u => u.id === currentUser.id);
    if (activeCopy) setCurrentUser(activeCopy);

    // Write a completed transaction log
    const newTx: Transaction = {
      id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: currentUser.id,
      userName: currentUser.name,
      type: rewardType,
      amount: scaledAmount,
      status: 'completed',
      paymentMethod: null,
      paymentRecipient: null,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [...prev, newTx]);

    // Update views counter and decrement remainingViews for the video ONLY for watch rewards
    if (rewardType === 'watch_reward') {
      setVideos(prev => {
        const updated = prev.map(v => {
          if (v.id === videoId) {
            const max = v.maxViews || 300;
            const currRemaining = v.remainingViews !== undefined ? v.remainingViews : max;
            // Rule 80%: When counter is <= 80% of maxViews, decrement by 2, otherwise 1
            const isAtOrBelow80 = currRemaining <= (max * 0.8);
            const dec = isAtOrBelow80 ? 2 : 1;
            const newRemaining = Math.max(0, currRemaining - dec);
            return {
              ...v,
              viewsCount: v.viewsCount + 1,
              remainingViews: newRemaining
            };
          }
          return v;
        });
        // Auto-delete when remainingViews reaches 0
        return updated.filter(v => v.remainingViews > 0);
      });
    }
  };

  // LIKE SYSTEM & EXTRA BONUS ACCORDING TO SPECS
  const handleLikeVideo = (videoId: string) => {
    if (!currentUser) return;

    const userHasLiked = currentUser.likedVideos.includes(videoId);
    let updatedLikes = [...currentUser.likedVideos];
    let balanceBonus = 0;

    if (userHasLiked) {
      updatedLikes = updatedLikes.filter(id => id !== videoId);
      // Decrement views/likes
      setVideos(prev => prev.map(v => {
        if (v.id === videoId) return { ...v, likesCount: Math.max(0, v.likesCount - 1) };
        return v;
      }));
    } else {
      updatedLikes.push(videoId);
      // Increment views/likes
      setVideos(prev => prev.map(v => {
        if (v.id === videoId) return { ...v, likesCount: v.likesCount + 1 };
        return v;
      }));
      // First like bonus! (+50 FC)
      balanceBonus = 50;
    }

    // Persist both like state and balance in one atomic update to prevent React state clashing
    const updated = users.map(u => {
      if (u.id === currentUser.id) {
        return { 
          ...u, 
          likedVideos: updatedLikes,
          balance: u.balance + balanceBonus
        };
      }
      return u;
    });
    setUsers(updated);
    
    const refreshed = updated.find(u => u.id === currentUser.id);
    if (refreshed) setCurrentUser(refreshed);

    // Create a transaction log if the bonus is awarded
    if (balanceBonus > 0) {
      const newTx: Transaction = {
        id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        userId: currentUser.id,
        userName: currentUser.name,
        type: 'like_bonus',
        amount: balanceBonus,
        status: 'completed',
        paymentMethod: null,
        paymentRecipient: null,
        createdAt: new Date().toISOString()
      };
      setTransactions(prev => [...prev, newTx]);
    }
  };

  const handleToggleFavorite = (videoId: string) => {
    if (!currentUser) return;

    const userHasFav = currentUser.favoriteVideos.includes(videoId);
    let updatedFavs = [...currentUser.favoriteVideos];

    if (userHasFav) {
      updatedFavs = updatedFavs.filter(id => id !== videoId);
    } else {
      updatedFavs.push(videoId);
    }

    const updated = users.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, favoriteVideos: updatedFavs };
      }
      return u;
    });
    setUsers(updated);
    const refreshed = updated.find(u => u.id === currentUser.id);
    if (refreshed) setCurrentUser(refreshed);
  };

  // 💰 WALLET CASH OUT SUBMISSIONS
  const handleClaimDaily = () => {
    if (!currentUser) return;

    // Check if daily rewards already claimed today in UTC
    const todaySlash = new Date().toISOString().split('T')[0];
    if (currentUser.lastClaimedDate === todaySlash) return;

    const dailyReward = settings.dailyBonusBase;

    const updated = users.map(u => {
      if (u.id === currentUser.id) {
        return {
          ...u,
          balance: u.balance + dailyReward,
          dailyStreak: u.dailyStreak + 1,
          lastClaimedDate: todaySlash
        };
      }
      return u;
    });
    setUsers(updated);
    const refreshed = updated.find(u => u.id === currentUser.id);
    if (refreshed) setCurrentUser(refreshed);

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      type: 'daily_claim',
      amount: dailyReward,
      status: 'completed',
      paymentMethod: null,
      paymentRecipient: null,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [...prev, newTx]);
  };

  const handleRequestWithdrawal = (amount: number, method: string, details: string) => {
    if (!currentUser) return { success: false, message: 'Non connecté' };

    if (currentUser.balance < amount) {
      return { success: false, message: 'Le solde de votre portefeuille est insuffisant.' };
    }

    if (amount < settings.minWithdrawalLimit) {
      return { success: false, message: `Le montant minimum de retrait configuré est de ${settings.minWithdrawalLimit} FC.` };
    }

    // Decrease viewer balance
    const updated = users.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, balance: u.balance - amount };
      }
      return u;
    });
    setUsers(updated);
    const refreshed = updated.find(u => u.id === currentUser.id);
    if (refreshed) setCurrentUser(refreshed);

    // Create a new pending withdrawal
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      type: 'withdrawal',
      amount: amount,
      status: 'pending',
      paymentMethod: method,
      paymentRecipient: details,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [...prev, newTx]);

    return {
      success: true,
      message: `✓ Demande de retrait de ${amount} FC transmise avec succès ! En attente d'approbation administrative.`
    };
  };

  const handleApplyReferral = (code: string) => {
    if (!currentUser) return { success: false, message: 'Action impossible.' };

    if (code === currentUser.referralCode) {
      return { success: false, message: 'Vous ne pouvez pas utiliser votre propre code.' };
    }

    // Find referer Sponsor User
    const sponsor = users.find(u => u.referralCode === code);
    if (!sponsor) {
      return { success: false, message: "Ce code de parrainage n'existe pas." };
    }

    // Apply
    const updated = users.map(u => {
      // Reward Sponsor
      if (u.id === sponsor.id) {
        return {
          ...u,
          balance: u.balance + settings.referralReward,
          referredCount: u.referredCount + 1
        };
      }
      // Inform seeker
      if (u.id === currentUser.id) {
        return { ...u, referredBy: code };
      }
      return u;
    });

    setUsers(updated);
    const refreshed = updated.find(u => u.id === currentUser.id);
    if (refreshed) setCurrentUser(refreshed);

    // Register bonus claim
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      userId: sponsor.id,
      userName: sponsor.name,
      type: 'referral_bonus',
      amount: settings.referralReward,
      status: 'completed',
      paymentMethod: null,
      paymentRecipient: null,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [...prev, newTx]);

    return { success: true, message: `✓ Parrainage appliqué ! ${sponsor.name} a reçu +${settings.referralReward} FC.` };
  };

  // 📝 COMMENTS ADDITION
  const handleAddComment = (videoId: string, text: string) => {
    if (!currentUser) return;

    const newComment: Comment = {
      id: `com-${Date.now()}`,
      videoId,
      userName: currentUser.name,
      text,
      createdAt: new Date().toISOString()
    };
    setComments(prev => [...prev, newComment]);
  };

  // 🛡️ ANTI TWEAK AUTO CYBER FRAUD GENERATOR
  const handleTriggerAntiFraudAlert = (type: 'skipped_video' | 'fast_watching', details: string) => {
    if (!currentUser) return;

    const newAlert: FraudAlert = {
      id: `alert-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      type,
      description: details,
      ipAddress: currentUser.registrationIp || '127.0.0.1',
      severity: 'high',
      status: 'active',
      createdAt: new Date().toISOString()
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  // 🛠️ ADMIN WORKSPACE HANDLERS DIRECT CRUD
  const handleAddVideo = (videoData: Omit<Video, 'id' | 'createdAt' | 'viewsCount' | 'likesCount' | 'sharesCount'>) => {
    const newVid: Video = {
      ...videoData,
      id: `vid-${Date.now()}`,
      viewsCount: 0,
      likesCount: 0,
      sharesCount: 0,
      createdAt: new Date().toISOString()
    };
    setVideos(prev => [newVid, ...prev]);
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos(prev => prev.filter(v => v.id !== videoId));
    if (selectedVideo?.id === videoId) {
      setSelectedVideo(null);
    }
  };

  const handleUpdateUserStatus = (userId: string, status: 'active' | 'suspended' | 'banned') => {
    // Safety check - never allow normal admin to update superadmin status
    const targetUser = users.find(u => u.id === userId);
    if (targetUser?.role === 'superadmin') {
      return;
    }

    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, status };
      }
      return u;
    });
    setUsers(updated);

    // If active user state changes, refresh current session
    if (currentUser?.id === userId) {
      const live = updated.find(u => u.id === userId);
      if (live) setCurrentUser(live);
    }
  };

  const handleApproveWithdrawal = (txId: string) => {
    setTransactions(prev => prev.map(tx => {
      if (tx.id === txId) {
        return { ...tx, status: 'completed' as const };
      }
      return tx;
    }));
  };

  const handleRejectWithdrawal = (txId: string) => {
    const targetTx = transactions.find(tx => tx.id === txId);
    if (!targetTx) return;

    // Refund visitor balance or coins
    setUsers(prev => prev.map(u => {
      if (u.id === targetTx.userId) {
        return { ...u, balance: u.balance + targetTx.amount };
      }
      return u;
    }));

    setTransactions(prev => prev.map(tx => {
      if (tx.id === txId) {
        return { ...tx, status: 'rejected' as const };
      }
      return tx;
    }));

    // Trigger update on current session
    const freshUsers = getSavedData('users', SEED_USERS);
    const liveCopy = freshUsers.find(u => u.id === currentUser?.id);
    if (liveCopy) setCurrentUser(liveCopy);
  };

  // 👑 SUPER ADMIN CENTRAL SETS
  const handleUpdateSettings = (newSettings: SystemSettings) => {
    setSettings(newSettings);
  };

  const handleAddAdmin = (adminData: Omit<AdminUser, 'id' | 'createdAt'>) => {
    const newAdm: AdminUser = {
      ...adminData,
      id: `admin-list-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setAdmins(prev => [...prev, newAdm]);

    // Ensure the administrator profile is registered as standard user as well so they can login/sandbox switch
    const userCopy = users.find(u => u.email.trim().toLowerCase() === adminData.email.trim().toLowerCase());
    if (!userCopy) {
      const newUserProfile: User = {
        id: `user-list-${Date.now()}`,
        email: adminData.email,
        name: adminData.name,
        role: 'admin',
        balance: 5000,
        dailyStreak: 0,
        lastClaimedDate: null,
        referralCode: `ADM_${adminData.name.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'ADM'}`,
        referredBy: null,
        referredCount: 0,
        status: 'active',
        verified: true,
        registrationIp: '197.88.243.12',
        lastActivityAt: new Date().toISOString(),
        deviceFingerprint: 'chrome-mock-hash-admin',
        watchHistoryCount: 0,
        likedVideos: [],
        favoriteVideos: []
      };
      setUsers(prev => [...prev, newUserProfile]);
    } else {
      // Upgrade role to admin if they were role: 'user'
      setUsers(prev => prev.map(u => u.email.trim().toLowerCase() === adminData.email.trim().toLowerCase() ? { ...u, role: 'admin' as const } : u));
    }
  };

  const handleUpdateAdminStatus = (adminId: string, status: 'active' | 'suspended') => {
    setAdmins(prev => prev.map(a => {
      if (a.id === adminId) return { ...a, status };
      return a;
    }));
  };

  const handleDeleteAdmin = (adminId: string) => {
    setAdmins(prev => prev.filter(a => a.id !== adminId));
  };

  const handleClearFraudulentGains = (userId: string) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        return { ...u, balance: 0 };
      }
      return u;
    });
    setUsers(updated);

    // If active session match
    if (currentUser?.id === userId) {
      const copy = updated.find(u => u.id === userId);
      if (copy) setCurrentUser(copy);
    }

    // append notification logs
    alert(`Les gains cumulés frauduleusement par l'utilisateur ciblé ont été nettoyés et ramenés à 0 FC.`);
  };

  const handleBlockIp = (ip: string) => {
    alert(`Adresse IP "${ip}" bloquée avec succès. Les connexions provenant de cet appareil seront boudées.`);
  };

  const handleResolveAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => {
      if (a.id === alertId) return { ...a, status: 'resolved' as const };
      return a;
    }));
  };

  const handleTriggerGlobalNotification = (title: string, msg: string) => {
    setBroadcastNotification({ title, text: msg });
  };

  // 🔐 INTERACTIVE LOCAL AUTH FORM ACTION Mockup
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (isRegisterMode) {
      // Create user
      const exists = users.some(u => u.email === authEmail);
      if (exists) {
        setAuthError('Cette adresse e-mail est déjà inscrite.');
        return;
      }

      const randomCode = `CO_${Math.floor(1000 + Math.random() * 9000)}`;

      const newUser: User = {
        id: `user-${Date.now()}`,
        email: authEmail,
        name: authName.trim() || 'Nouveau Spectateur',
        role: 'user',
        balance: 500, // starting bonus seed
        dailyStreak: 1,
        lastClaimedDate: null,
        referralCode: randomCode,
        referredBy: null,
        referredCount: 0,
        status: 'active',
        verified: true,
        registrationIp: '197.100.220.30',
        lastActivityAt: new Date().toISOString(),
        deviceFingerprint: 'fingerprint-browser-gen',
        watchHistoryCount: 0,
        likedVideos: [],
        favoriteVideos: []
      };

      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      setAuthModalOpen(false);
    } else {
      // login user
      const found = users.find(u => u.email.trim().toLowerCase() === authEmail.trim().toLowerCase());
      if (!found) {
        setAuthError("Aucun compte n'existe avec cette adresse.") ;
        return;
      }

      // Enforce ONLY Email: abrahamlumbuku@gmail.com and password: solodivinda can open the super admin dashboard
      if (found.role === 'superadmin' || found.email.trim().toLowerCase() === 'abrahamlumbuku@gmail.com') {
        if (authEmail.trim().toLowerCase() !== 'abrahamlumbuku@gmail.com' || authPassword !== 'solodivinda') {
          setAuthError("Mot de passe incorrect ou accès refusé pour le Super Administrateur.");
          return;
        }
      }

      // Enforce custom password verification if logging in as an administrator
      if (found.role === 'admin') {
        const adminRecord = admins.find(a => a.email.trim().toLowerCase() === authEmail.trim().toLowerCase());
        // Default password for seeded demo admins is 'admin123' if not stored
        const expectedPassword = adminRecord?.password || 'admin123';
        if (authPassword !== expectedPassword) {
          setAuthError("Mot de passe incorrect pour le collaborateur administrateur.");
          return;
        }
        if (adminRecord && adminRecord.status === 'suspended') {
          setAuthError("Votre compte administrateur est suspendu. Veuillez contacter le Super Admin.");
          return;
        }
      }

      setCurrentUser(found);
      setAuthModalOpen(false);

      if (found.role === 'superadmin') setActiveView('super_dash');
      else if (found.role === 'admin') setActiveView('admin_dash');
      else setActiveView('feed');
    }

    setAuthEmail('');
    setAuthPassword('');
    setAuthName('');
  };

  const triggerGoogleOAuthSimulate = () => {
    setGoogleLoading(true);
    setTimeout(() => {
      setGoogleLoading(false);

      // Fetch fallback Google standard user account so super admin is not bypassed
      const targetGmail = 'google-user@gmail.com';
      const match = users.find(u => u.email === targetGmail);
      if (match) {
        setCurrentUser(match);
        setActiveView('feed');
      } else {
        const fallbackG: User = {
          id: 'user-google-mock',
          email: 'google-user@gmail.com',
          name: 'Google User',
          role: 'user',
          balance: 1000,
          dailyStreak: 1,
          lastClaimedDate: null,
          referralCode: 'GOOG41',
          referredBy: null,
          referredCount: 0,
          status: 'active',
          verified: true,
          registrationIp: '190.220.12.18',
          lastActivityAt: new Date().toISOString(),
          deviceFingerprint: 'fingerprint-google-hash',
          watchHistoryCount: 0,
          likedVideos: [],
          favoriteVideos: []
        };
        setUsers(prev => [...prev, fallbackG]);
        setCurrentUser(fallbackG);
        setActiveView('feed');
      }
      setAuthModalOpen(false);
    }, 1200);
  };

  // Filter videos for catalog browse
  const filteredVideos = videos.filter(v => isCategoryMatch(v.category, feedCategory));

  // Block interaction screen if the account has been tagged as banned or suspended
  const isSuspendedUser = currentUser?.status === 'suspended';
  const isBannedUser = currentUser?.status === 'banned';

  return (
    <div className="min-h-screen bg-brand-black flex flex-col font-sans select-none pb-16 md:pb-0">
      {/* MASS NOTIFICATION BAR */}
      {broadcastNotification && (
        <div className="bg-gradient-to-r from-purple-800 to-indigo-900 text-white text-xs px-4 py-2.5 flex justify-between items-center z-50 shadow-md">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="font-bold">{broadcastNotification.title} :</span>
            <span>{broadcastNotification.text}</span>
          </div>
          <button
            onClick={() => setBroadcastNotification(null)}
            className="p-1 bg-white/10 hover:bg-white/20 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* CORE NAVIGATION HEADER */}
      <Header
        currentUser={currentUser}
        onLogout={handleLogout}
        onSwitchUser={handleSwitchUser}
        allUsers={users}
        onOpenAuthModal={() => {
          setIsRegisterMode(false);
          setAuthModalOpen(true);
        }}
        activeView={activeView}
      />

      {/* DUAL WORKSPACE LAYOUT CONTAINER */}
      <div className="flex-grow flex flex-row relative">
        {/* RESPONSIVE FLUID SIDEBAR */}
        <Sidebar
          currentRole={currentUser?.role}
          activeView={activeView}
          onSelectView={(v) => {
            setActiveView(v);
            if (v !== 'feed') {
              // Reset active theater focus to allow catalog overview
            }
          }}
          currentUser={currentUser}
        />

        {/* ACTIVE STAGE SCREEN PORT */}
        {isBannedUser || isSuspendedUser ? (
          <div className="flex-grow flex items-center justify-center p-6 bg-brand-dark">
            <div className="max-w-md bg-gray-900 border border-red-500/20 p-8 rounded-3xl text-center space-y-4 shadow-2xl">
              <div className="p-4 bg-red-500/10 text-red-500 w-16 h-16 rounded-full mx-auto flex items-center justify-center">
                <AlertTriangle className="w-10 h-10 animate-pulse" />
              </div>
              <h2 className="text-xl font-bold font-display text-white">
                {isBannedUser ? 'COMPTE DÉFINITIVEMENT BANNI' : 'ACCÈS AU SESSIONS SUSPENDU'}
              </h2>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                {isBannedUser
                  ? "Votre adresse IP et votre empreinte d'appareil ont été bloquées en raison d'un comportement suspect (scripts de visionnage rapide, ou multi-comptes frauduleux)."
                  : "Votre compte a été momentanément suspendu par un modérateur. Veuillez contacter le support pour réviser votre dossier."}
              </p>
              <button
                onClick={handleLogout}
                className="px-6 py-2 bg-red-500 hover:bg-red-650 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Retourner à l'Accueil Public
              </button>
            </div>
          </div>
        ) : (
          <main className="flex-grow bg-brand-dark p-3 sm:p-6 overflow-y-auto max-h-[calc(100vh-64px)] w-full">
            {/* VIEW FEED CATALOGUE */}
            {activeView === 'feed' && (
              <div className="space-y-6">
                {/* Visual Banner */}
                <div id="video-promo-cover" className="relative p-6 sm:p-8 rounded-3xl overflow-hidden bg-gradient-to-r from-amber-600/30 to-purple-900/30 border border-gray-800 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div className="space-y-2 max-w-lg">
                    <span className="text-[10px] font-mono bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">
                      PROTOTYPE DE TRAVAIL INTERACTIF
                    </span>
                    <h2 className="text-xl sm:text-2xl font-display font-extrabold text-white leading-tight">
                      Gagnez des Récompenses en visionnant du Contenu Exclusif
                    </h2>
                    <p className="text-xs text-gray-300 leading-normal">
                      Chaque seconde de divertissement compte. Atteignez les <span className="text-amber-400 font-bold">80% de visionnage</span>, contribuez en aimant ou partageant et convertissez votre solde instantanément vers Mobile Money.
                    </p>
                  </div>

                  <div className="flex flex-row flex-wrap gap-3 shrink-0 self-start sm:self-center">
                    <div className="text-center bg-black/40 border border-gray-800 px-4 py-3 rounded-2xl min-w-[90px] flex-1 sm:flex-initial">
                      <span className="text-[10px] text-gray-400 block font-mono">VISIONNÉS</span>
                      <span className="text-xl font-mono font-bold text-white">
                        {currentUser ? currentUser.watchHistoryCount : '28'}
                      </span>
                    </div>
                    <div className="text-center bg-black/40 border border-gray-800 px-4 py-3 rounded-2xl min-w-[90px] flex-1 sm:flex-initial">
                      <span className="text-[10px] text-gray-400 block font-mono">CATÉGORIES</span>
                      <span className="text-xl font-mono font-bold text-amber-500">5+</span>
                    </div>
                  </div>
                </div>

                {/* Categories Browse Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none border-b border-gray-850">
                  <span className="text-xs font-mono text-gray-400 uppercase font-sans font-bold pr-2 shrink-0">
                    Filtre :
                  </span>
                  {['Tous', 'Music', 'Film', 'Serie', 'Theatre', 'Comedi', 'Sport', 'News', 'Pub'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setFeedCategory(cat);
                        const matchVideos = videos.filter(v => isCategoryMatch(v.category, cat));
                        if (matchVideos.length > 0) {
                          setSelectedVideo(matchVideos[0]);
                        } else {
                          setSelectedVideo(null);
                        }
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer transition-all ${
                        feedCategory === cat
                          ? 'bg-amber-500 text-black font-bold shadow-md shadow-amber-500/10'
                          : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-850 hover:bg-gray-850'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Primary theater player view if a record is active */}
                {selectedVideo && (
                  <div ref={playerRef} className="border border-gray-800/80 rounded-3xl overflow-hidden bg-brand-black/40 p-1">
                    <div className="flex justify-between items-center px-4 py-2 text-xs bg-black/40 rounded-t-2xl border-b border-gray-850">
                      <span className="font-semibold text-gray-400">LECTEUR SÉCURISÉ ACTIF</span>
                      <button
                        onClick={() => setSelectedVideo(null)}
                        className="text-xs text-red-400 hover:text-white-300 font-semibold flex items-center gap-0.5"
                      >
                        [Fermer Cinema]
                      </button>
                    </div>
                    <VideoPlayer
                      video={selectedVideo}
                      currentUser={currentUser}
                      onRewardClaimed={handleRewardClaimed}
                      allComments={comments}
                      onAddComment={handleAddComment}
                      onLikeVideo={handleLikeVideo}
                      onToggleFavorite={handleToggleFavorite}
                      onTriggerAntiFraudAlert={handleTriggerAntiFraudAlert}
                      onVideoEnd={(vid) => console.log('Finished video:', vid)}
                    />
                  </div>
                )}

                {/* Video browse grid */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                    <Compass className="w-4.5 h-4.5 text-amber-500" />
                    <span>Explorer le catalogue vidéos disponible ({filteredVideos.length})</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredVideos.map((vid) => (
                      <div
                        key={vid.id}
                        onClick={() => handleSelectVideoAndScroll(vid)}
                        className={`bg-gray-900 border overflow-hidden rounded-2xl group cursor-pointer hover:border-amber-400/40 transition-all shadow-md ${
                          selectedVideo?.id === vid.id ? 'border-amber-500 shadow-amber-500/10' : 'border-gray-850'
                        }`}
                      >
                        <div className="relative aspect-video bg-black">
                          <img
                            src={vid.thumbnailUrl}
                            alt={vid.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                          />
                          <span className="absolute bottom-2.5 right-2.5 bg-black/85 text-[10px] text-white px-2 py-0.5 rounded font-mono border border-gray-800">
                            {vid.duration}s
                          </span>
                          <span className="absolute top-2.5 left-2.5 bg-amber-500 text-black text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg border border-yellow-400/20">
                            +{vid.rewardAmount} FC
                          </span>
                          <span className="absolute top-2.5 right-2.5 bg-yellow-500/90 text-black text-[9px] font-mono font-black px-1.5 py-0.5 rounded-md border border-yellow-400 border-dashed animate-pulse">
                            {vid.remainingViews !== undefined ? vid.remainingViews : (vid.maxViews || 300)} restants
                          </span>
                        </div>

                        <div className="p-4 space-y-2">
                          <span className="text-[10px] text-amber-500 font-mono font-bold uppercase block">{vid.category}</span>
                          <h4 className="text-xs font-bold text-white line-clamp-1 group-hover:text-amber-400 transition-colors">
                            {vid.title}
                          </h4>
                          <p className="text-[11px] text-gray-400 line-clamp-2">
                            {vid.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* WALLET VIEW ROUTE */}
            {activeView === 'wallet' && currentUser && (
              <WalletView
                currentUser={currentUser}
                transactions={transactions}
                settings={settings}
                onClaimDaily={handleClaimDaily}
                onRequestWithdrawal={handleRequestWithdrawal}
                onApplyReferral={handleApplyReferral}
              />
            )}

            {/* FAVORITES VIEW */}
            {activeView === 'favorites' && currentUser && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold font-display text-white">Vos Contenus Favoris</h2>
                  <p className="text-xs text-gray-400">Visualisez les vidéos mises de côté ou aimées précédemment pour ne rater aucun bonus.</p>
                </div>

                {/* List filtered videos */}
                {currentUser.favoriteVideos.length === 0 ? (
                  <div className="text-center py-20 bg-gray-900/50 border border-gray-850 rounded-3xl text-gray-500 font-sans text-xs">
                    Aucun favori enregistré. Ajoutez des vidéos en favori depuis le lecteur pour les lister ici.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {videos.filter(v => currentUser.favoriteVideos.includes(v.id)).map((vid) => (
                      <div
                        key={vid.id}
                        onClick={() => handleSelectVideoAndScroll(vid)}
                        className="bg-gray-900 border border-gray-850 rounded-2xl overflow-hidden group cursor-pointer hover:border-amber-400/40 transition-all"
                      >
                        <div className="relative aspect-video">
                          <img
                            src={vid.thumbnailUrl}
                            alt={vid.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-2 right-2 bg-black/85 text-[10px] px-2 py-0.5 rounded font-mono border border-gray-850">
                            {vid.duration}s
                          </span>
                          <span className="absolute top-2.5 left-2.5 bg-yellow-500/90 text-black text-[9px] font-mono font-black px-1.5 py-0.5 rounded-md border border-yellow-400 border-dashed animate-pulse">
                            {vid.remainingViews !== undefined ? vid.remainingViews : (vid.maxViews || 300)} restants
                          </span>
                        </div>
                        <div className="p-4 space-y-1">
                          <span className="text-[10px] text-amber-500 font-mono block uppercase">{vid.category}</span>
                          <h4 className="text-xs font-bold text-white line-clamp-1">{vid.title}</h4>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ABOUT & PRICING PUBLIC INFO PAGE */}
            {activeView === 'about' && (
              <div className="space-y-6 max-w-4xl mx-auto text-gray-300 font-sans leading-relaxed">
                <div className="text-center space-y-3 py-6">
                  <h1 className="text-2xl font-display font-extrabold bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
                    COMMENT REJOINDRE LE PROGRAMME DE RECOMPENSES ?
                  </h1>
                  <p className="text-xs text-gray-400 max-w-xl mx-auto">
                    Le réseau publicitaire CASHVIDEO rémunère sa communauté pour son temps de visionnage de manière légitime et proportionnelle.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="bg-gray-900/45 border border-gray-850 p-5 rounded-2xl text-center space-y-2.5">
                    <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
                      <Film className="w-6 h-6" />
                    </div>
                    <h3 className="text-xs font-bold text-white uppercase">1. REGARDEZ</h3>
                    <p className="text-[11px] text-gray-400 leading-normal">
                      Sélectionnez des clips, reportages scientifiques ou actions de sport. Atteignez 80% du timing sans zapper.
                    </p>
                  </div>

                  <div className="bg-gray-900/45 border border-gray-850 p-5 rounded-2xl text-center space-y-2.5">
                    <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
                      <Wallet className="w-6 h-6" />
                    </div>
                    <h3 className="text-xs font-bold text-white uppercase">2. RECOLTEZ</h3>
                    <p className="text-[11px] text-gray-400 leading-normal">
                      Les FC/Coins sont crédités à chaque palier. Récompense quotidienne en ouvrant l'application.
                    </p>
                  </div>

                  <div className="bg-gray-900/45 border border-gray-850 p-5 rounded-2xl text-center space-y-2.5">
                    <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
                      <ArrowUpRight className="w-6 h-6" />
                    </div>
                    <h3 className="text-xs font-bold text-white uppercase">3. RECUPEREZ</h3>
                    <p className="text-[11px] text-gray-400 leading-normal">
                      Demandez un versement direct vers Mobile Money (Orange, Wave, MTN), PayPal ou USDT à partir de 2,000 FC.
                    </p>
                  </div>
                </div>

                {/* FAQ details with simple HTML details accordions */}
                <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 space-y-4">
                  <h3 className="text-xs font-extrabold tracking-widest uppercase text-white font-mono border-b border-gray-850 pb-2">
                    Foire Aux Questions (FAQ EN DIRECT)
                  </h3>

                  <div className="space-y-2.5 text-xs text-gray-400">
                    <details className="bg-black/30 p-3.5 rounded-xl border border-gray-850 cursor-pointer group">
                      <summary className="font-bold text-white flex justify-between items-center group-open:text-amber-400 transition-colors">
                        <span>Quels sont les barèmes de parrainage ?</span>
                        <ChevronRight className="w-3.5 h-3.5 group-open:rotate-90 transition-transform" />
                      </summary>
                      <p className="mt-2 text-gray-300 leading-relaxed pl-1.5 font-sans">
                        Chaque ami validé avec votre code d'affiliation personnel génère +500 FC automatiquement de prime dans votre et son portefeuille dans la limite de 25 affiliations.
                      </p>
                    </details>

                    <details className="bg-black/30 p-3.5 rounded-xl border border-gray-850 cursor-pointer group">
                      <summary className="font-bold text-white flex justify-between items-center group-open:text-amber-400 transition-colors">
                        <span>Comment s'effectue le contrôle de fraude sur le réseau ?</span>
                        <ChevronRight className="w-3.5 h-3.5 group-open:rotate-90 transition-transform" />
                      </summary>
                      <p className="mt-2 text-gray-300 leading-relaxed pl-1.5 font-sans">
                        Le système de surveillance bloque automatiquement les tentatives de bypass (modification forcée de la position de lecture, double d'onglets, VPN suspects). Un administrateur valide chaque retrait après examen.
                      </p>
                    </details>

                    <details className="bg-black/30 p-3.5 rounded-xl border border-gray-850 cursor-pointer group">
                      <summary className="font-bold text-white flex justify-between items-center group-open:text-amber-400 transition-colors">
                        <span>Quels sont les delais d'acheminement des virement en Afrique de l'Ouest ?</span>
                        <ChevronRight className="w-3.5 h-3.5 group-open:rotate-90 transition-transform" />
                      </summary>
                      <p className="mt-2 text-gray-300 leading-relaxed pl-1.5 font-sans">
                        Les transactions de Mobile Money (Orange Money Côte d'Ivoire, Moov rdc, Wave Sénégal) prennent généralement quelques minutes de validation par les administrateurs après soumission de la demande.
                      </p>
                    </details>
                  </div>
                </div>
              </div>
            )}

            {/* ADMINISTRATOR CONSOLE ROUTE */}
            {activeView === 'admin_dash' && (currentUser?.role === 'admin' || currentUser?.role === 'superadmin') && (() => {
              const currentAdminRecord = currentUser ? admins.find(a => a.email.trim().toLowerCase() === currentUser.email.trim().toLowerCase()) : null;
              const adminPermissions = currentUser?.role === 'superadmin'
                ? (['video', 'payment', 'moderation', 'users', 'withdrawal'] as ('video' | 'payment' | 'moderation' | 'users' | 'withdrawal')[])
                : (currentAdminRecord?.permissions || []);
              return (
                <AdminDashboard
                  videos={videos}
                  users={users}
                  transactions={transactions}
                  onAddVideo={handleAddVideo}
                  onDeleteVideo={handleDeleteVideo}
                  onUpdateUserStatus={handleUpdateUserStatus}
                  onApproveWithdrawal={handleApproveWithdrawal}
                  onRejectWithdrawal={handleRejectWithdrawal}
                  settings={settings}
                  adminPermissions={adminPermissions}
                />
              );
            })()}

            {/* SUPER ADMINISTRATOR CONSOLE ROUTE */}
            {activeView === 'super_dash' && currentUser?.role === 'superadmin' && (
              <SuperAdminDashboard
                users={users}
                admins={admins}
                transactions={transactions}
                alerts={alerts}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onAddAdmin={handleAddAdmin}
                onUpdateAdminStatus={handleUpdateAdminStatus}
                onDeleteAdmin={handleDeleteAdmin}
                onClearFraudulentGains={handleClearFraudulentGains}
                onBlockIp={handleBlockIp}
                onResolveAlert={handleResolveAlert}
                onTriggerGlobalNotification={handleTriggerGlobalNotification}
              />
            )}
          </main>
        )}
      </div>

      {/* FOOTER PUBLIC BRAND BAR (only visible on large screens) */}
      <footer className="hidden md:flex bg-brand-black border-t border-gray-850 px-6 py-3.5 shrink-0 justify-between items-center text-xs text-gray-500">
        <span className="font-sans">© 2026 CASHVIDEO Program. Inspiré des mécaniques TikTok.</span>
        <div className="flex gap-4 font-mono text-[10px]">
          <span className="text-gray-400">DEMO FRONT PROTOTYPE (LOCAL STORAGE PERSISTENCE)</span>
          <span>SÉCURITÉ : SHA-256</span>
        </div>
      </footer>

      {/* ===================== SUPER ADMIN PASSWORD CONFIRMATION MODAL ===================== */}
      <AnimatePresence>
        {pendingSuperAdminUser && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-fade-in">
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              className="bg-[#0b0c16] border-2 border-purple-500/30 p-6 rounded-3xl max-w-sm w-full space-y-5 shadow-[0_0_50px_rgba(168,85,247,0.15)] relative text-center"
            >
              <button
                type="button"
                onClick={() => setPendingSuperAdminUser(null)}
                className="absolute top-4 right-4 p-1.5 hover:bg-gray-900 rounded-lg text-gray-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1">
                <div className="inline-block bg-purple-500/10 p-3 rounded-2xl border-2 border-purple-500/30 text-purple-400 mb-2">
                  <Lock className="w-6 h-6 animate-pulse" />
                </div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
                  Accès Super Administrateur
                </h3>
                <p className="text-[11px] text-gray-400 font-sans leading-normal">
                  Veuillez spécifier le mot de passe pour autoriser la connexion sur le profil de <span className="text-purple-300 font-semibold">{pendingSuperAdminUser.name}</span>.
                </p>
              </div>

              {superAdminPassError && (
                <div className="bg-red-950/55 border border-red-500/40 text-[11px] text-red-400 p-2.5 rounded-xl text-center font-semibold">
                  ⚠️ {superAdminPassError}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSuperAdminPassError('');
                  if (superAdminPassInput === 'solodivinda') {
                    setCurrentUser(pendingSuperAdminUser);
                    setActiveView('super_dash');
                    setPendingSuperAdminUser(null);
                  } else {
                    setSuperAdminPassError('Mot de passe incorrect ou non autorisé !');
                  }
                }}
                className="space-y-3"
              >
                <div className="space-y-1 text-left">
                  <label className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wide">Clé d'accès requise</label>
                  <input
                    type="password"
                    placeholder="Saisissez le mot de passe..."
                    value={superAdminPassInput}
                    onChange={(e) => setSuperAdminPassInput(e.target.value)}
                    className="w-full bg-black border border-purple-500/20 focus:border-purple-500 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500/30 text-center font-mono placeholder-gray-600 transition-all font-bold"
                    required
                    autoFocus
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingSuperAdminUser(null)}
                    className="w-1/2 border border-gray-800 hover:bg-gray-900 text-gray-400 text-xs py-2.5 rounded-xl cursor-pointer transition-all"
                  >
                    ANNULER
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs py-2.5 rounded-xl hover:scale-102 cursor-pointer active:scale-97 transition-all tracking-wider"
                  >
                    VALIDER
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================== AUTH SELECT MODAL WINDOW ===================== */}
      <AnimatePresence>
        {authModalOpen && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              className="bg-gray-900 border border-gray-800 p-6 rounded-3xl max-w-sm w-full space-y-5 shadow-2xl relative"
            >
              <button
                onClick={() => setAuthModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-1">
                <div className="inline-block bg-amber-500/10 p-2.5 rounded-2xl border border-amber-500/20 text-amber-500 mb-2">
                  <Key className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {isRegisterMode ? 'Créer un compte spectateur' : 'Connexion sécurisée'}
                </h3>
                <p className="text-[11px] text-gray-400 font-sans leading-normal">
                  Connectez-vous pour commencer à accumuler des FC sur vos visionnages.
                </p>
              </div>

              {authError && (
                <div className="bg-red-950/40 border border-red-500/30 text-[10px] text-red-400 p-2 rounded-xl text-center font-bold">
                  ⚠️ {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {isRegisterMode && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400">Nom complet</label>
                    <input
                      type="text"
                      placeholder="Ex. Jean Moreau"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                      required
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400">Adresse E-mail</label>
                  <input
                    type="email"
                    placeholder="votre-compte@gmail.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-400">Mot de passe</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full bg-black border border-gray-800 rounded-xl p-2.5 text-xs text-white"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold text-xs py-2.5 rounded-xl hover:scale-102 cursor-pointer active:scale-97 transition-all flex items-center justify-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{isRegisterMode ? "S'INSCRIRE AVEC L'EMAIL" : "SE CONNECTER PAR EMAIL"}</span>
                </button>
              </form>

              {/* Divider */}
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-850"></div>
                </div>
                <span className="relative px-3 bg-gray-900 text-[10px] font-mono text-gray-500">OU</span>
              </div>

              {/* Google signup visual button */}
              <button
                type="button"
                onClick={triggerGoogleOAuthSimulate}
                disabled={googleLoading}
                className="w-full p-2.5 hover:bg-gray-800 text-white border border-gray-800 rounded-xl text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all"
              >
                <Compass className={`w-4 h-4 text-red-400 ${googleLoading ? 'animate-spin' : ''}`} />
                <span>{googleLoading ? 'CONNEXION EN COURS...' : 'Se connecter avec Google'}</span>
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsRegisterMode(!isRegisterMode)}
                  className="text-[11px] text-amber-500 hover:text-white"
                >
                  {isRegisterMode ? "Déjà membre ? Se connecter" : "Pas de compte ? Créer un profil"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
