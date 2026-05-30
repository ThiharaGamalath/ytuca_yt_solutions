/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Wallet, SkipForward, CheckCircle2 } from 'lucide-react';
import { TRANSLATIONS, Language } from '../translations';

interface CompletedPopupProps {
  reward: number;
  onSeeWallet: () => void;
  onContinue: () => void;
  isOpen: boolean;
  lang?: Language;
}

export default function CompletedPopup({
  reward,
  onSeeWallet,
  onContinue,
  isOpen,
  lang = 'en'
}: CompletedPopupProps) {
  if (!isOpen) return null;

  const t = TRANSLATIONS[lang];

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div 
        id="completion-popup-card"
        className="bg-slate-900 border border-slate-800 w-[450px] max-w-full rounded-3xl p-10 shadow-2xl relative overflow-hidden"
      >
        {/* Top green accent border bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500"></div>
        
        <div className="text-center">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </div>

          <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">
            {t.earningCreditedTitle}
          </h2>
          
          <p className="text-slate-400 text-sm mb-8 px-4 font-normal">
            {lang === 'si' ? (
              <>කොංග්‍රැජුලේෂන්ස්! ඔබ සත්‍යාපිත සැන්ඩ්බොක්ස් අන්තර්ජාල ලිපිනයකින් (IP) සාර්ථකව වීඩියෝව නරඹන ලදී. <strong className="text-emerald-400">රු. {reward.toFixed(2)}</strong> ක මුදලක් ඔබගේ පසුම්බියට එක් කර ඇත.</>
            ) : lang === 'ta' ? (
              <>வாழ்த்துகள்! நீங்கள் சரிபார்க்கப்பட்ட சாண்ட்பாக்ஸ் IP முகவரியிலிருந்து வெற்றிகரமாக வீடியோவைப் பார்த்தீர்கள். <strong className="text-emerald-400">Rs. {reward.toFixed(2)}</strong> உங்களது பணப்பையில் வெற்றிகரமாகச் சேர்க்கப்பட்டுள்ளது.</>
            ) : (
              <>Congratulations! You successfully watched the video from a verified sandbox IP. <strong className="text-emerald-400">Rs. {reward.toFixed(2)}</strong> has been added to your wallet.</>
            )}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
               id="popup-btn-wallet"
               onClick={onSeeWallet}
               className="py-4 px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer border border-slate-700 transition-colors active:scale-[0.98]"
            >
              <Wallet className="w-4 h-4" />
              {t.seeWalletBtn}
            </button>
            
            <button
               id="popup-btn-continue"
               onClick={onContinue}
               className="py-4 px-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-900/40 transition-colors active:scale-[0.98]"
            >
              <SkipForward className="w-4 h-4" />
              {t.nextVideoBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
