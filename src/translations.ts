export type Language = 'en' | 'si' | 'ta';

export interface TranslationSet {
  // Brand & Header
  brandName: string;
  brandSubtitle: string;
  availableCampaigns: string;
  operatorPanel: string;
  viewLobby: string;

  // Landing Page
  welcomeTitle: string;
  welcomeDesc: string;
  workspaceLocked: string;
  workspaceLockedDesc: string;
  authenticateBtn: string;
  statOrganic: string;
  statParallel: string;
  statSecure: string;

  // Sidebar / Left panel menus
  activeTaskTab: string;
  walletHistoryTab: string;
  leaderboardTab: string;
  vpnEngine: string;
  vpnConnected: string;
  vpnDisconnected: string;
  vpnIp: string;

  // Terminal Controls
  terminalArrayTitle: string;
  terminalArrayDesc: string;
  spawnSlotBtn: string;
  activeTerminal: string;
  rewardText: string;
  countdownText: string;
  claimRewardBtn: string;
  readyToClaim: string;
  selectCampaignPrompt: string;
  watchingState: string;
  pausedState: string;
  completedState: string;

  // Alerts & Warnings
  vpnWarningMessage: string;
  noCampaignsAvailable: string;
  maxSlotsAlert: string;

  // Session Hub / Profile Selectors
  sessionHubTitle: string;
  sessionHubDesc: string;
  logoutGoogle: string;
  loginGoogle: string;
  noGoogleAuth: string;
  noGoogleAuthDesc: string;
  profileHistoryTitle: string;
  spawnRandomBtn: string;
  customSimBtn: string;
  simulatedTag: string;
  walletBalance: string;

  // Admin Console Options
  adminConsoleTitle: string;
  adminConsoleSubtitle: string;
  campaignsTab: string;
  operatorsTab: string;
  addCampaignHeader: string;
  inputTitle: string;
  inputVideoUrl: string;
  inputReward: string;
  inputDuration: string;
  inputCountry: string;
  publishCampaignBtn: string;
  activeCampaignsHeader: string;
  noCampaignsFound: string;
  authorizeOperatorHeader: string;
  authorizeDesc: string;
  inputUid: string;
  inputEmail: string;
  authorizeBtn: string;
  systemAdminsHeader: string;
  bootstrapperTag: string;

  // Modal / Complete Popup
  earningCreditedTitle: string;
  earningCreditedDesc: string;
  seeWalletBtn: string;
  nextVideoBtn: string;

  // New approval flows
  approvalRequiredTitle: string;
  approvalRequiredDesc: string;
  submitJoinRequest: string;
  pendingApprovalTitle: string;
  pendingApprovalDesc: string;
  rejectedTitle: string;
  rejectedDesc: string;
  recheckStatusBtn: string;
}

export const TRANSLATIONS: Record<Language, TranslationSet> = {
  en: {
    brandName: "YT Solution",
    brandSubtitle: "Professional YouTube Watch-Time Gateway",
    availableCampaigns: "Available Campaigns",
    operatorPanel: "Admin Panel",
    viewLobby: "Lobby View",
    welcomeTitle: "YTUCA YT Solution",
    welcomeDesc: "Sri Lanka's premier professional YouTube monetized watch-time gateway. Scale your active viewer campaigns with concurrent virtual terminals, isolated VPN tunnels, and secure real-time approval.",
    workspaceLocked: "Operator Workspace Locked",
    workspaceLockedDesc: "Log in with your verified Google Account associated with the YTUCA Network to lock-in credentials and release dashboards.",
    authenticateBtn: "Authenticate Google Account",
    statOrganic: "Verified Organic",
    statParallel: "Parallel Nodes",
    statSecure: "Real-Time DB",
    activeTaskTab: "Active Task",
    walletHistoryTab: "Wallet History",
    leaderboardTab: "Earnings Leaderboard",
    vpnEngine: "Inbuilt VPN Engine",
    vpnConnected: "Connected",
    vpnDisconnected: "Disconnected",
    vpnIp: "Tunnel IP",
    terminalArrayTitle: "Multi-Terminal Connection Array",
    terminalArrayDesc: "Concurrently Streaming Sandbox Sessions",
    spawnSlotBtn: "Concurrently Spawn Slot",
    activeTerminal: "Active Terminal",
    rewardText: "Task Reward",
    countdownText: "Time Remaining",
    claimRewardBtn: "Claim Earning",
    readyToClaim: "Ready to Claim!",
    selectCampaignPrompt: "Select a monetized campaign to begin watch session...",
    watchingState: "Streaming",
    pausedState: "Paused",
    completedState: "Completed",
    vpnWarningMessage: "⚠️ Please turn on YTUCA VPN and select the country specified by the Admin. Watching video campaigns on an unmatched location blocks wallet balance payouts.",
    noCampaignsAvailable: "No active campaigns currently match your connected country. Toggle VPN locations in the panel to inspect alternative campaigns.",
    maxSlotsAlert: "Maximum concurrent browser slots reached (4 slots max limit).",
    sessionHubTitle: "Operator Session Hub",
    sessionHubDesc: "Active accounts directory and payout synchronization",
    logoutGoogle: "Logout Google",
    loginGoogle: "Google Login",
    noGoogleAuth: "No Primary Google Account Authenticated.",
    noGoogleAuthDesc: "Sign in with Google to sync watches permanently to the Cloud!",
    profileHistoryTitle: "Operator Profile Cache",
    spawnRandomBtn: "⚡ Fast Spawn",
    customSimBtn: "Custom Simulated User",
    simulatedTag: "Simulated Live Profile",
    walletBalance: "Wallet Balance",
    adminConsoleTitle: "YTUCA Administrator Console",
    adminConsoleSubtitle: "Control Panel for Monetized Video Campaigns",
    campaignsTab: "Media Campaigns",
    operatorsTab: "Authorize Operators",
    addCampaignHeader: "Set YouTube Video Campaign",
    inputTitle: "Video Presentation Title",
    inputVideoUrl: "YouTube Video URL or ID",
    inputReward: "Payout Amount (LKR)",
    inputDuration: "Lock Watch Time Duration",
    inputCountry: "Target Geo-Location Requirement",
    publishCampaignBtn: "Publish Campaign",
    activeCampaignsHeader: "Active Video Campaigns",
    noCampaignsFound: "No active media campaigns.",
    authorizeOperatorHeader: "Authorize Operator Admin",
    authorizeDesc: "New administrators will gain privileges to manage video campaigns and append more operators.",
    inputUid: "Operator Firebase UID",
    inputEmail: "Registered Email Address",
    authorizeBtn: "Add Operator",
    systemAdminsHeader: "System Administrators",
    bootstrapperTag: "BOOTSTRAPPER",
    earningCreditedTitle: "Earning Credited!",
    earningCreditedDesc: "Congratulations! You successfully watched the video from a verified sandbox IP.",
    seeWalletBtn: "See Your Wallet",
    nextVideoBtn: "Next Video",

    // New approval flows
    approvalRequiredTitle: "Access Approval Restricted",
    approvalRequiredDesc: "Your account requires authorization before you can access terminal nodes and start accumulating rewards. Submit a join request below to alert operators.",
    submitJoinRequest: "Submit Join Request",
    pendingApprovalTitle: "Join Request Pending Approval",
    pendingApprovalDesc: "Your access application is currently pending review by YTUCA network operations. Once approved, your terminal nodes will unlock instantly.",
    rejectedTitle: "Join Request Rejected",
    rejectedDesc: "Your application to join YTUCA network was declined. Please verify your registration or contact our main coordinator.",
    recheckStatusBtn: "Refresh & Recheck Status"
  },
  si: {
    brandName: "YT Solution",
    brandSubtitle: "වෘත්තීය YouTube නරඹන කාලය ලබාගැනීමේ පද්ධතිය",
    availableCampaigns: "පවතින වීඩියෝ ප්‍රචාරණ",
    operatorPanel: "නියාමක පරිපාලන පුවරුව",
    viewLobby: "නරඹන්නන්ගේ ලොබිය",
    welcomeTitle: "YTUCA YT Solution",
    welcomeDesc: "ශ්‍රී ලංකාවේ වෘත්තීය මට්ටමේ YouTube මුදල් ඉපැයීමේ නරඹන කාල කළමනාකරණ පද්ධතිය. සමාන්තර අතථ්‍ය ටර්මිනල්, හුදකලා VPN ටනල් සහ ආරක්ෂිත තත්කාලීන අනුමැතීන් සමඟ ඔබේ ක්‍රියාකාරී නරඹන්නන්ගේ මෙහෙයුම් පුළුල් කරන්න.",
    workspaceLocked: "නියාමක වැඩතලය අගුළු දමා ඇත",
    workspaceLockedDesc: "අක්තපත්‍ර සුරක්ෂිත කිරීමට සහ උපකරණ පුවරුව සක්‍රිය කිරීමට YTUCA ජාලය සමඟ සම්බන්ධිත ඔබේ සත්‍යාපිත Google ගිණුමෙන් ලොග් වන්න.",
    authenticateBtn: "Google ගිණුම සත්‍යාපනය කරන්න",
    statOrganic: "තහවුරු කළ කාබනික",
    statParallel: "සමාන්තර නෝඩ්",
    statSecure: "තත්කාලීන දත්ත සමුදාය",
    activeTaskTab: "ක්‍රියාකාරී කාර්යය",
    walletHistoryTab: "පසුම්බි ඉතිහාසය",
    leaderboardTab: "ඉපැයීම් ශ්‍රේණිගත කිරීම්",
    vpnEngine: "සාදන ලද VPN එන්ජිම",
    vpnConnected: "සම්බන්ධිතයි",
    vpnDisconnected: "විසන්ධි වී ඇත",
    vpnIp: "VPN ටනල් IP",
    terminalArrayTitle: "බහු ටර්මිනල් සම්බන්ධතා පද්ධතිය",
    terminalArrayDesc: "සමාන්තර සැන්ඩ්බොක්ස් සැසි සජීවීව ධාවනය වේ",
    spawnSlotBtn: "නව සමාන්තර ස්ලොට් එකක් එක් කරන්න",
    activeTerminal: "ක්‍රියාකාරී ටර්මිනලය",
    rewardText: "කාර්යයේ ත්‍යාගය",
    countdownText: "ඉතිරි කාලය",
    claimRewardBtn: "ත්‍යාගය ලබා ගන්න",
    readyToClaim: "හිමිකම් පෑමට සූදානම්!",
    selectCampaignPrompt: "නැරඹීමේ සැසිය ආරම්භ කිරීමට කරුණාකර වීඩියෝවක් තෝරන්න...",
    watchingState: "ධාවනය වේ",
    pausedState: "නැවතී ඇත",
    completedState: "සම්පූර්ණයි",
    vpnWarningMessage: "⚠️ කරුණාකර YTUCA VPN ක්‍රියාත්මක කර පරිපාලක විසින් නියම කර ඇති රට තෝරන්න. නොගැලපෙන ස්ථානයක සිට වීඩියෝ නැරඹීම පසුම්බි ශේෂ ගෙවීම් අවහිර වීමට හේතු වේ.",
    noCampaignsAvailable: "දැනට සම්බන්ධිත රටට ගැළපෙන ක්‍රියාකාරී වීඩියෝ කිසිවක් නොමැත. වෙනත් ක්‍රියාකාරී වීඩියෝ බැලීමට වම් පසින් VPN ස්ථාන වෙනස් කරන්න.",
    maxSlotsAlert: "උපරිම සමාන්තර බ්‍රවුසර් ස්ලොට් සීමාවට ළඟා වී ඇත (උපරිම ස්ලොට් 4 කි).",
    sessionHubTitle: "නියාමක සැසි කේන්ද්‍රස්ථානය",
    sessionHubDesc: "ක්‍රියාකාරී ගිණුම් නාමාවලිය සහ පසුම්බි සමමුහුර්තකරණය",
    logoutGoogle: "Google ගිණුමෙන් ඉවත් වන්න",
    loginGoogle: "Google ලොගින් වන්න",
    noGoogleAuth: "ප්‍රාථමික Google ගිණුමක් සම්බන්ධ කර නැත.",
    noGoogleAuthDesc: "නැරඹීම් වාර ස්ථිරවම ක්ලවුඩ් පරිගණකයට සමමුහුර්ත කිරීමට Google සමඟ ලොග් වන්න!",
    profileHistoryTitle: "නියාමක පැතිකඩ ගබඩාව",
    spawnRandomBtn: "⚡ වේගවත් ජනනය",
    customSimBtn: "අලුත් අනුකරණ ගිණුමක්",
    simulatedTag: "අනුකරණය කළ සජීවී පැතිකඩ",
    walletBalance: "පසුම්බි ශේෂය",
    adminConsoleTitle: "YTUCA පරිපාලක පාලන පැනලය",
    adminConsoleSubtitle: "වීඩියෝ ප්‍රචාරණ කළමනාකරණය සඳහා වන පාලන පුවරුව",
    campaignsTab: "වීඩියෝ ප්‍රචාරණ",
    operatorsTab: "නියාමකයින් බලය පැවරීම",
    addCampaignHeader: "නව YouTube වීඩියෝ ප්‍රචාරණයක් එක් කරන්න",
    inputTitle: "වීඩියෝ ප්‍රචාරණයේ මාතෘකාව",
    inputVideoUrl: "YouTube වීඩියෝ URL හෝ ID එක",
    inputReward: "ගෙවන මුදල (LKR)",
    inputDuration: "අවශ්‍ය නරඹන කාලය (තත්පර)",
    inputCountry: "අවශ්‍ය ඉලක්කගත භූගෝලීය රට",
    publishCampaignBtn: "ප්‍රචාරණය ප්‍රකාශ කරන්න",
    activeCampaignsHeader: "ක්‍රියාකාරී වීඩියෝ ප්‍රචාරණ",
    noCampaignsFound: "ක්‍රියාකාරී වීඩියෝ ප්‍රචාරණ කිසිවක් නැත.",
    authorizeOperatorHeader: "නව පරිපාලකයෙකුට බලය පැවරීම",
    authorizeDesc: "නව පරිපාලකයින්ට වීඩියෝ ප්‍රචාරණ කළමනාකරණය කිරීමට සහ තවත් ක්‍රියාකරුවන් එක් කිරීමට වරප්‍රසාද ලැබෙනු ඇත.",
    inputUid: "ක්‍රියාකරුගේ Firebase UID එක",
    inputEmail: "ලියාපදිංචි ඊමේල් ලිපිනය",
    authorizeBtn: "ක්‍රියාකරු එක් කරන්න",
    systemAdminsHeader: "පද්ධති පරිපාලකයින්",
    bootstrapperTag: "මුල් නිර්මාතෘ",
    earningCreditedTitle: "ත්‍යාගය බැර කරන ලදී!",
    earningCreditedDesc: "සුභ පැතුම්! ඔබ සත්‍යාපිත සැන්ඩ්බොක්ස් අන්තර්ජාල ලිපිනයකින් සාර්ථකව වීඩියෝව නරඹන ලදී.",
    seeWalletBtn: "පසුම්බිය බලන්න",
    nextVideoBtn: "ඊළඟ වීඩියෝව",

    // New approval flows
    approvalRequiredTitle: "ප්‍රවේශ අනුමැතිය සීමා කර ඇත",
    approvalRequiredDesc: "නරඹන ටර්මිනල් වෙත පිවිසීමට සහ ත්‍යාග උපයා ගැනීමට පෙර ඔබේ ගිණුමට අවසර ලබා ගත යුතුය. කරුණාකර පහතින් සම්බන්ධ වීමේ ඉල්ලීමක් යොමු කරන්න.",
    submitJoinRequest: "සම්බන්ධ වීමේ ඉල්ලීමක් යොමු කරන්න",
    pendingApprovalTitle: "සම්බන්ධ වීමේ ඉල්ලීම සමාලෝචනය වෙමින් පවතී",
    pendingApprovalDesc: "ඔබගේ ප්‍රවේශ ඉල්ලීම දැනට YTUCA පද්ධති පරිපාලකයින් විසින් සමාලෝචනය කරමින් පවතී. අනුමත වූ වහාම ටර්මිනල් ස්වයංක්‍රීයව අගුළු හරිනු ඇත.",
    rejectedTitle: "සම්බන්ධ වීමේ ඉල්ලීම ප්‍රතික්ෂේප කර ඇත",
    rejectedDesc: "YTUCA ජාලය සමඟ සම්බන්ධ වීමට ඔබ කළ ඉල්ලීම ප්‍රතික්ෂේප කර ඇත. කරුණාකර ලියාපදිංචි තොරතුරු පරීක්ෂා කරන්න හෝ ප්‍රධාන පරිපාලක සම්බන්ධ කරගන්න.",
    recheckStatusBtn: "තත්ත්වය නැවත පරීක්ෂා කරන්න"
  },
  ta: {
    brandName: "YT Solution",
    brandSubtitle: "தொழில்முறை YouTube பார்வை நேர நுழைவாயில்",
    availableCampaigns: "கிடைக்கக்கூடிய விளம்பரங்கள்",
    operatorPanel: "இயக்குனர் நிர்வாக வாரியம்",
    viewLobby: "பார்வையாளர் அரங்கம்",
    welcomeTitle: "YTUCA YT Solution",
    welcomeDesc: "இலங்கையின் தொழில்முறை YouTube வருமானம் ஈட்டும் பார்வை நேர மேலாண்மை அமைப்பு. இணையாக இயங்கும் சாதனங்கள், தனிமைப்படுத்தப்பட்ட VPN மற்றும் பாதுகாப்பான சரிபார்ப்பு மூலம் உங்கள் பார்வையாளர் பிரச்சாரங்களை விரிவாக்குங்கள்.",
    workspaceLocked: "இயக்குனர் பணியிடம் பூட்டப்பட்டுள்ளது",
    workspaceLockedDesc: "உங்கள் கணக்கை பாதுகாக்கவும் கட்டுப்பாட்டுப் பலகத்தை அணுகவும் YTUCA உடன் இணைக்கப்பட்ட உங்களது Google கணக்கில் உள்நுழையவும்.",
    authenticateBtn: "Google கணக்கை அங்கீகரித்தல்",
    statOrganic: "உறுதிப்படுத்தப்பட்ட இயல்பான",
    statParallel: "இணை முனையங்கள்",
    statSecure: "நெருக்கமான தரவுத்தளம்",
    activeTaskTab: "செயலில் உள்ள பணி",
    walletHistoryTab: "பணப்பை வரலாறு",
    leaderboardTab: "வருவாய் தரவரிசை",
    vpnEngine: "உள்ளமைக்கப்பட்ட VPN பொறி",
    vpnConnected: "இணைக்கப்பட்டுள்ளது",
    vpnDisconnected: "துண்டிக்கப்பட்டது",
    vpnIp: "VPN சுரங்கப்பாதை IP",
    terminalArrayTitle: "பல்முனை இணைப்பு அமைப்பு",
    terminalArrayDesc: "இணையாக இயங்கும் சாண்ட்பாக்ஸ் அமர்வுகள் நேரலையில் உள்ளன",
    spawnSlotBtn: "புதிய இணை முனையத்தை உருவாக்குக",
    activeTerminal: "செயலில் உள்ள முனையம்",
    rewardText: "பணி வெகுமதி",
    countdownText: "மீதமுள்ள நேரம்",
    claimRewardBtn: "வெகுமதியைக் கோருக",
    readyToClaim: "கோர தயாராக உள்ளது!",
    selectCampaignPrompt: "பார்வை அமர்வைத் தொடங்க ஒரு பிரச்சாரத்தைத் தேர்ந்தெடுக்கவும்...",
    watchingState: "இயங்குகிறது",
    pausedState: "நிறுத்தப்பட்டுள்ளது",
    completedState: "பூர்த்தியடைந்தது",
    vpnWarningMessage: "⚠️ தயவுசெய்து YTUCA VPN ஐ ஆன் செய்து, நிர்வாகி குறிப்பிட்ட நாட்டை தேர்வு செய்யவும். பொருந்தாத இருப்பிடத்திலிருந்து வீடியோக்களைப் பார்ப்பது பணப்பை இருப்புப் பணம் செலுத்துவதைத் தடுக்கும்.",
    noCampaignsAvailable: "தற்போது இணைக்கப்பட்டுள்ள நாட்டிற்குப் பொருத்தமான செயலில் உள்ள விளம்பரங்கள் எதுவும் இல்லை. மாற்று பிரச்சாரங்களைக் காண VPN இடங்களை மாற்றவும்.",
    maxSlotsAlert: "அதிகபட்ச இணை உலாவிகளின் வரம்பை அடைந்துவிட்டீர்கள் (அதிகபட்சம் 4 முனையங்கள்).",
    sessionHubTitle: "இயக்குனர் அமர்வு மையம்",
    sessionHubDesc: "செயலில் உள்ள கணக்குகளின் அடைவு மற்றும் ஒத்திசைவு",
    logoutGoogle: "Google விலகல்",
    loginGoogle: "Google உள்நுழைவு",
    noGoogleAuth: "முதன்மை Google கணக்கு அங்கீகரிக்கப்படவில்லை.",
    noGoogleAuthDesc: "பார்வை நேரங்களை மேகக்கணியில் நிரந்தரமாக ஒத்திசைக்க Google மூலம் உள்நுழையவும்!",
    profileHistoryTitle: "இயக்குனர் சுயவிவர சேமிப்பகம்",
    spawnRandomBtn: "⚡ விரைவான உருவாக்கம்",
    customSimBtn: "தனிப்பயன் மாதிரி பயனர்",
    simulatedTag: "உருவகப்படுத்தப்பட்ட நேரடி சுயவிவரம்",
    walletBalance: "பணப்பை இருப்பு",
    adminConsoleTitle: "YTUCA நிர்வாகிக்கான கட்டுப்பாட்டுப் பலகை",
    adminConsoleSubtitle: "வருமானம் ஈட்டும் வீடியோ பிரச்சாரங்களுக்கான கட்டுப்பாட்டு பலகை",
    campaignsTab: "ஊடக பிரச்சாரங்கள்",
    operatorsTab: "நிர்வாகிகளுக்கு அங்கீகாரம்",
    addCampaignHeader: "புதிய YouTube பிரச்சாரத்தைச் சேர்க்கவும்",
    inputTitle: "வீடியோ பிரச்சாரத்தின் தலைப்பு",
    inputVideoUrl: "YouTube வீடியோ URL அல்லது ID",
    inputReward: "செலுத்த வேண்டிய தொகை (LKR)",
    inputDuration: "தேவைப்படும் பார்வை நேரம் (வினாடிகள்)",
    inputCountry: "இலக்கு புவியியல் இருப்பிடம்",
    publishCampaignBtn: "பிரச்சாரத்தை வெளியிடுக",
    activeCampaignsHeader: "செயலில் உள்ள பிரச்சாரங்கள்",
    noCampaignsFound: "செயலில் உள்ள ஊடக பிரச்சாரங்கள் எதுவும் இல்லை.",
    authorizeOperatorHeader: "புதிய நிர்வாகியை அங்கீகரித்தல்",
    authorizeDesc: "புதிய நிர்வாகிகள் பிரச்சாரங்களை நிர்வகிக்கவும் கூடுதல் இயக்குனர்களைச் சேர்க்கவும் உரிமை பெறுவர்.",
    inputUid: "இயக்குனரின் Firebase UID",
    inputEmail: "பதிவுசெய்யப்பட்ட மின்னஞ்சல் முகவரி",
    authorizeBtn: "இயக்குனரைச் சேர்",
    systemAdminsHeader: "அமைப்பு நிர்வாகிகள்",
    bootstrapperTag: "தொடக்கக்காரர்",
    earningCreditedTitle: "வெகுமதி வரவு வைக்கப்பட்டது!",
    earningCreditedDesc: "வாழ்த்துகள்! சரிபார்க்கப்பட்ட சாண்ட்பாக்ஸ் IP முகவரியிலிருந்து வீடியோவை வெற்றிகரமாகப் பார்த்தீர்கள்.",
    seeWalletBtn: "உங்கள் பணப்பையை காண்க",
    nextVideoBtn: "அடுத்த வீடியோ",

    // New approval flows
    approvalRequiredTitle: "அனுமதி கட்டுப்படுத்தப்பட்டுள்ளது",
    approvalRequiredDesc: "பார்வை நேர முனையங்களை அணுகவும் வெகுமதிகளைப் பெறவும் உங்கள் கணக்கிற்கு அனுமதி தேவை. கீழே உள்ள படிவத்தின் மூலம் விண்ணப்பிக்கவும்.",
    submitJoinRequest: "இணைவதற்கான கோரிக்கையை அனுப்பவும்",
    pendingApprovalTitle: "கோரிக்கை பரிசீலனையில் உள்ளது",
    pendingApprovalDesc: "உங்கள் கணக்கிற்கான இணைப்புக் கோரிக்கை தற்போது YTUCA நிர்வாகத்தின் பரிசீலனையில் உள்ளது. கோரிக்கை அங்கீகரிக்கப்பட்டதும், முனையங்கள் திறக்கப்படும்.",
    rejectedTitle: "இணைப்புக் கோரிக்கை நிராகரிக்கப்பட்டது",
    rejectedDesc: "YTUCA நெட்வொர்க்கில் இணைவதற்கான உங்கள் கோரிக்கை நிராகரிக்கப்பட்டது. தயவுசெய்து உங்கள் பதிவை சரிபார்க்கவும் அல்லது நிர்வாகியை தொடர்பு கொள்ளவும்.",
    recheckStatusBtn: "நிலையை மீண்டும் சரிபார்க்கவும்"
  }
};
