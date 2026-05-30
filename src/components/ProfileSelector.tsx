/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from 'react';
import { UserProfile } from '../types';
import { User, LogIn, LogOut, Plus, RefreshCw, KeyRound } from 'lucide-react';
import { signInWithGoogle, signOutUser } from '../dbService';
import { TRANSLATIONS, Language } from '../translations';

interface ProfileSelectorProps {
  primaryUser: UserProfile | null;
  selectedProfileId: string | null;
  allProfiles: UserProfile[];
  onSelectProfile: (profileId: string) => void;
  onAddSimulatedProfile: (name: string, email: string) => void;
  onSyncProfileBalance: (profileId: string) => void;
  lang?: Language;
}

export default function ProfileSelector({
  primaryUser,
  selectedProfileId,
  allProfiles,
  onSelectProfile,
  onAddSimulatedProfile,
  onSyncProfileBalance,
  lang = 'en'
}: ProfileSelectorProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);

  const t = TRANSLATIONS[lang];

  const handleGoogleLogin = async () => {
    setIsLoadingAuth(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Auth Signin Call Fail: ", err);
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.error("Auth Signout Call Fail: ", err);
    }
  };

  const handleSubmitSimulated = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    onAddSimulatedProfile(newName, newEmail);
    setNewName('');
    setNewEmail('');
    setShowAddForm(false);
  };

  const generateRandomSimulated = () => {
    const sriLankanFirstNames = ["Nuwan", "Chathura", "Kaveen", "Dilhara", "Nimal", "Suresh", "Thisara", "Roshan", "Ruwan", "Gayani"];
    const sriLankanLastNames = ["Silva", "Perera", "Fernando", "Siriwardena", "Jayawardene", "Bandara", "Kumara", "Alwis", "Wickremasinghe"];
    const suffix = Math.floor(Math.random() * 99) + 11;
    
    const randomFirst = sriLankanFirstNames[Math.floor(Math.random() * sriLankanFirstNames.length)];
    const randomLast = sriLankanLastNames[Math.floor(Math.random() * sriLankanLastNames.length)];
    
    const name = `${randomFirst} ${randomLast}`;
    const email = `${randomFirst.toLowerCase()}.${randomLast.toLowerCase()}${suffix}@gmail.com`;
    
    onAddSimulatedProfile(name, email);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl transition-all">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-display font-bold tracking-tight text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-amber-500" />
            {t.sessionHubTitle}
          </h2>
          <p className="text-xs text-slate-400 font-mono">{t.sessionHubDesc}</p>
        </div>

        {/* Real Google Auth Actions */}
        {primaryUser ? (
          <button
            id="google-logout-btn"
            onClick={handleGoogleLogout}
            className="px-3 py-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-2xl text-xs font-mono font-medium hover:bg-rose-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.logoutGoogle}
          </button>
        ) : (
          <button
            id="google-login-btn"
            disabled={isLoadingAuth}
            onClick={handleGoogleLogin}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-xs font-mono font-medium transition-all flex items-center gap-1.5 shadow-lg shadow-blue-900/40 cursor-pointer disabled:opacity-50"
          >
            <LogIn className="w-3.5 h-3.5" />
            {isLoadingAuth ? "Connecting..." : t.loginGoogle}
          </button>
        )}
      </div>

      {/* Primary Authenticated Profile Display */}
      {primaryUser ? (
        <div className="p-4 bg-slate-950/80 border border-blue-500/30 rounded-2xl mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {primaryUser.photoURL ? (
              <img src={primaryUser.photoURL} alt="User Profile" className="w-10 h-10 rounded-full border border-blue-400/40" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-10 h-10 bg-blue-600/20 text-blue-400 rounded-full flex items-center justify-center font-bold border border-blue-500/20">
                G
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-semibold text-slate-200 text-sm">{primaryUser.displayName}</span>
                <span className="px-1.5 py-0.5 bg-blue-500/10 text-blue-400 text-[9px] font-mono rounded uppercase tracking-wider font-semibold">Real Google DB</span>
              </div>
              <div className="text-xs text-slate-400 font-mono">{primaryUser.email}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-500 font-mono font-medium">{t.walletBalance}</div>
            <div className="font-mono text-emerald-400 font-bold text-sm">Rs. {primaryUser.walletBalance.toFixed(2)}</div>
          </div>
        </div>
      ) : (
        <div id="no-auth-alert" className="p-4 bg-slate-950/40 border border-slate-800 rounded-2xl mb-4 text-center">
          <p className="text-xs text-slate-400 font-mono">{t.noGoogleAuth}</p>
          <p className="text-[10px] text-slate-500 mt-1">{t.noGoogleAuthDesc}</p>
        </div>
      )}

      {/* Active Profile Session Switcher */}
      <div className="mb-4">
        <label className="text-xs font-mono text-slate-400 uppercase tracking-widest block mb-2 font-medium">
          {t.profileHistoryTitle} ({allProfiles.length})
        </label>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {allProfiles.map((profile) => {
            const isSelected = selectedProfileId === profile.uid;
            const isGoogleReal = !profile.isSimulated;
            return (
              <div
                key={profile.uid}
                id={`profile-row-${profile.uid}`}
                onClick={() => onSelectProfile(profile.uid)}
                className={`p-2.5 rounded-2xl border flex items-center justify-between transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-blue-600/10 border-blue-500/55 shadow-[0_0_8px_rgba(59,130,246,0.05)]' 
                    : 'bg-slate-950/45 border-slate-800/80 hover:border-slate-700/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-sm ${isSelected ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-800/80 text-slate-400'}`}>
                    {profile.photoURL ? (
                      <img src={profile.photoURL} alt="" className="w-full h-full rounded-full" referrerPolicy="no-referrer" />
                    ) : (
                      profile.displayName.substring(0, 1)
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-xs text-slate-200 truncate font-display">{profile.displayName}</span>
                      <span className={`px-1 py-0.2 text-[8px] font-mono rounded ${isGoogleReal ? 'bg-blue-500/10 text-blue-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        {isGoogleReal ? 'Real' : 'Sim'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono truncate">{profile.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-right shrink-0">
                  <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 rounded-full text-[9px] font-mono font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
                    {lang === 'si' ? "ප්‍රධාන පසුම්බියට" : lang === 'ta' ? "முக்கிய பணப்பை" : "Main Vault"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Simulated Worker Button & Form */}
      <div>
        {showAddForm ? (
          <form onSubmit={handleSubmitSimulated} className="space-y-3 p-4 bg-slate-950/60 border border-slate-800 rounded-2xl">
            <div>
              <label className="text-[10px] font-mono text-slate-500 block">Simulated Google Account Name</label>
              <input
                id="sim-name-input"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nuwan YT"
                className="w-full bg-slate-900 border border-slate-805 rounded-xl p-2 text-xs text-slate-200 font-mono mt-1 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-slate-500 block">Simulated Google Email</label>
              <input
                id="sim-email-input"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="nuwan.yt@gmail.com"
                className="w-full bg-slate-900 border border-slate-805 rounded-xl p-2 text-xs text-slate-200 font-mono mt-1 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-400 rounded-xl text-[10px] font-mono cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[10px] font-mono cursor-pointer"
              >
                Add Account
              </button>
            </div>
          </form>
        ) : (
          <div className="flex gap-2">
            <button
              id="show-add-sim-form-btn"
              onClick={() => setShowAddForm(true)}
              className="flex-1 py-2.5 bg-slate-950/50 hover:bg-slate-950/90 text-slate-300 border border-slate-800 rounded-2xl text-xs font-mono font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.customSimBtn}
            </button>
            <button
              id="gen-random-sim-btn"
              onClick={generateRandomSimulated}
              className="py-2.5 px-3 bg-amber-500/10 hover:bg-amber-500/25 text-amber-400 border border-amber-500/15 rounded-2xl text-xs font-mono font-medium transition-all cursor-pointer"
              title="Spawn Random Sri Lankan Operator Account"
            >
              {t.spawnRandomBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
