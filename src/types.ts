/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  walletBalance: number;
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
  lastWatchedVideoId?: string | null;
  isSimulated?: boolean;
  approved?: boolean;
  joinRequestStatus?: 'none' | 'pending' | 'approved' | 'rejected';
}

export interface VideoCampaign {
  id: string; // Document ID
  title: string;
  videoId: string; // 11 char youtube code
  rewardAmount: number; // LKR or currency rewards
  targetCountry: string; // country code/name
  duration: number; // countdown duration in seconds
  active: boolean;
  addedBy: string;
  createdAt: any; // Timestamp
}

export interface CompletedWatch {
  videoId: string;
  rewardAmount: number;
  completedAt: any; // Timestamp
}

export interface AdminProfile {
  uid: string;
  email: string;
  addedBy?: string;
  createdAt: any;
}

export interface WatcherSession {
  terminalId: string; // e.g. "term-1", "term-2"
  profileId: string | null; // UID of profile active in this terminal
  vpnCountry: string; // Currently active simulated VPN country
  vpnIp: string; // Simulated IP address
  activeVideoId: string | null; // Currently playing video ID
  countdown: number; // current balance countdown
  isPlaying: boolean; // is active playing state (from YT API)
  claimed: boolean; // is rewarded claimed for current cycle
}

export const VPN_COUNTRIES = [
  { name: "Sri Lanka", flag: "🇱🇰", code: "LK", baseIp: "220.247.200." },
  { name: "United States", flag: "🇺🇸", code: "US", baseIp: "104.244.42." },
  { name: "United Kingdom", flag: "🇬🇧", code: "GB", baseIp: "188.125.80." },
  { name: "Germany", flag: "🇩🇪", code: "DE", baseIp: "46.165.200." },
  { name: "Japan", flag: "🇯🇵", code: "JP", baseIp: "119.104.100." },
  { name: "India", flag: "🇮🇳", code: "IN", baseIp: "103.220.200." },
  { name: "Australia", flag: "🇦🇺", code: "AU", baseIp: "14.200.100." },
  { name: "Singapore", flag: "🇸🇬", code: "SG", baseIp: "111.93.100." }
];

export function formatDurationToHms(seconds: number): string {
  const sTotal = Math.max(0, Math.floor(seconds));
  const h = Math.floor(sTotal / 3600);
  const m = Math.floor((sTotal % 3600) / 60);
  const s = sTotal % 60;
  return [
    h.toString().padStart(2, '0'),
    m.toString().padStart(2, '0'),
    s.toString().padStart(2, '0')
  ].join(':');
}

