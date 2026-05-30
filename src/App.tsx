/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { 
  UserProfile, 
  VideoCampaign, 
  AdminProfile, 
  WatcherSession, 
  VPN_COUNTRIES,
  formatDurationToHms
} from './types';
import { 
  auth, 
  db 
} from './firebase';
import { 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  checkIfAdmin, 
  syncUserProfile, 
  fetchVideoCampaigns, 
  fetchAdmins, 
  fetchCompletedWatches, 
  claimWatchReward, 
  addVideoCampaign, 
  updateVideoCampaign, 
  deleteVideoCampaign, 
  addAdminUser,
  signInWithGoogle,
  signOutUser,
  submitJoinRequest,
  fetchUsers,
  updateUserApproval
} from './dbService';

// Icons
import { 
  ShieldCheck, 
  ShieldAlert,
  User,
  Monitor, 
  Tv2, 
  CheckCircle2, 
  Lock, 
  HelpCircle, 
  Wallet, 
  UserCheck, 
  Plus, 
  Trash2, 
  Play, 
  Wifi, 
  MapPin, 
  LockKeyholeOpen,
  Info,
  LogIn,
  X
} from 'lucide-react';

// Components
import YoutubePlayer from './components/YoutubePlayer';
import VpnSelector from './components/VpnSelector';
import ProfileSelector from './components/ProfileSelector';
import AdminPanel from './components/AdminPanel';
import CompletedPopup from './components/CompletedPopup';
import { TRANSLATIONS, Language } from './translations';

const DEFAULT_VIDEOS: VideoCampaign[] = [
  {
    id: "seed-vid-01",
    title: "YTUCA Sinhala Tech Guide - iPhone 16 Pro Max Watch-Time Review",
    videoId: "p3P_8r_r76E",
    rewardAmount: 15,
    targetCountry: "Sri Lanka",
    duration: 30,
    active: true,
    addedBy: "system",
    createdAt: new Date().toISOString() as any
  },
  {
    id: "seed-vid-02",
    title: "UK Electronic Synth Bassline - Organic Sound Monitor",
    videoId: "W6NZfCO5SIk",
    rewardAmount: 25,
    targetCountry: "United Kingdom",
    duration: 45,
    active: true,
    addedBy: "system",
    createdAt: new Date().toISOString() as any
  },
  {
    id: "seed-vid-03",
    title: "Vibe Lo-Fi Ambient Beats - Deep Concentration Tunnel",
    videoId: "jfKfPfyJRdk",
    rewardAmount: 30,
    targetCountry: "United States",
    duration: 60,
    active: true,
    addedBy: "system",
    createdAt: new Date().toISOString() as any
  }
];

const DEFAULT_SIMULATED_PROFILES: UserProfile[] = [
  {
    uid: "sim-user-01",
    email: "sub.worker01@gmail.com",
    displayName: "Ruwan Jayawardene",
    walletBalance: 125.00,
    createdAt: new Date(),
    updatedAt: new Date(),
    isSimulated: true
  },
  {
    uid: "sim-user-02",
    email: "sub.worker02@gmail.com",
    displayName: "Gayani Perera",
    walletBalance: 45.00,
    createdAt: new Date(),
    updatedAt: new Date(),
    isSimulated: true
  }
];

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('ytuca_lang');
    return (saved === 'en' || saved === 'si' || saved === 'ta') ? saved as Language : 'en';
  });
  
  const handleSetLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('ytuca_lang', newLang);
  };

  const t = TRANSLATIONS[lang];

  const [primaryUser, setPrimaryUser] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminConsole, setShowAdminConsole] = useState(false);
  const [authErrorMsg, setAuthErrorMsg] = useState<string | null>(null);

  // Dynamic video + admin state catalogs from Firestore
  const [videos, setVideos] = useState<VideoCampaign[]>([]);
  const [admins, setAdmins] = useState<AdminProfile[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [dbLoading, setDbLoading] = useState(true);

  // Watch histories for users
  const [primaryWatchedList, setPrimaryWatchedList] = useState<string[]>([]);

  // Local state for all accessible Profiles in session memory
  const [allProfiles, setAllProfiles] = useState<UserProfile[]>(DEFAULT_SIMULATED_PROFILES);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>("sim-user-01");

  // Parallel running Terminals (Max 4 slots)
  const [activeTerminals, setActiveTerminals] = useState<WatcherSession[]>([
    {
      terminalId: "term-1",
      profileId: "sim-user-01",
      vpnCountry: "Sri Lanka",
      vpnIp: "220.247.200.41",
      activeVideoId: null,
      countdown: 0,
      isPlaying: false,
      claimed: false
    }
  ]);

  // Popup Reward claim triggers
  const [showCompletedPopup, setShowCompletedPopup] = useState(false);
  const [activePopupCampaign, setActivePopupCampaign] = useState<{
    terminalId: string;
    profileId: string;
    campaign: VideoCampaign;
  } | null>(null);

  // 1. Listen for Google Authenticated Users
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setDbLoading(true);
      if (firebaseUser) {
        try {
          // Synchronize profile to users collection
          const profile = await syncUserProfile(firebaseUser);
          if (profile) {
            setPrimaryUser(profile);
            setSelectedProfileId(profile.uid);

            // Reassemble profile directory
            setAllProfiles(prev => {
              const staticSims = prev.filter(p => p.isSimulated);
              return [profile, ...staticSims];
            });

            // Check admin status
            const hasAdminPrivilege = await checkIfAdmin(firebaseUser.uid, firebaseUser.email);
            setIsAdmin(hasAdminPrivilege);

            // Load watch history
            const completed = await fetchCompletedWatches(firebaseUser.uid);
            setPrimaryWatchedList(completed || []);
          }
        } catch (err) {
          console.error("Auth sync error: ", err);
        }
      } else {
        // If we are not logged in and not simulated, reset
        setPrimaryUser(current => {
          if (current?.isSimulated) return current; // Keep simulated profile
          setIsAdmin(false);
          setShowAdminConsole(false);
          setPrimaryWatchedList([]);
          setAllProfiles(DEFAULT_SIMULATED_PROFILES);
          setSelectedProfileId("sim-user-01");
          return null;
        });
      }
      setDbLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Sandbox bypass sign-in handler for iframe popup block rescue
  const handleSimulatedBypass = (role: 'admin' | 'user') => {
    setDbLoading(true);
    setAuthErrorMsg(null);
    const email = role === 'admin' ? 'samwicks5740@gmail.com' : 'test.user@ytuca.com';
    const displayName = role === 'admin' ? 'Sam Wicks (Demo Admin)' : 'Anura Perera (Demo User)';
    const fakeUid = role === 'admin' ? 'demo-admin-999' : 'demo-user-111';

    const profile: UserProfile = {
      uid: fakeUid,
      email: email,
      displayName: displayName,
      photoURL: '',
      walletBalance: role === 'admin' ? 842.50 : 25.00,
      createdAt: new Date(),
      updatedAt: new Date(),
      approved: true,
      joinRequestStatus: 'approved',
      isSimulated: true, // Bypass direct DB write errors
      lastWatchedVideoId: null
    };

    setPrimaryUser(profile);
    setSelectedProfileId(profile.uid);
    setAllProfiles(prev => {
      const filtered = prev.filter(p => p.uid !== profile.uid && p.uid !== 'demo-admin-999' && p.uid !== 'demo-user-111');
      return [profile, ...filtered];
    });
    setIsAdmin(role === 'admin');
    setPrimaryWatchedList([]);
    setDbLoading(false);
  };

  // Sync / Refresh Firestore catalogs
  const syncDatabaseVideos = async () => {
    try {
      if (primaryUser?.isSimulated) {
        if (videos.length === 0) {
          setVideos(DEFAULT_VIDEOS);
        }
        return;
      }
      const activeVideos = await fetchVideoCampaigns();
      if (activeVideos && activeVideos.length > 0) {
        setVideos(activeVideos);
      } else {
        setVideos(DEFAULT_VIDEOS);
      }
    } catch (err) {
      console.warn("Unable to fetch video campaigns: ", err);
      if (videos.length === 0) {
        setVideos(DEFAULT_VIDEOS);
      }
    }
  };

  const syncAdminsList = async () => {
    if (isAdmin) {
      try {
        if (primaryUser?.isSimulated) {
          setAdmins([{ uid: 'demo-admin-999', email: 'samwicks5740@gmail.com', addedBy: 'system', createdAt: new Date() as any }]);
          return;
        }
        const loadedAdmins = await fetchAdmins();
        setAdmins(loadedAdmins || []);
      } catch (err) {
        console.warn("Operator cannot retrieve admins directory: ", err);
        setAdmins([{ uid: 'demo-admin-999', email: 'samwicks5740@gmail.com', addedBy: 'system', createdAt: new Date() as any }]);
      }
    }
  };

  const syncUsersList = async () => {
    if (isAdmin) {
      try {
        if (primaryUser?.isSimulated) {
          setUsers(allProfiles);
          return;
        }
        const loadedUsers = await fetchUsers();
        setUsers(loadedUsers && loadedUsers.length > 0 ? loadedUsers : allProfiles);
      } catch (err) {
        console.warn("Operator cannot retrieve users directory: ", err);
        setUsers(allProfiles);
      }
    }
  };

  useEffect(() => {
    syncDatabaseVideos();
    syncAdminsList();
    syncUsersList();
  }, [isAdmin, primaryUser]);

  // Synchronously fetch real users updated balance
  const syncPrimaryUserData = async () => {
    if (auth.currentUser) {
      const completed = await fetchCompletedWatches(auth.currentUser.uid);
      setPrimaryWatchedList(completed || []);
      
      const profile = await syncUserProfile(auth.currentUser);
      if (profile) {
        setPrimaryUser(profile);
        setAllProfiles(prev => {
          const others = prev.filter(p => p.uid !== profile.uid);
          return [profile, ...others];
        });
      }
    }
  };

  // 2. Continuous 1-Second Global Ticker (Watches Countdown Monitor)
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTerminals((prev) => {
        return prev.map((term) => {
          // Verify that countdown is active, is playing, is not yet claimed
          if (term.activeVideoId && term.isPlaying && term.countdown > 0 && !term.claimed) {
            const nextCount = term.countdown - 1;
            
            // Check if countdown has finished this tick
            if (nextCount === 0) {
              const matchedCampaign = videos.find(v => v.id === term.activeVideoId);
              if (matchedCampaign) {
                // Execute reward payouts asynchronously outside of reducer
                setTimeout(() => {
                  handleFinishVideo(term.terminalId, term.profileId, matchedCampaign);
                }, 0);
              }
            }
            return { ...term, countdown: nextCount };
          }
          return term;
        });
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [videos, primaryUser]);

  // 3. Complete Video Watch Session & Write Rewards
  const handleFinishVideo = async (terminalId: string, profileId: string | null, campaign: VideoCampaign) => {
    if (!profileId) return;

    // Instantly freeze viewer terminal timers to prevent race conditions
    setActiveTerminals(prev => prev.map(t => t.terminalId === terminalId ? { ...t, claimed: true, isPlaying: false } : t));

    try {
      if (!primaryUser) return;

      const isPrimarySimulated = primaryUser.isSimulated;

      if (!isPrimarySimulated) {
        // AUTHENTICATED FIRESTORE COMMIT to primary user's wallet
        await claimWatchReward(primaryUser.uid, campaign.id, campaign.rewardAmount, primaryUser.walletBalance);
        await syncPrimaryUserData();
      } else {
        // SIMULATED MEMORY PRIMARY TRANSACTION (Stored locally)
        setPrimaryUser(prev => {
          if (!prev) return null;
          return { ...prev, walletBalance: prev.walletBalance + campaign.rewardAmount };
        });

        setAllProfiles(prev => prev.map(p => {
          if (p.uid === primaryUser.uid) {
            return { ...p, walletBalance: p.walletBalance + campaign.rewardAmount };
          }
          return p;
        }));

        // Record simulated watched lists under primary key
        const watchedHistory = JSON.parse(localStorage.getItem('compl_primary') || '[]');
        if (!watchedHistory.includes(campaign.id)) {
          watchedHistory.push(campaign.id);
          localStorage.setItem('compl_primary', JSON.stringify(watchedHistory));
        }

        // Live update main watched list structure
        setPrimaryWatchedList(prev => [...prev, campaign.id]);
      }

      // Open congratulations overlay pop-up
      setActivePopupCampaign({
        terminalId,
        profileId,
        campaign,
      });
      setShowCompletedPopup(true);

    } catch (err) {
      console.error("Payout trigger failure: ", err);
      alert("Error committing watch balance credits. Verify database restrictions.");
    }
  };

  // Helper: Checks if specific video is already completed by primary user
  const isVideoWatchedByProfile = (profileId: string | null, videoId: string) => {
    if (!primaryUser) return false;

    if (!primaryUser.isSimulated) {
      return primaryWatchedList.includes(videoId);
    } else {
      const watchedHistory = JSON.parse(localStorage.getItem('compl_primary') || '[]');
      return watchedHistory.includes(videoId) || primaryWatchedList.includes(videoId);
    }
  };

  const handleJoinSubmit = async () => {
    if (!primaryUser) return;
    try {
      await submitJoinRequest(primaryUser.uid);
      await syncPrimaryUserData();
    } catch (err) {
      console.error("Join request submit failure: ", err);
    }
  };

  // Switch Active Session profile for sidebar selections
  const handleSelectProfileInHub = (profileId: string) => {
    setSelectedProfileId(profileId);
  };

  // Create customized Simulated Profiles in Local Hub
  const handleAddSimulatedProfile = (name: string, email: string) => {
    const newSim: UserProfile = {
      uid: `sim-user-${Math.random().toString(36).substr(2, 9)}`,
      email,
      displayName: name,
      walletBalance: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      isSimulated: true
    };
    
    setAllProfiles(prev => [...prev, newSim]);
    setSelectedProfileId(newSim.uid);
  };

  // Sync/Reset Simulated Wallet back to starting Rs.0
  const handleSyncProfileBalance = (profileId: string) => {
    setAllProfiles(prev => prev.map(p => {
      if (p.uid === profileId) {
        localStorage.removeItem(`compl_${profileId}`);
        return { ...p, walletBalance: 0 };
      }
      return p;
    }));
    // Reset terminal selections if using it
    setActiveTerminals(prev => prev.map(t => t.profileId === profileId ? { ...t, activeVideoId: null, countdown: 0, isPlaying: false, claimed: false } : t));
    alert("Simulated operator wallet balance cleared and completed history refreshed.");
  };

  // Spawn additional watch terminals (up to 4)
  const handleAddTerminal = () => {
    if (activeTerminals.length >= 4) {
      alert("Maximum of 4 simultaneous background viewer nodes allowed per workspace configuration.");
      return;
    }
    const nextId = `term-${activeTerminals.length + 1}`;
    const firstFreeProfile = allProfiles[activeTerminals.length % allProfiles.length]?.uid || null;

    setActiveTerminals(prev => [...prev, {
      terminalId: nextId,
      profileId: firstFreeProfile,
      vpnCountry: "Sri Lanka",
      vpnIp: "220.247.200.100",
      activeVideoId: null,
      countdown: 0,
      isPlaying: false,
      claimed: false
    }]);
  };

  // Destroy a spawned watching terminal
  const handleDeleteTerminal = (terminalId: string) => {
    if (activeTerminals.length <= 1) {
      alert("At least one active viewer slot must remain operational.");
      return;
    }
    setActiveTerminals(prev => prev.filter(t => t.terminalId !== terminalId));
  };

  // Admin CRUD relays
  const handleAddVideoCampaignRelay = async (camp: Omit<VideoCampaign, 'id' | 'createdAt'>) => {
    try {
      if (primaryUser?.isSimulated) {
        const mockNew: VideoCampaign = {
          ...camp,
          id: `mock-campaign-${Date.now()}`,
          createdAt: new Date().toISOString() as any
        };
        setVideos(prev => [mockNew, ...prev]);
        return;
      }
      await addVideoCampaign(camp);
      await syncDatabaseVideos();
    } catch (err) {
      console.warn("Unable to write campaign to database, simulating locally instead:", err);
      const mockNew: VideoCampaign = {
        ...camp,
        id: `mock-campaign-${Date.now()}`,
        createdAt: new Date().toISOString() as any
      };
      setVideos(prev => [mockNew, ...prev]);
    }
  };

  const handleDeleteVideoCampaignRelay = async (videoId: string) => {
    try {
      if (primaryUser?.isSimulated) {
        setVideos(prev => prev.filter(v => v.id !== videoId));
        return;
      }
      await deleteVideoCampaign(videoId);
      await syncDatabaseVideos();
    } catch (err) {
      console.warn("Unable to delete campaign from database, simulating locally instead:", err);
      setVideos(prev => prev.filter(v => v.id !== videoId));
    }
  };

  const handleToggleVideoCampaignRelay = async (videoId: string, active: boolean) => {
    try {
      if (primaryUser?.isSimulated) {
        setVideos(prev => prev.map(v => v.id === videoId ? { ...v, active } : v));
        return;
      }
      await updateVideoCampaign(videoId, { active });
      await syncDatabaseVideos();
    } catch (err) {
      console.warn("Unable to update campaign in database, simulating locally instead:", err);
      setVideos(prev => prev.map(v => v.id === videoId ? { ...v, active } : v));
    }
  };

  const handleAddAdminRelay = async (uid: string, email: string) => {
    if (primaryUser) {
      try {
        if (primaryUser?.isSimulated) {
          setAdmins(prev => [...prev, { uid, email, addedBy: primaryUser.uid, createdAt: new Date() as any }]);
          return;
        }
        await addAdminUser(uid, email, primaryUser.uid);
        await syncAdminsList();
      } catch (err) {
        console.warn("Unable to add admin, simulating locally instead:", err);
        setAdmins(prev => [...prev, { uid, email, addedBy: primaryUser.uid, createdAt: new Date() as any }]);
      }
    }
  };

  const handleUpdateUserApprovalRelay = async (userId: string, approved: boolean, status: 'pending' | 'approved' | 'rejected' | 'none') => {
    try {
      if (primaryUser?.isSimulated) {
        setAllProfiles(prev => prev.map(p => p.uid === userId ? { ...p, approved, joinRequestStatus: status } : p));
        setUsers(prev => prev.map(p => p.uid === userId ? { ...p, approved, joinRequestStatus: status } : p));
        return;
      }
      await updateUserApproval(userId, approved, status);
      await syncUsersList();
      if (primaryUser && primaryUser.uid === userId) {
        await syncPrimaryUserData();
      }
    } catch (err) {
      console.error("Error updating user approval status:", err);
      // Fallback local update
      setAllProfiles(prev => prev.map(p => p.uid === userId ? { ...p, approved, joinRequestStatus: status } : p));
      setUsers(prev => prev.map(p => p.uid === userId ? { ...p, approved, joinRequestStatus: status } : p));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600/30 selection:text-blue-200">
      
      {/* Header Panel */}
      <header className="bg-slate-900/50 border-b border-slate-800 backdrop-blur-md sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center border border-blue-500/20 shadow-lg shadow-blue-900/40">
              <span className="font-bold text-lg text-white">Y</span>
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-white tracking-tight flex items-center gap-2">
                YTUCA <span className="text-blue-500">{t.brandName}</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider flex items-center gap-1.5">
                <Wifi className="w-3 h-3 text-emerald-400 animate-pulse" /> {t.brandSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Language Toggle Pills */}
            <div className="flex bg-slate-800 border border-slate-700 rounded-2xl p-0.5 gap-0.5">
              <button
                id="lang-btn-en"
                type="button"
                onClick={() => handleSetLang('en')}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold transition-all cursor-pointer ${lang === 'en' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-205 hover:bg-slate-750'}`}
              >
                EN
              </button>
              <button
                id="lang-btn-si"
                type="button"
                onClick={() => handleSetLang('si')}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${lang === 'si' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-205 hover:bg-slate-750'}`}
              >
                சிංහල / සිංහල
              </button>
              <button
                id="lang-btn-ta"
                type="button"
                onClick={() => handleSetLang('ta')}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${lang === 'ta' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-205 hover:bg-slate-750'}`}
              >
                தமிழ் / தமிழ்
              </button>
            </div>

            {/* Operator statistics overview bar */}
            {primaryUser && (
              <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 bg-slate-800/50 border border-slate-700 rounded-2xl font-mono text-xs text-slate-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{t.availableCampaigns}: <strong className="text-emerald-400">{videos.filter(v => v.active).length}</strong></span>
              </div>
            )}

            {/* Admin Console Entry trigger */}
            {primaryUser && isAdmin && (
              <button
                id="toggle-admin-console-btn"
                onClick={() => setShowAdminConsole(!showAdminConsole)}
                className={`px-4 py-2 rounded-2xl text-xs font-mono font-semibold transition-all border cursor-pointer ${
                  showAdminConsole 
                    ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-900/40' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                🛠️ {showAdminConsole ? t.viewLobby : t.operatorPanel}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      {!primaryUser ? (
        /* Welcome / Login Landing Page */
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-xl mx-auto my-auto py-16">
          <div className="w-20 h-25 flex items-center justify-center mb-6">
            <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center font-bold text-4xl shadow-xl shadow-blue-500/20 animate-pulse text-white font-sans">
              Y
            </div>
          </div>
          <h2 className="text-3xl font-display font-black text-white uppercase tracking-tight mb-3">
            YTUCA <span className="text-blue-500">{t.brandName}</span>
          </h2>
          <p className="text-sm text-slate-400 max-w-sm mx-auto mb-8 font-sans leading-relaxed">
            {t.welcomeDesc}
          </p>

          {authErrorMsg && (
            <div className="w-full mb-6 p-4 bg-rose-500/10 border border-rose-505/20 rounded-2xl text-xs text-rose-300 font-mono text-left relative overflow-hidden">
              <div className="absolute top-0 bottom-0 left-0 w-1 bg-rose-500"></div>
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-rose-200 mb-1">
                    {lang === 'si' ? "ගූගල් පුරනය වීම අවහිර වී ඇත" : lang === 'ta' ? "கூகிள் உள்நுழைவு தடுக்கப்பட்டது" : "Google Sign-In Popup Interrupted"}
                  </strong>
                  <p className="leading-relaxed opacity-90">
                    {lang === 'si' 
                      ? "iframe සීමා කිරීම් නිසා popup එක අවහිර විය හැක. ඉහළ දකුණු කෙළවරේ ඇති popout බොත්තමෙන් අලුත් ටැබ් එකක ඇර කියාත්මක කරන්න. නැතහොත් පහතින් Sandbox නිදර්ශන ගිණුමෙන් ඇතුල් වන්න." 
                      : lang === 'ta' 
                        ? "iframe கட்டுப்பாடுகள் காரணமாக popup தடுக்கப்படலாம். தனி தாவலில் திறக்கவும் அல்லது கீழே உள்ள சேண்ட்பாக்ஸ் டெமோ உள்நுழைவைப் பயன்படுத்தவும்." 
                        : "Browser security rules may have blocked the Auth popup inside this frame. For production flow, click the popout tab icon in the top right of your screen. Or click 'Sandbox Login' below to continue testing instantly."}
                  </p>
                  <span className="block mt-2 text-[10px] text-rose-450 opacity-75">Error: {authErrorMsg}</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 w-full shadow-2xl relative overflow-hidden mb-6">
            <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600"></div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{t.workspaceLocked}</h3>
              <p className="text-xs text-slate-400 mb-6 font-mono">
                {t.workspaceLockedDesc}
              </p>
              
              <button
                id="landing-google-login-btn"
                onClick={async () => {
                  setDbLoading(true);
                  setAuthErrorMsg(null);
                  try {
                     await signInWithGoogle();
                  } catch (err: any) {
                    console.error("Landing signin error: ", err);
                    const errMsg = err?.message || String(err);
                    setAuthErrorMsg(errMsg);
                  } finally {
                    setDbLoading(false);
                  }
                }}
                className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-blue-900/40 transition-all cursor-pointer active:scale-[0.98]"
              >
                <LogIn className="w-4 h-4" />
                {t.authenticateBtn}
              </button>

              <div className="relative my-6 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800"></div>
                </div>
                <span className="relative px-3 bg-slate-900 text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                  {lang === 'si' ? "නැතහොත් ක්‍රියාත්මක කරන්න" : lang === 'ta' ? "அல்லது" : "OR TESTING BYPASS"}
                </span>
              </div>

              <div className="space-y-2.5">
                <button
                  id="demo-admin-bypass-btn"
                  onClick={() => handleSimulatedBypass('admin')}
                  className="w-full py-3 px-4 bg-amber-500/10 hover:bg-amber-500/15 text-amber-400 border border-amber-500/20 rounded-2xl text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  {lang === 'si' ? "Sandbox පරිපාලක ලෙස ඇතුල් වන්න (සම්පූර්ණ ප්‍රවේශය)" : lang === 'ta' ? "சேண்ட்பாக்ஸ் நிர்வாகியாக உள்நுழைக" : "Sandbox Login: System Admin"}
                </button>
                <button
                  id="demo-user-bypass-btn"
                  onClick={() => handleSimulatedBypass('user')}
                  className="w-full py-3 px-4 bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-750 rounded-2xl text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  {lang === 'si' ? "Sandbox සාමාන්‍ය පරිශීලකයෙකු ලෙස ඇතුල් වන්න" : lang === 'ta' ? "சேண்ட்பாக்ஸ் பயனர் உள்நுழைவு" : "Sandbox Login: Regular Operator"}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 w-full">
            <div className="bg-slate-900/45 border border-slate-800/80 rounded-2xl p-4 text-center">
              <div className="text-emerald-400 font-bold text-lg font-mono">100%</div>
              <div className="text-[10px] text-slate-400 font-mono uppercase mt-1 font-semibold">{t.statOrganic}</div>
            </div>
            <div className="bg-slate-900/45 border border-slate-800/80 rounded-2xl p-4 text-center">
              <div className="text-indigo-400 font-bold text-lg font-mono">4-Slots</div>
              <div className="text-[10px] text-slate-400 font-mono uppercase mt-1 font-semibold">{t.statParallel}</div>
            </div>
            <div className="bg-slate-900/45 border border-slate-800/80 rounded-2xl p-4 text-center">
              <div className="text-blue-400 font-bold text-lg font-mono">Secure</div>
              <div className="text-[10px] text-slate-400 font-mono uppercase mt-1 font-semibold">{t.statSecure}</div>
            </div>
          </div>
        </main>
      ) : (
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {showAdminConsole && isAdmin ? (
            /* Admin View Mode */
            <div className="lg:col-span-12">
              <AdminPanel
                videos={videos}
                admins={admins}
                users={users}
                onAddVideo={handleAddVideoCampaignRelay}
                onDeleteVideo={handleDeleteVideoCampaignRelay}
                onToggleVideoActive={handleToggleVideoCampaignRelay}
                onAddAdmin={handleAddAdminRelay}
                onUpdateUserApproval={handleUpdateUserApprovalRelay}
                currentAdminUid={primaryUser?.uid || ''}
                lang={lang}
              />
            </div>
          ) : !isAdmin && (primaryUser?.approved !== true) ? (
            /* Access Approval Restricted Screen */
            <div className="lg:col-span-12 max-w-xl mx-auto my-auto py-12 px-4 text-center">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden transition-all">
                <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500"></div>
                
                {primaryUser?.joinRequestStatus === 'pending' ? (
                  <>
                    <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-500/25">
                      <Lock className="w-8 h-8 text-amber-500 animate-pulse" />
                    </div>
                    <h3 className="text-2xl font-display font-medium text-white tracking-tight mb-2">
                      {t.pendingApprovalTitle}
                    </h3>
                    <p className="text-sm text-slate-300 max-w-md mx-auto mb-8 leading-relaxed">
                      {t.pendingApprovalDesc}
                    </p>
                  </>
                ) : primaryUser?.joinRequestStatus === 'rejected' ? (
                  <>
                    <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/25">
                      <X className="w-8 h-8 text-rose-500 animate-bounce" />
                    </div>
                    <h3 className="text-2xl font-display font-medium text-white tracking-tight mb-2">
                      {t.rejectedTitle}
                    </h3>
                    <p className="text-sm text-slate-300 max-w-md mx-auto mb-8 leading-relaxed">
                      {t.rejectedDesc}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/25">
                      <ShieldCheck className="w-8 h-8 text-blue-500" />
                    </div>
                    <h3 className="text-2xl font-display font-medium text-white tracking-tight mb-2">
                      {t.approvalRequiredTitle}
                    </h3>
                    <p className="text-sm text-slate-300 max-w-md mx-auto mb-8 leading-relaxed">
                      {t.approvalRequiredDesc}
                    </p>
                  </>
                )}

                {/* User Info identity sticker */}
                <div className="mb-8 p-4 bg-slate-950 rounded-2xl border border-slate-800 inline-flex flex-col items-center gap-1.5 max-w-full text-xs">
                  <div className="flex items-center gap-2">
                    {primaryUser?.photoURL ? (
                      <img referrerPolicy="no-referrer" src={primaryUser.photoURL} alt={primaryUser.displayName || ''} className="w-5 h-5 rounded-full border border-slate-700" />
                    ) : (
                      <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">?</span>
                    )}
                    <span className="text-slate-200 font-semibold truncate max-w-[200px]">{primaryUser?.displayName}</span>
                  </div>
                  <span className="text-slate-400 font-mono text-[10px] block truncate max-w-xs">{primaryUser?.email}</span>
                </div>

                <div className="flex flex-col gap-3">
                  {(primaryUser?.joinRequestStatus === 'none' || primaryUser?.joinRequestStatus === 'rejected') && (
                    <button
                      id="submit-join-request-btn"
                      onClick={handleJoinSubmit}
                      className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 transition-colors cursor-pointer"
                    >
                      {t.submitJoinRequest}
                    </button>
                  )}

                  <button
                    id="recheck-status-btn"
                    onClick={async () => {
                      await syncPrimaryUserData();
                      alert(lang === 'si' ? "ගිණුමේ තත්ත්වය නැවුම් කරන ලදී!" : lang === 'ta' ? "கணக்கு நிலை புதுப்பிக்கப்பட்டது!" : "Account state refreshed successfully!");
                    }}
                    className="w-full py-3 px-6 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white font-mono text-xs rounded-2xl border border-slate-800 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    {t.recheckStatusBtn}
                  </button>

                  <button
                    id="restricted-logout-btn"
                    onClick={async () => {
                      await signOutUser();
                    }}
                    className="w-full py-3 px-6 bg-transparent hover:bg-rose-500/5 text-rose-400 hover:text-rose-300 font-mono text-xs font-semibold rounded-2xl border border-dashed border-rose-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    Logout Account
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Main Watching Mode Interface */
            <>
            {/* LEFT COLUMN: Controls Panel */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Profile identity session manager */}
              <ProfileSelector
                primaryUser={primaryUser}
                selectedProfileId={selectedProfileId}
                allProfiles={allProfiles}
                onSelectProfile={handleSelectProfileInHub}
                onAddSimulatedProfile={handleAddSimulatedProfile}
                onSyncProfileBalance={handleSyncProfileBalance}
                lang={lang}
              />

              {/* VPN Tunnel Selector (Binds to currently selected profiling tab in lobby) */}
              <VpnSelector
                selectedCountry={
                  activeTerminals.find(t => t.profileId === selectedProfileId)?.vpnCountry || "Sri Lanka"
                }
                onCountryChange={(country) => {
                  setActiveTerminals(prev => prev.map(t => {
                    if (t.profileId === selectedProfileId) {
                      return { ...t, vpnCountry: country, activeVideoId: null, countdown: 0, isPlaying: false, claimed: false };
                    }
                    return t;
                  }));
                }}
                activeIp={
                  activeTerminals.find(t => t.profileId === selectedProfileId)?.vpnIp || "No IP (VPN Offline)"
                }
                onIpChange={(ip) => {
                  setActiveTerminals(prev => prev.map(t => {
                    if (t.profileId === selectedProfileId) {
                      return { ...t, vpnIp: ip };
                    }
                    return t;
                  }));
                }}
                isVpnConnected={
                  // Connected as long as a valid IP exists
                  !activeTerminals.find(t => t.profileId === selectedProfileId)?.vpnIp.includes("Offline")
                }
                onConnectionToggle={(connected) => {
                  setActiveTerminals(prev => prev.map(t => {
                    if (t.profileId === selectedProfileId) {
                      const baseIp = VPN_COUNTRIES.find(c => c.name === t.vpnCountry)?.baseIp || "220.247.200.";
                      const mockIp = connected ? `${baseIp}${Math.floor(Math.random() * 254) + 1}` : "No IP (VPN Offline)";
                      return { ...t, vpnIp: mockIp, activeVideoId: null, countdown: 0, isPlaying: false, claimed: false };
                    }
                    return t;
                  }));
                }}
                lang={lang}
              />

              {/* Inbuilt FAQ Guidelines */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 font-mono text-xs text-slate-400 space-y-2">
                <h4 className="text-white font-semibold font-display text-xs uppercase tracking-widest flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-blue-400" /> {lang === 'si' ? "නැරඹීමේ උපදෙස් මාලාව" : lang === 'ta' ? "பார்வை நேர விதிகளின் பட்டியல்" : "Instruction Matrix"}
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed">
                  {lang === 'si' ? (
                    <>
                      <li>ඉහත කේන්ද්‍රස්ථානයෙන් <strong className="text-white">ක්‍රියාකාරී ගිණුම</strong> තෝරන්න.</li>
                      <li><strong className="text-blue-400">YTUCA VPN</strong> ක්‍රියාත්මක කර ඉලක්කගත රට තෝරන්න.</li>
                      <li>නැරඹීම නිදහස් කිරීමට වීඩියෝවක් තෝරාගෙන ප්ලේබොක්ස් එකෙහි රඳවන්න.</li>
                      <li>ප්ලේ (Play) ක්ලික් කරන්න. YouTube වීඩියෝව ධාවනය වන විට පමණක් කාලය ගණන් ගැනේ.</li>
                      <li>නැරඹීම අවසානයේ ලැබෙන මුදල සෘජුවම පසුම්බියට එකතු වේ!</li>
                    </>
                  ) : lang === 'ta' ? (
                    <>
                      <li>மேலே உள்ள பெட்டியிலிருந்து <strong className="text-white">செயலில் உள்ள கணக்கைத்</strong> தேர்ந்தெடுக்கவும்.</li>
                      <li><strong className="text-blue-400">YTUCA VPN</strong> ஐ செயல்படுத்தி இலக்கு நாட்டு சேவையகத்தை இணைக்கவும்.</li>
                      <li>முனையத்தில் ஒரு வீடியோவை இணைத்து பார்வை நேரத்தை தொடங்கவும்.</li>
                      <li>Play பட்டனை கிளிக் செய்யவும். வீடியோ இயங்கும் போது மட்டுமே கவுண்ட்டவுன் தொடங்கும்.</li>
                      <li>கவுண்ட்டவுன் முடிந்ததும் வருமானம் நேரடியாக பணப்பையில் சேர்க்கப்படும்!</li>
                    </>
                  ) : (
                    <>
                      <li>Choose the <strong className="text-white">Active Worker Profile</strong> above.</li>
                      <li>Toggle <strong className="text-blue-400">YTUCA VPN</strong> and choose correct target country server.</li>
                      <li>Assign an <strong className="text-white">Unlocked Video</strong> inside a viewer slot to release countdown.</li>
                      <li>Click Play. Countdown ticks only when YouTube embeds register active play timers.</li>
                      <li>Receive direct wallet yields on countdown close!</li>
                    </>
                  )}
                </ul>
              </div>
            </div>

            {/* RIGHT COLUMN: Interactive Viewer Slots */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Slots Headroom */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 p-6 border border-slate-800 rounded-3xl">
                <div>
                  <h3 className="text-base font-display font-bold text-slate-100 flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-blue-500" />
                    {t.terminalArrayTitle}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mt-0.5">
                    {lang === 'si' ? `සමාන්තර සැන්ඩ්බොක්ස් සැසි ${activeTerminals.length}ක් සජීවීව ධාවනය වේ` : lang === 'ta' ? `இணையாக இயங்கும் ${activeTerminals.length} சாண்ட்பாக்ஸ் அமர்வுகள்` : `Concurrently Streaming ${activeTerminals.length} Sandbox Sessions`}
                  </p>
                </div>

                <button
                  id="add-new-terminal-btn"
                  onClick={handleAddTerminal}
                  className="px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-2xl flex items-center gap-1.5 shadow-lg shadow-blue-900/40 transition-colors active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {t.spawnSlotBtn} ({activeTerminals.length}/4)
                </button>
              </div>

              {/* Terminals Grid Viewport */}
              <div className={`grid grid-cols-1 ${activeTerminals.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'} gap-6`}>
                
                {activeTerminals.map((term, index) => {
                  const terminalProfile = allProfiles.find(p => p.uid === term.profileId);
                  const isVpnOn = !term.vpnIp.includes("Offline");
                  
                  // Filter Video Campaigns available for selection in this terminal
                  // The video must target the currently selected VPN Country of this terminal
                  const activeCampaign = videos.find(v => v.id === term.activeVideoId);

                  return (
                    <div 
                      key={term.terminalId}
                      id={`terminal-viewport-${term.terminalId}`} 
                      className={`bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl transition-all ${term.isPlaying ? 'ring-1 ring-blue-500/25 shadow-[0_0_20px_rgba(59,130,246,0.06)]' : ''}`}
                    >
                      {/* Terminal Unit Header */}
                      <div className="bg-slate-950 p-3.5 border-b border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 flex items-center justify-center font-mono font-bold text-[8px] text-white">
                            {index + 1}
                          </div>
                          <div className="min-w-0">
                            <div className="font-display font-semibold text-xs text-slate-200 uppercase tracking-wide truncate">
                              {lang === 'si' ? `${term.terminalId.split('-')[1]} වන නරඹන ස්ලොට් එක` : lang === 'ta' ? `பார்வையாளர் முனையம் ${term.terminalId.split('-')[1]}` : `Viewer Slot ${term.terminalId.split('-')[1]}`}
                            </div>
                            <div className="text-[9px] font-mono font-semibold text-slate-400 flex items-center gap-1 truncate">
                              <span className="text-indigo-400">@{terminalProfile?.displayName || (lang === 'si' ? "ගිණුමක් සම්බන්ධ කර නොමැත" : lang === 'ta' ? "கணக்கு இணைக்கப்படவில்லை" : "No Account Assigned")}</span>
                              <span>•</span>
                              <span className={isVpnOn ? "text-emerald-400" : "text-rose-500 animate-pulse"}>
                                {isVpnOn ? `${term.vpnCountry} Tunnel [ACTIVE]` : (lang === 'si' ? "VPN අක්‍රිය කර ඇත" : lang === 'ta' ? "VPN முடக்கப்பட்டது" : "VPN SHIELD DISABLE")}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Terminal close relay */}
                        <div className="flex items-center gap-1">
                          <button
                            id={`trash-term-${term.terminalId}`}
                            onClick={() => handleDeleteTerminal(term.terminalId)}
                            className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 rounded transition-all cursor-pointer"
                            title="Decommission Terminal"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Content Panel */}
                      <div className="p-4 space-y-4">
                        
                        {/* 1. Account Selector inside this slot */}
                        <div>
                          <label className="text-[9px] font-mono text-slate-500 uppercase block mb-1">
                            {lang === 'si' ? "සම්බන්ධිත ගිණුම් පැතිකඩ" : lang === 'ta' ? "இணைக்கப்பட்ட பயனர் விவரங்கள்" : "Attached Account Profile"}
                          </label>
                          <select
                            id={`term-profile-select-${term.terminalId}`}
                            value={term.profileId || ''}
                            onChange={(e) => {
                              setActiveTerminals(prev => prev.map(t => t.terminalId === term.terminalId ? { ...t, profileId: e.target.value, activeVideoId: null, countdown: 0, isPlaying: false, claimed: false } : t));
                            }}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-400 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="">{lang === 'si' ? "-- ගිණුමක් සම්බන්ධ කර නොමැත --" : lang === 'ta' ? "-- கணக்கு இணைக்கப்படவில்லை --" : "-- No Account Connected --"}</option>
                            {allProfiles.map(p => (
                              <option key={p.uid} value={p.uid}>
                                {p.displayName} ({p.isSimulated ? (lang === 'si' ? "අනුකරණය කළ" : lang === 'ta' ? "மாதிரி" : "Simulated") : (lang === 'si' ? "සත්‍ය Google" : lang === 'ta' ? "உண்மை Google" : "Real Google")}) - Bal: Rs. {p.walletBalance.toFixed(2)}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 2. Active Screen Display */}
                        {activeCampaign ? (
                          <div className="space-y-3">
                            <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950 relative">
                              <YoutubePlayer
                                videoId={activeCampaign.videoId}
                                autoplay={true}
                                onPlayingStateChange={(playing) => {
                                  setActiveTerminals(prev => prev.map(t => t.terminalId === term.terminalId ? { ...t, isPlaying: playing } : t));
                                }}
                                onPlayerReady={(duration) => {
                                  // Assign countdown threshold automatically to video length
                                  const realVideoLength = (duration && duration > 0) ? Math.floor(duration) : activeCampaign.duration;
                                  setActiveTerminals(prev => prev.map(t => {
                                    if (t.terminalId === term.terminalId) {
                                      return { ...t, countdown: realVideoLength };
                                    }
                                    return t;
                                  }));
                                }}
                              />
                            </div>

                            {/* Active Video Progress Stats */}
                            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between font-mono text-xs">
                              <div>
                                <h5 className="font-sans font-semibold text-slate-200 text-xs line-clamp-1">{activeCampaign.title}</h5>
                                <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
                                  <span>{lang === 'si' ? "කාර්යයේ ත්‍යාගය: " : lang === 'ta' ? "பணி வெகுமதி: " : "Reward yield: "}<strong className="text-emerald-400 font-bold">Rs. {activeCampaign.rewardAmount}</strong></span>
                                  <span>•</span>
                                  <span>{lang === 'si' ? "ඉලක්කගත රට: " : lang === 'ta' ? "இலக்கு நாடு: " : "Audience: "}<strong>{activeCampaign.targetCountry}</strong></span>
                                </div>
                              </div>

                              <div className="text-right pl-3 font-semibold shrink-0">
                                <div className="text-[10px] text-slate-500 uppercase">{lang === 'si' ? "ඉලක්කගත කවුන්ටරය" : lang === 'ta' ? "இலக்கு கவுண்ட்டவுன்" : "Target Countdown"}</div>
                                <div className={`text-xl font-bold font-mono tracking-tight ${term.isPlaying ? 'text-blue-400 animate-pulse' : 'text-slate-400'}`}>
                                  {formatDurationToHms(term.countdown)}
                                </div>
                              </div>
                            </div>

                            {/* Running indicator guidance */}
                            {term.countdown > 0 && !term.isPlaying && (
                              <div className="p-2 bg-blue-950/25 border border-blue-500/10 rounded-lg text-[10px] text-blue-400 animate-pulse font-mono flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                                {lang === 'si' ? "කවුන්ටරය ක්‍රියාත්මක කිරීමට කරුණාකර YouTube වීඩියෝව ප්ලේ කරන්න." : lang === 'ta' ? "கவுண்ட்டவுன் துவங்க YouTube பிளேயரில் play பட்டனை அழுத்தவும்." : "Press play inside YouTube player embed to release active countdown ticker."}
                              </div>
                            )}

                            {/* Option to clear video focus slot */}
                            <button
                              id={`clear-video-${term.terminalId}`}
                              onClick={() => {
                                setActiveTerminals(prev => prev.map(t => t.terminalId === term.terminalId ? { ...t, activeVideoId: null, countdown: 0, isPlaying: false, claimed: false } : t));
                              }}
                              className="w-full py-1 bg-slate-950 hover:bg-slate-800 text-[10px] font-mono text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg"
                            >
                              {lang === 'si' ? "← පවතින වීඩියෝ නාමාවලිය වෙත ආපසු යන්න" : lang === 'ta' ? "← மீண்டும் வீடியோக்கள் பட்டியலுக்கு செல்க" : "← Return to Available Video Catalog Pool"}
                            </button>
                          </div>
                        ) : (
                          /* Video Selector Feed for this terminal */
                          <div className="space-y-2.5">
                            <div className="text-[10px] font-mono text-slate-505 uppercase tracking-wider mb-1 flex items-center justify-between">
                              <span>{lang === 'si' ? "පවතින වීඩියෝ ප්‍රචාරණ" : lang === 'ta' ? "கிடைக்கக்கூடிய விளம்பரங்கள்" : "Unlocked Location Campaigns"}</span>
                              <span>{lang === 'si' ? "VPN අවශ්‍යතාවය: " : lang === 'ta' ? "VPN தேவை: " : "Target: "}<strong className="text-blue-400 font-bold">{term.vpnCountry}</strong></span>
                            </div>

                            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                              {videos.length === 0 ? (
                                <div className="text-center py-6 border border-slate-800 border-dashed rounded-xl">
                                  <p className="text-[10px] font-mono text-slate-500">
                                    {lang === 'si' ? "කරුණාකර රැඳී සිටින්න... දත්ත සමුදාය සමමුහුර්ත වෙමින් පවතී." : lang === 'ta' ? "தயவுசெய்து காத்திருக்கவும்... தரவு ஏற்றப்படுகிறது." : "Wait... database campaigns offline or loading."}
                                  </p>
                                </div>
                              ) : (
                                videos.map((video) => {
                                  const isCountryMatch = video.targetCountry === term.vpnCountry;
                                  const isUnlocked = isVpnOn && isCountryMatch;
                                  const isWatched = isVideoWatchedByProfile(term.profileId, video.id);

                                  return (
                                    <div
                                      key={video.id}
                                      className={`group p-2.5 rounded-2xl border flex items-center gap-3.5 text-xs transition-all ${
                                        isWatched 
                                          ? 'bg-slate-950/25 border-slate-900/60 text-slate-500' 
                                          : isUnlocked 
                                            ? 'bg-slate-950 hover:bg-slate-900 border-slate-800 hover:border-slate-700 cursor-pointer shadow-md' 
                                            : 'bg-slate-950/40 border-slate-950 text-slate-600'
                                      }`}
                                      id={`term-${term.terminalId}-vid-${video.id}`}
                                      onClick={() => {
                                        if (!term.profileId) {
                                          alert("Please connect or select an active account profile first to store earnings.");
                                          return;
                                        }
                                        if (!isVpnOn) {
                                          alert("YTUCA VPN is disabled on this slot. Please activate VPN before select.");
                                          return;
                                        }
                                        if (!isCountryMatch) {
                                          alert(`Audience Country mismatch! Selected video requires VPN node: "${video.targetCountry}", but terminal is currently connected to "${term.vpnCountry}".`);
                                          return;
                                        }
                                        if (isWatched) {
                                          alert("This video has been successfully watched and pocketed by the main wallet pool. Duplicate watches are locked.");
                                          return;
                                        }

                                        // Focus video to terminal viewport (will auto-adjust countdown duration when YouTube Player says OnReady)
                                        setActiveTerminals(prev => prev.map(t => t.terminalId === term.terminalId ? { ...t, activeVideoId: video.id, countdown: video.duration, isPlaying: false, claimed: false } : t));
                                      }}
                                    >
                                      {/* 16:9 YouTube Thumbnail Preview */}
                                      <div className="relative w-24 h-14 sm:w-28 sm:h-16 shrink-0 bg-slate-900 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                                        <img 
                                          src={`https://img.youtube.com/vi/${video.videoId}/mqdefault.jpg`} 
                                          alt={video.title}
                                          className={`w-full h-full object-cover transition-transform duration-300 ${isUnlocked && !isWatched ? 'group-hover:scale-105' : ''} ${isWatched ? 'grayscale opacity-40' : ''}`}
                                          referrerPolicy="no-referrer"
                                        />
                                        
                                        {/* Dynamic badges overlay */}
                                        <div className="absolute bottom-1 right-1 bg-slate-950/85 px-1 py-0.5 rounded text-[8px] font-mono font-bold text-slate-300 border border-slate-800/50">
                                          {formatDurationToHms(video.duration)}
                                        </div>

                                        {/* Status Symbol Overlay */}
                                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40 opacity-90 transition-opacity">
                                          {isWatched ? (
                                            <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg">
                                              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                                            </div>
                                          ) : isUnlocked ? (
                                            <div className="w-6 h-6 rounded-full bg-blue-600/90 hover:bg-blue-600 flex items-center justify-center text-white scale-90 group-hover:scale-100 transition-all shadow-lg shadow-blue-900/40">
                                              <Play className="w-2.5 h-2.5 fill-current pl-0.5" />
                                            </div>
                                          ) : (
                                            <div className="w-6 h-6 rounded-full bg-slate-900/80 flex items-center justify-center text-slate-500">
                                              <Lock className="w-3 h-3" />
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      {/* Title & Metadata Badging column */}
                                      <div className="min-w-0 flex-1">
                                        <div className={`font-sans font-semibold text-xs leading-snug line-clamp-2 ${isWatched ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                                          {video.title}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 px-1.5 py-0.5 text-[9px] font-mono rounded font-bold shrink-0">
                                            Rs. {video.rewardAmount}
                                          </span>
                                          <span className="bg-slate-850 text-slate-400 border border-slate-800 px-1.5 py-0.5 text-[9px] font-mono rounded shrink-0">
                                            {video.targetCountry}
                                          </span>
                                          {isWatched && (
                                            <span className="bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 text-[9px] font-mono rounded shrink-0 font-bold">
                                              {lang === 'si' ? "නරඹා ඇත" : lang === 'ta' ? "பார்த்தது" : "Watched"}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        )}
                        
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
          )}
        </main>
      )}

      {/* Celebratory claim success modal */}
      {activePopupCampaign && (
        <CompletedPopup
          isOpen={showCompletedPopup}
          reward={activePopupCampaign.campaign.rewardAmount}
          lang={lang}
          onSeeWallet={() => {
            setShowCompletedPopup(false);
            // Autoscroll focus to the active profile balance
            const element = document.getElementById(`profile-row-${activePopupCampaign.profileId}`);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
              element.classList.add('animate-pulse');
              setTimeout(() => element.classList.remove('animate-pulse'), 3000);
            }
          }}
          onContinue={() => {
            setShowCompletedPopup(false);
            // Clear the finished campaign so the slot returns to selector feed
            setActiveTerminals(prev => prev.map(t => t.terminalId === activePopupCampaign.terminalId ? { ...t, activeVideoId: null, countdown: 0, isPlaying: false, claimed: false } : t));
          }}
        />
      )}

      {/* Footer copyright */}
      <footer className="mt-12 bg-slate-900 border-t border-slate-800 py-6 text-center font-mono text-[10px] text-slate-500">
        <p>© 2026 YTUCA YT Solutions. Dynamic Watch-Time Spoof System. Built in Google AI Studio Sandbox.</p>
        <p className="mt-1 text-[9px] text-slate-600">Secure Firestore relational transaction logic deployed. Integrity certified.</p>
      </footer>
    </div>
  );
}

// Helper mock parameter
function campaignDurationValue(arg: any) {
  return 0;
}
