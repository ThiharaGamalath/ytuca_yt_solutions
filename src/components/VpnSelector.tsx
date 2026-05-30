/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { VPN_COUNTRIES } from '../types';
import { ShieldCheck, ShieldAlert, Cpu, Activity, Globe } from 'lucide-react';
import { TRANSLATIONS, Language } from '../translations';

interface VpnSelectorProps {
  selectedCountry: string;
  onCountryChange: (countryName: string) => void;
  activeIp: string;
  onIpChange: (ip: string) => void;
  isVpnConnected: boolean;
  onConnectionToggle: (connected: boolean) => void;
  lang?: Language;
}

export default function VpnSelector({
  selectedCountry,
  onCountryChange,
  activeIp,
  onIpChange,
  isVpnConnected,
  onConnectionToggle,
  lang = 'en'
}: VpnSelectorProps) {
  const [ping, setPing] = useState(42);
  const [traffic, setTraffic] = useState({ up: 0, down: 0 });
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectingStep, setConnectingStep] = useState('');

  const t = TRANSLATIONS[lang];

  // Find country details
  const currentCountry = VPN_COUNTRIES.find(c => c.name === selectedCountry) || VPN_COUNTRIES[0];

  // Tick simulated telemetry only when connected
  useEffect(() => {
    if (!isVpnConnected || isConnecting) return;

    const interval = setInterval(() => {
      setPing(Math.floor(Math.random() * 45) + 12);
      setTraffic({
        up: parseFloat((Math.random() * 3 + 0.6).toFixed(1)),
        down: parseFloat((Math.random() * 15 + 3.1).toFixed(1))
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isVpnConnected, isConnecting]);

  // Handle connection simulation and step-by-step progress when country or connection changes
  useEffect(() => {
    if (isVpnConnected) {
      setIsConnecting(true);
      
      const steps = [
        lang === 'si' ? "IP ලිපිනය විශ්ලේෂණය කරමින්..." : lang === 'ta' ? "IP முகவரியை பகுப்பாய்வு செய்கிறது..." : "Analyzing IP routing...",
        lang === 'si' ? "ආරක්ෂිත උමග සකසමින්..." : lang === 'ta' ? "பாதுகாப்பான சுரங்கப்பாதையை அமைக்கிறது..." : "Securing private tunnel...",
        lang === 'si' ? "නව IP ලිපිනය සක්‍රිය කරමින්..." : lang === 'ta' ? "புதிய IP முகவரியை இயக்குகிறது..." : "Assigning local proxy IP..."
      ];
      
      setConnectingStep(steps[0]);
      
      const t1 = setTimeout(() => {
        setConnectingStep(steps[1]);
      }, 400);

      const t2 = setTimeout(() => {
        setConnectingStep(steps[2]);
      }, 800);
      
      const t3 = setTimeout(() => {
        setIsConnecting(false);
      }, 1200);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else {
      setIsConnecting(false);
    }
  }, [selectedCountry, isVpnConnected, lang]);

  // Update simulated IP based on country choice
  useEffect(() => {
    if (isVpnConnected) {
      // Ensure we don't clobber IP formatting repeatedly unless a different baseIp is selected
      const suffix = Math.floor(Math.random() * 254) + 1;
      const targetIpBase = currentCountry.baseIp;
      if (!activeIp.startsWith(targetIpBase)) {
        onIpChange(`${targetIpBase}${suffix}`);
      }
    } else {
      const offlineMsg = lang === 'si' ? "VPN අක්‍රියයි (දේශීය IP)" : lang === 'ta' ? "இணைக்கப்படவில்லை (உள்ளூர் IP)" : "No IP (VPN Offline)";
      if (activeIp !== offlineMsg) {
        onIpChange(offlineMsg);
      }
    }
  }, [selectedCountry, isVpnConnected, lang]);

  const handleCountryToggle = (countryName: string) => {
    onCountryChange(countryName);
    if (!isVpnConnected) {
      onConnectionToggle(true);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl transition-all relative overflow-hidden">
      {/* Decorative cyber grid in bg */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl"></div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
        <div>
          <h2 className="text-lg font-display font-bold tracking-tight text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-blue-500" />
            {lang === 'si' ? "YTUCA බිල්ට් ඉන් VPN" : lang === 'ta' ? "உள்ளமைக்கப்பட்ட VPN கேட்வே" : "YTUCA Inbuilt VPN Gateway"}
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            {lang === 'si' ? "බාහිර ඇප්ස් අනවශ්‍යයි • සුරක්ෂිත අථත්‍ය උමඟ" : lang === 'ta' ? "பயன்படுத்த எளிதானது • பாதுகாக்கப்பட்ட சேவையகம்" : "Zero-Config Integrated Client • Sandbox Virtual Relay"}
          </p>
        </div>

        {/* Master VPN Toggle */}
        <button
          id="vpn-master-toggle"
          onClick={() => onConnectionToggle(!isVpnConnected)}
          className={`px-4 py-2.5 rounded-2xl text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            isVpnConnected 
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)] font-bold' 
              : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-750'
          }`}
        >
          {isVpnConnected ? (
            <>
              <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
              {t.vpnConnected}
            </>
          ) : (
            <>
              <ShieldAlert className="w-4 h-4 text-slate-500" />
              {t.vpnDisconnected}
            </>
          )}
        </button>
      </div>

      {/* Main Connection Status Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80 flex items-center gap-4">
          <div className="relative">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-2xl transition-all ${isVpnConnected && !isConnecting ? 'bg-blue-600/20 text-blue-400 border border-blue-500/35' : 'bg-slate-800/50 text-slate-500 border border-slate-800'}`}>
              {currentCountry.flag}
            </div>
            {isVpnConnected && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Gateway Endpoint</div>
            <div className="font-display font-bold text-slate-200">
              {isVpnConnected ? currentCountry.name : (lang === 'si' ? "දේශීය රවුටරය" : lang === 'ta' ? "உள்ளூர் திசைவி" : "Local Router")}
            </div>
            <div className="font-mono text-xs text-blue-400 font-semibold truncate">
              {isConnecting ? (
                <span className="text-amber-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                  {connectingStep}
                </span>
              ) : (
                activeIp
              )}
            </div>
          </div>
        </div>

        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80 grid grid-cols-2 gap-3">
          <div>
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider flex items-center gap-1">
              <Activity className="w-3 h-3 text-slate-500" /> Latency
            </div>
            <div className="font-mono font-bold text-slate-200 mt-1">
              {isVpnConnected ? (isConnecting ? "Calculating..." : `${ping} ms`) : "—"}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-wider flex items-center gap-1">
              <Cpu className="w-3 h-3 text-slate-500" /> Bandwidth
            </div>
            <div className="font-mono text-xs text-slate-200 mt-1 font-bold">
              {isVpnConnected ? (
                isConnecting ? "Negotiating..." : <span className="text-emerald-400 text-[11px]">↑ {traffic.up}MB ↓ {traffic.down}MB</span>
              ) : (
                "Inactive"
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Country List Selector */}
      <div>
        <div className="text-[10.5px] font-mono font-bold text-slate-400 mb-3 uppercase tracking-wider flex items-center justify-between">
          <span>{lang === 'si' ? "පවතින රටවල් (ඉලක්කගත නරඹන්නන්)" : lang === 'ta' ? "உள்ளூர் சுரங்கப்பாதைகள்" : "Available Tunnel Countries"}</span>
          <span className="text-[9px] text-blue-400 font-black px-1.5 py-0.5 bg-blue-500/10 border border-blue-500/15 rounded-lg">INBUILT VPN CLIENT</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {VPN_COUNTRIES.map((country) => {
            const isSelected = selectedCountry === country.name;
            return (
              <button
                key={country.name}
                id={`vpn-node-${country.code.toLowerCase()}`}
                onClick={() => handleCountryToggle(country.name)}
                className={`py-2 px-3 rounded-xl flex items-center justify-between text-xs font-mono transition-all border cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600/10 text-blue-300 border-blue-500/40 font-bold'
                    : 'bg-slate-950/45 text-slate-400 border-slate-800/60 hover:border-slate-700/80 hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span className="text-sm">{country.flag}</span>
                  <span>{country.name}</span>
                </span>
                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Warning if VPN offline */}
      {!isVpnConnected && (
        <div className="mt-4 p-4 rounded-2xl bg-orange-950/20 border border-orange-500/20 text-[11px] text-orange-300 font-normal leading-relaxed">
          {t.vpnWarningMessage}
        </div>
      )}
    </div>
  );
}
