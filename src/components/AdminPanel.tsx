/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, FormEvent } from 'react';
import { VideoCampaign, AdminProfile, VPN_COUNTRIES, UserProfile, formatDurationToHms } from '../types';
import { Shield, Plus, Film, Trash, ToggleLeft, ToggleRight, Link2, Users, Check, X, Clock } from 'lucide-react';
import { TRANSLATIONS, Language } from '../translations';

interface AdminPanelProps {
  videos: VideoCampaign[];
  admins: AdminProfile[];
  users: UserProfile[];
  onAddVideo: (campaign: Omit<VideoCampaign, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteVideo: (videoId: string) => Promise<void>;
  onToggleVideoActive: (videoId: string, active: boolean) => Promise<void>;
  onAddAdmin: (uid: string, email: string) => Promise<void>;
  onUpdateUserApproval: (userId: string, approved: boolean, status: 'pending' | 'approved' | 'rejected' | 'none') => Promise<void>;
  currentAdminUid: string;
  lang?: Language;
}

export default function AdminPanel({
  videos,
  admins,
  users = [],
  onAddVideo,
  onDeleteVideo,
  onToggleVideoActive,
  onAddAdmin,
  onUpdateUserApproval,
  currentAdminUid,
  lang = 'en'
}: AdminPanelProps) {
  // Video Form State
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [rewardAmount, setRewardAmount] = useState<number>(10);
  const [watchDuration, setWatchDuration] = useState<number>(60);
  const [durationHours, setDurationHours] = useState<number>(0);
  const [durationMinutes, setDurationMinutes] = useState<number>(1);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [targetCountry, setTargetCountry] = useState(VPN_COUNTRIES[0].name);
  const [isSubmittingVideo, setIsSubmittingVideo] = useState(false);

  // Admin Form State
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [isSubmittingAdmin, setIsSubmittingAdmin] = useState(false);

  const [activeTab, setActiveTab] = useState<'campaigns' | 'admins' | 'requests'>('campaigns');
  const [approvalFilter, setApprovalFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [isUpdatingUser, setIsUpdatingUser] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  // Parse YT ID from URL or input
  const parseYouTubeId = (urlOrId: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = urlOrId.match(regExp);
    return (match && match[2].length === 11) ? match[2] : urlOrId.trim();
  };

  const handleAddVideoSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim() || !videoUrl.trim() || rewardAmount <= 0 || watchDuration <= 0) {
      alert("Please fill in all campaign fields correctly.");
      return;
    }

    const videoId = parseYouTubeId(videoUrl);
    if (!videoId || videoId.length !== 11) {
      alert("Invalid YouTube Link. Please input a complete link or 11-char video ID code.");
      return;
    }

    setIsSubmittingVideo(true);
    try {
      await onAddVideo({
        title: videoTitle,
        videoId: videoId,
        rewardAmount: Number(rewardAmount),
        targetCountry: targetCountry,
        duration: Number(watchDuration),
        active: true,
        addedBy: currentAdminUid
      });
      setVideoTitle('');
      setVideoUrl('');
      setRewardAmount(10);
      setWatchDuration(60);
      setDurationHours(0);
      setDurationMinutes(1);
      setDurationSeconds(0);
      alert("YouTube campaign added successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to create campaign. Verify admin database rules permission.");
    } finally {
      setIsSubmittingVideo(false);
    }
  };

  const handleAddAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) {
      alert("Provide valid Firebase UID and User Email.");
      return;
    }

    setIsSubmittingAdmin(true);
    try {
      await onAddAdmin(newAdminUid.trim(), newAdminEmail.trim());
      setNewAdminUid('');
      setNewAdminEmail('');
      alert("New administrator added successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to add Administrator.");
    } finally {
      setIsSubmittingAdmin(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl transition-all">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
        <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center">
          <Shield className="w-5 h-5 text-blue-500" />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-tight">{t.adminConsoleTitle}</h2>
          <p className="text-xs text-slate-400 font-mono">{t.adminConsoleSubtitle}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 mb-6 gap-2">
        <button
          id="admin-tab-campaigns"
          onClick={() => setActiveTab('campaigns')}
          className={`py-2 px-4 text-xs font-mono font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'campaigns'
              ? 'border-blue-500 text-blue-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          {t.campaignsTab}
        </button>
        <button
          id="admin-tab-admins"
          onClick={() => setActiveTab('admins')}
          className={`py-2 px-4 text-xs font-mono font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'admins'
              ? 'border-blue-500 text-blue-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          {t.operatorsTab} ({admins.length})
        </button>
        <button
          id="admin-tab-requests"
          onClick={() => setActiveTab('requests')}
          className={`py-2 px-4 text-xs font-mono font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'requests'
              ? 'border-blue-500 text-blue-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          {lang === 'si' ? "පරිශීලක අනුමැතීන්" : lang === 'ta' ? "பயனர் அனுமதிகள்" : "User Approvals"} ({users.filter(u => u.email !== 'samwicks5740@gmail.com').length})
        </button>
      </div>

      {activeTab === 'campaigns' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form */}
          <div className="lg:col-span-12 xl:col-span-5 bg-slate-950 p-6 rounded-2xl border border-slate-800/80">
            <h3 className="text-xs font-mono text-blue-400 uppercase tracking-widest font-bold mb-4 flex items-center gap-2">
              <Plus className="w-3.5 h-3.5" /> {t.addCampaignHeader}
            </h3>

            <form onSubmit={handleAddVideoSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">{t.inputTitle}</label>
                <input
                  id="admin-vid-title"
                  type="text"
                  required
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="e.g., Organic Sinhala Tech Vlog Review"
                  className="w-full bg-slate-900 border border-slate-855 rounded-2xl p-3 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">{t.inputVideoUrl}</label>
                <div className="relative">
                  <input
                    id="admin-vid-url"
                    type="text"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full bg-slate-900 border border-slate-855 rounded-2xl p-3 pl-9 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                  />
                  <Link2 className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">{t.inputReward}</label>
                  <input
                    id="admin-vid-reward"
                    type="number"
                    min="1"
                    required
                    value={rewardAmount}
                    onChange={(e) => setRewardAmount(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-855 rounded-2xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">
                    {lang === 'si' ? "ඉලක්කගත කාලය (පැය:මිනිත්තු:තත්පර)" : lang === 'ta' ? "இலக்கு காலம் (ம:நி:வி)" : "Target Duration (HH:MM:SS)"}
                  </label>
                  <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-855 rounded-2xl p-2.5">
                    <input
                      id="admin-duration-hours"
                      type="number"
                      min="0"
                      max="23"
                      placeholder="HH"
                      value={durationHours.toString().padStart(2, '0')}
                      onChange={(e) => {
                        const h = Math.max(0, Math.min(23, Number(e.target.value) || 0));
                        setDurationHours(h);
                        setWatchDuration(h * 3600 + durationMinutes * 60 + durationSeconds);
                      }}
                      className="w-full bg-transparent text-center text-xs text-slate-200 font-mono font-bold focus:outline-none"
                    />
                    <span className="text-slate-500 font-bold">:</span>
                    <input
                      id="admin-duration-minutes"
                      type="number"
                      min="0"
                      max="59"
                      placeholder="MM"
                      value={durationMinutes.toString().padStart(2, '0')}
                      onChange={(e) => {
                        const m = Math.max(0, Math.min(59, Number(e.target.value) || 0));
                        setDurationMinutes(m);
                        setWatchDuration(durationHours * 3600 + m * 60 + durationSeconds);
                      }}
                      className="w-full bg-transparent text-center text-xs text-slate-200 font-mono font-bold focus:outline-none"
                    />
                    <span className="text-slate-500 font-bold">:</span>
                    <input
                      id="admin-duration-seconds"
                      type="number"
                      min="0"
                      max="59"
                      placeholder="SS"
                      value={durationSeconds.toString().padStart(2, '0')}
                      onChange={(e) => {
                        const s = Math.max(0, Math.min(59, Number(e.target.value) || 0));
                        setDurationSeconds(s);
                        setWatchDuration(durationHours * 3600 + durationMinutes * 60 + s);
                      }}
                      className="w-full bg-transparent text-center text-xs text-slate-200 font-mono font-bold focus:outline-none"
                    />
                    <span className="text-[10px] text-slate-500 font-mono shrink-0 px-1.5 py-0.5 bg-slate-950 rounded">
                      {durationHours * 3600 + durationMinutes * 60 + durationSeconds}s
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">{t.inputCountry}</label>
                <select
                  id="admin-vid-country"
                  value={targetCountry}
                  onChange={(e) => setTargetCountry(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-855 rounded-2xl p-3 text-xs text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-0"
                >
                  {VPN_COUNTRIES.map((country) => (
                    <option key={country.name} value={country.name}>
                      {country.flag} {country.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                id="admin-add-campaign-btn"
                type="submit"
                disabled={isSubmittingVideo}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-900/40 transition-colors disabled:opacity-50"
              >
                <Film className="w-4 h-4" />
                {isSubmittingVideo ? (lang === 'si' ? "ප්‍රචාරණය ප්‍රකාශ කරමින්..." : lang === 'ta' ? "பிரச்சாரம் வெளியிடப்படுகிறது..." : "Creating Campaign...") : t.publishCampaignBtn}
              </button>
            </form>
          </div>

          {/* Right List */}
          <div className="lg:col-span-12 xl:col-span-7 bg-slate-950 p-6 rounded-2xl border border-slate-800/80">
            <h3 className="text-xs font-mono text-blue-400 uppercase tracking-widest font-bold mb-4">
              {t.activeCampaignsHeader} ({videos.length})
            </h3>

            {videos.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl">
                <Film className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-mono text-slate-500">{t.noCampaignsFound}</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {videos.map((campaign) => {
                  const countryDetails = VPN_COUNTRIES.find(c => c.name === campaign.targetCountry);
                  return (
                    <div
                      key={campaign.id}
                      id={`campaign-card-${campaign.id}`}
                      className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-2xl flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        {/* Compact 16:9 YouTube Thumbnail Preview */}
                        <div className="relative w-16 h-10 shrink-0 bg-slate-950 rounded-lg overflow-hidden border border-slate-850 flex items-center justify-center shadow-inner">
                          <img 
                            src={`https://img.youtube.com/vi/${campaign.videoId}/mqdefault.jpg`} 
                            alt={campaign.title}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1 text-[10px]">
                            <span className="text-xs shrink-0">{countryDetails?.flag || '🚩'}</span>
                            <span className="bg-slate-850 text-slate-300 px-1.5 py-0.5 text-[8px] font-mono rounded shrink-0">
                              {campaign.targetCountry}
                            </span>
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 px-1.5 py-0.5 text-[8px] font-mono rounded font-bold shrink-0">
                              Rs. {campaign.rewardAmount}
                            </span>
                          </div>
                          <h4 className="text-[11px] font-semibold text-slate-100 truncate leading-snug">{campaign.title}</h4>
                          <div className="flex items-center gap-2 text-[8px] text-slate-500 font-mono mt-0.5">
                            <span>ID: {campaign.videoId}</span>
                            <span>•</span>
                            <span>Timer: {formatDurationToHms(campaign.duration)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          id={`toggle-campaign-${campaign.id}`}
                          onClick={() => onToggleVideoActive(campaign.id, !campaign.active)}
                          className="p-1 rounded-xl text-slate-400 hover:text-white transition-colors"
                          title={campaign.active ? "Pause campaign" : "Resume campaign"}
                        >
                          {campaign.active ? (
                            <ToggleRight className="w-6 h-6 text-blue-500" />
                          ) : (
                            <ToggleLeft className="w-6 h-6 text-slate-600" />
                          )}
                        </button>
                        <button
                          id={`delete-campaign-${campaign.id}`}
                          onClick={() => {
                            if (confirm(`${lang === 'si' ? "මෙම වීඩියෝව මකා දැමීමට අවශ්‍යද?" : lang === 'ta' ? "இந்த பிரச்சாரத்தை நீக்க வேண்டுமா?" : "Delete campaign?"} "${campaign.title}"?`)) {
                              onDeleteVideo(campaign.id);
                            }
                          }}
                          className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 transition-all"
                          title="Delete Campaign"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'admins' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Add Operator Form */}
          <div className="md:col-span-5 bg-slate-950 p-6 rounded-2xl border border-slate-800/80">
            <h3 className="text-xs font-mono text-blue-400 uppercase tracking-widest font-bold mb-4 flex items-center gap-2">
              <Plus className="w-3.5 h-3.5" /> {t.authorizeOperatorHeader}
            </h3>

            <p className="text-[11px] text-slate-400 font-mono mb-4 leading-relaxed font-normal">
              {t.authorizeDesc}
            </p>

            <form onSubmit={handleAddAdminSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">{t.inputUid}</label>
                <input
                  id="admin-new-uid"
                  type="text"
                  required
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  placeholder="Paste user's Firebase UID"
                  className="w-full bg-slate-900 border border-slate-855 rounded-2xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 uppercase block mb-1">{t.inputEmail}</label>
                <input
                  id="admin-new-email"
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="e.g., operator@gmail.com"
                  className="w-full bg-slate-900 border border-slate-855 rounded-2xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                id="admin-add-operator-btn"
                type="submit"
                disabled={isSubmittingAdmin}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs uppercase tracking-wider rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-900/40 transition-colors disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {isSubmittingAdmin ? "Authorizing Operator..." : t.authorizeBtn}
              </button>
            </form>
          </div>

          {/* Operator Grid List */}
          <div className="md:col-span-7 bg-slate-950 p-6 rounded-2xl border border-slate-800/80">
            <h3 className="text-xs font-mono text-blue-400 uppercase tracking-widest font-bold mb-3">
              {t.systemAdminsHeader} ({admins.length})
            </h3>

            <div className="space-y-2.5">
              {admins.map((adm) => (
                <div
                  key={adm.uid}
                  id={`operator-card-${adm.uid}`}
                  className="p-3.5 bg-slate-900/40 border border-slate-800/80 rounded-2xl flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-100 font-display font-bold text-xs">{adm.email}</span>
                      {adm.email === 'samwicks5740@gmail.com' && (
                        <span className="px-1.5 py-0.5 bg-blue-500/10 text-blue-400 text-[8px] font-mono font-bold rounded">
                          {t.bootstrapperTag}
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[9px] text-slate-500 mt-1">UID: {adm.uid}</div>
                  </div>
                  {/* Immutable first admin protection */}
                  {adm.email !== 'samwicks5740@gmail.com' && (
                    <span className="text-[10px] text-slate-500 font-mono italic">Sub-Operator</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-950 p-5 rounded-2xl border border-slate-850">
            <div>
              <h3 className="text-sm font-display font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-400" />
                {lang === 'si' ? "ලියාපදිංචි වීඩියෝ බලන්නන්ගේ අනුමැතීන්" : lang === 'ta' ? "பயனர் பதிவு மற்றும் அனுமதிகள்" : "User Join & Access Registries"}
              </h3>
              <p className="text-[11px] text-slate-400 font-mono mt-1">
                {lang === 'si' ? "නවතම පරිශීලකයින්ගේ ප්‍රවේශ ඉල්ලීම් මෙහෙයුම් කටයුතු සඳහා මෙතනින් කළමනාකරණය කරන්න." : lang === 'ta' ? "பயனர் முனையங்களுக்கான கோரிக்கைகளை இங்கிருந்து நிர்வகிக்கவும்" : "Grant or revoke permission matrix to real watching profiles synchronized inside the network."}
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex bg-slate-900 p-0.5 rounded-xl border border-slate-800 self-stretch sm:self-auto justify-between gap-0.5 text-[10px] font-mono font-bold">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((filter) => {
                const count = users.filter(u => {
                  if (u.email === 'samwicks5740@gmail.com') return false;
                  if (filter === 'all') return true;
                  if (filter === 'pending') return u.joinRequestStatus === 'pending';
                  if (filter === 'approved') return u.approved === true;
                  if (filter === 'rejected') return u.joinRequestStatus === 'rejected';
                  return true;
                }).length;
                return (
                  <button
                    key={filter}
                    id={`approval-filter-${filter}`}
                    onClick={() => setApprovalFilter(filter)}
                    className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer uppercase ${
                      approvalFilter === filter
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {filter} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Users Grid */}
          {users.filter(u => {
            if (u.email === 'samwicks5740@gmail.com') return false;
            if (approvalFilter === 'all') return true;
            if (approvalFilter === 'pending') return u.joinRequestStatus === 'pending';
            if (approvalFilter === 'approved') return u.approved === true;
            if (approvalFilter === 'rejected') return u.joinRequestStatus === 'rejected';
            return true;
          }).length === 0 ? (
            <div className="text-center py-12 bg-slate-950 rounded-2xl border border-slate-850 border-dashed">
              <Users className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-xs font-mono text-slate-500">
                {lang === 'si' ? "මෙම පෙරහනට අදාළ පරිශීලකයින් කිසිවෙකු හමු නොවුණි." : lang === 'ta' ? "இந்த பிரிவில் பயனர்கள் யாரும் இல்லை." : "No matching real-operator profiles found under this status filter."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {users
                .filter(u => u.email !== 'samwicks5740@gmail.com')
                .filter(u => {
                  if (approvalFilter === 'all') return true;
                  if (approvalFilter === 'pending') return u.joinRequestStatus === 'pending';
                  if (approvalFilter === 'approved') return u.approved === true;
                  if (approvalFilter === 'rejected') return u.joinRequestStatus === 'rejected';
                  return true;
                })
                .map((user) => {
                  const statusColors = {
                    pending: 'bg-amber-500/10 text-amber-400 border-amber-500/15',
                    approved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15',
                    rejected: 'bg-rose-500/10 text-rose-400 border-rose-500/15',
                    none: 'bg-slate-800 text-slate-400 border-slate-700/50'
                  };

                  const currentStatus = user.joinRequestStatus || (user.approved ? 'approved' : 'none');

                  return (
                    <div
                      key={user.uid}
                      id={`user-card-${user.uid}`}
                      className="bg-slate-950 p-5 rounded-2xl border border-slate-850 flex flex-col justify-between gap-4 hover:border-slate-800 transition-all"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <span className="font-semibold text-slate-200 text-sm truncate max-w-[200px]" title={user.displayName || 'External Operator'}>
                              {user.displayName || 'External Operator'}
                            </span>
                            <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono uppercase border shrink-0 font-bold ${statusColors[currentStatus] || statusColors.none}`}>
                              {currentStatus}
                            </span>
                          </div>
                          <span className="text-xs text-slate-400 block truncate font-mono">{user.email}</span>
                          <span className="text-[10px] text-slate-500 block font-mono mt-1">UID: {user.uid}</span>
                          <span className="text-[10px] text-slate-500 block font-mono">Registered: {user.createdAt ? new Date(user.createdAt.seconds ? user.createdAt.seconds * 1000 : user.createdAt).toLocaleDateString() : 'N/A'}</span>
                        </div>

                        {/* Balance Shield */}
                        <div className="shrink-0 text-right">
                          <div className="text-[9px] font-mono text-slate-500 uppercase">Wallet Bal</div>
                          <div className="font-mono text-emerald-400 font-black text-sm">Rs. {(user.walletBalance || 0).toFixed(2)}</div>
                        </div>
                      </div>

                      {/* Action Triggers */}
                      <div className="flex items-center gap-2 border-t border-slate-900 pt-3">
                        {currentStatus !== 'approved' && (
                          <button
                            id={`approve-user-btn-${user.uid}`}
                            disabled={isUpdatingUser === user.uid}
                            onClick={async () => {
                              setIsUpdatingUser(user.uid);
                              try {
                                await onUpdateUserApproval(user.uid, true, 'approved');
                              } finally {
                                setIsUpdatingUser(null);
                              }
                            }}
                            className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-mono text-[10px] font-bold uppercase rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {lang === 'si' ? "අනුමත කරන්න" : lang === 'ta' ? "அங்கீகரிக்கவும்" : "Approve"}
                          </button>
                        )}

                        {currentStatus !== 'rejected' && (
                          <button
                            id={`reject-user-btn-${user.uid}`}
                            disabled={isUpdatingUser === user.uid}
                            onClick={async () => {
                              setIsUpdatingUser(user.uid);
                              try {
                                await onUpdateUserApproval(user.uid, false, 'rejected');
                              } finally {
                                setIsUpdatingUser(null);
                              }
                            }}
                            className="flex-1 py-1.5 px-3 bg-rose-600/10 hover:bg-rose-500 hover:text-white border border-rose-500/15 text-rose-400 disabled:opacity-50 font-mono text-[10px] font-bold uppercase rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all"
                          >
                            <X className="w-3.5 h-3.5" />
                            {lang === 'si' ? "ප්‍රතික්ෂේප කරන්න" : lang === 'ta' ? "நிராகரிக்கவும்" : "Reject"}
                          </button>
                        )}

                        {currentStatus !== 'none' && (
                          <button
                            id={`reset-user-btn-${user.uid}`}
                            disabled={isUpdatingUser === user.uid}
                            title="Reset request state back to None"
                            onClick={async () => {
                              setIsUpdatingUser(user.uid);
                              try {
                                await onUpdateUserApproval(user.uid, false, 'none');
                              } finally {
                                setIsUpdatingUser(null);
                              }
                            }}
                            className="p-1 px-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-50 rounded-xl flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
