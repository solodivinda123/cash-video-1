/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'user' | 'admin' | 'superadmin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  balance: number; // in simulated USD / FC (e.g., 1 USD = 500 FC)
  dailyStreak: number;
  lastClaimedDate: string | null;
  referralCode: string;
  referredBy: string | null;
  referredCount: number;
  status: 'active' | 'suspended' | 'banned';
  verified: boolean;
  registrationIp: string;
  lastActivityAt: string;
  deviceFingerprint: string;
  watchHistoryCount: number;
  likedVideos: string[]; // list of videoIds
  favoriteVideos: string[]; // list of videoIds
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  status: 'active' | 'suspended';
  permissions: ('video' | 'payment' | 'moderation' | 'users' | 'withdrawal')[];
  createdBy: string;
  createdAt: string;
  password?: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  rewardAmount: number; // In coins or FC
  category: string;
  viewsCount: number;
  likesCount: number;
  sharesCount: number;
  duration: number; // in seconds
  watchTimeRequired: number; // calculated at 80% value
  tags: string[];
  featured: boolean;
  scheduledAt: string | null;
  createdAt: string;
  maxViews: number;
  remainingViews: number;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  type: 'watch_reward' | 'like_bonus' | 'share_bonus' | 'daily_claim' | 'referral_bonus' | 'withdrawal';
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'rejected';
  paymentMethod: string | null; // 'Mobile Money' | 'PayPal' | 'Virement' | 'Crypto'
  paymentRecipient: string | null; // e.g. details of recipient
  createdAt: string;
}

export interface Comment {
  id: string;
  videoId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface FraudAlert {
  id: string;
  userId: string;
  userName: string;
  type: 'multi_account' | 'fast_watching' | 'suspicious_ip' | 'skipped_video';
  description: string;
  ipAddress: string;
  severity: 'low' | 'medium' | 'high';
  status: 'active' | 'resolved' | 'ignored';
  createdAt: string;
}

export interface SystemSettings {
  logoUrl: string;
  siteName: string;
  primaryColor: string; // Hex color code
  maintenanceMode: boolean;
  emailSmtpConfigured: boolean;
  adsEnabled: boolean;
  rewardPerWatchMultiplier: number;
  referralReward: number; // Amount per referred user
  dailyBonusBase: number; // base reward
  minWithdrawalLimit: number; // minimum amount to request withdrawal
  maxWithdrawalLimit: number; // maximum amount to request withdrawal
  withdrawalFeePercent: number; // transaction fee
  doubleAuthEnabled: boolean;
}

export interface PlatformStatSummary {
  totalUsersCount: number;
  totalVideosCount: number;
  simulatedRevenue: number;
  totalPaidOut: number;
  pendingWithdrawalsCount: number;
  activeUsersCount: number;
  bannedUsersCount: number;
}
