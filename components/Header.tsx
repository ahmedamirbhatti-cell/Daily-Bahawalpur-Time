
import React from 'react';
import Logo from './Logo';
import { NewsArticle } from '../types';
import { LiveScore } from '../services/geminiService';

interface HeaderProps {
  currentDate: string;
  onDateChange: (date: string) => void;
  lastUpdated?: string;
  articles: NewsArticle[];
  liveScore: LiveScore | null;
}

const Header: React.FC<HeaderProps> = ({ 
  currentDate, 
  onDateChange, 
  lastUpdated, 
  articles,
  liveScore
}) => {
  const isToday = currentDate === new Date().toISOString().split('T')[0];

  const t = {
    vol: "جلد LXXXII • نمبر 244",
    location: "بہاولپور، پاکستان",
    live: "براہ راست اپڈیٹس",
    selectEdition: "ایڈیشن منتخب کریں",
    latest: "تازہ ترین",
    goToday: "آج",
    breaking: "اہم خبریں",
    connecting: "نیوز روم سے رابطہ ہو رہا ہے...",
    bullet: " • ",
    liveScoreLabel: "براہ راست اسکور کارڈ",
    vs: "بمقابلہ"
  };

  const headlinesString = articles.length > 0 
    ? articles.map(a => a.headline).join(t.bullet) + t.bullet
    : t.connecting;

  return (
    <header 
      className="border-b-4 border-double border-slate-900 overflow-hidden shadow-sm urdu-font"
      style={{ backgroundColor: '#692705' }}
    >
      {/* Top Utility Bar */}
      <div className="border-b border-white/10 py-2 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-[10px] font-bold text-white/70 uppercase flex-row-reverse">
          <div className="flex gap-4 flex-row-reverse">
            <span className="text-[12px]">{t.vol}</span>
            <span className="hidden sm:inline text-[12px]">{t.location}</span>
          </div>
          <div className="flex gap-2 sm:gap-4 items-center flex-row-reverse">
             <span className="text-blue-300 flex items-center gap-1.5 whitespace-nowrap text-[12px]">
               <span className="w-2 h-2 bg-blue-400 rounded-full animate-ping absolute"></span>
               <span className="w-2 h-2 bg-blue-400 rounded-full relative"></span>
               {t.live} {lastUpdated && <span className="hidden sm:inline"> • {lastUpdated}</span>}
             </span>
          </div>
        </div>
      </div>

      {/* Live Scoreboard Section */}
      {liveScore && isToday && (
        <div className="bg-black/30 border-b border-white/10 py-3 overflow-hidden shadow-inner">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 flex-row-reverse">
            <div className="flex items-center gap-2 text-white/80 font-bold text-xs">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              {t.liveScoreLabel}
            </div>
            
            <div className="flex items-center gap-6 md:gap-12 flex-row-reverse">
              <div className="flex items-center gap-3">
                <span className="text-white text-lg font-black">{liveScore.teamA}</span>
                <span className="bg-white/10 px-3 py-1 rounded text-blue-300 font-black text-xl tabular-nums">{liveScore.scoreA}</span>
              </div>
              
              <div className="text-white/40 font-bold text-xs italic">{t.vs}</div>
              
              <div className="flex items-center gap-3">
                <span className="bg-white/10 px-3 py-1 rounded text-blue-300 font-black text-xl tabular-nums">{liveScore.scoreB}</span>
                <span className="text-white text-lg font-black">{liveScore.teamB}</span>
              </div>
            </div>

            <div className="flex flex-col items-center md:items-start text-[11px] leading-tight">
              <div className="text-blue-200 font-bold">{liveScore.status}</div>
              {liveScore.overs && <div className="text-white/50">{liveScore.overs} اوورز</div>}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:flex-row-reverse">
          <div className="hidden lg:flex flex-col text-xs text-white/60 font-medium items-end">
             <span className="uppercase tracking-widest text-white font-bold mb-0.5 text-sm">
               موسم
             </span>
             <span className="text-[11px]">32°C • دھوپ</span>
          </div>

          <div className="flex-shrink-0 transition-transform hover:scale-[1.02] bg-white/90 p-3 rounded-lg shadow-inner">
            <Logo className="h-14 md:h-18 lg:h-20" />
          </div>

          <div className="flex flex-col items-center gap-1 md:items-start">
             <div className="flex items-center gap-2 flex-row-reverse">
                <label className="text-white/70 uppercase text-xs">
                  {t.selectEdition}
                </label>
                {isToday && <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-black uppercase tracking-tighter shadow-sm">{t.latest}</span>}
             </div>
             <div className="flex items-center gap-2 flex-row-reverse">
                <input 
                  type="date" 
                  value={currentDate}
                  onChange={(e) => onDateChange(e.target.value)}
                  className="bg-white/10 border border-white/20 rounded-sm px-2 py-1 text-[11px] font-bold text-white focus:ring-1 focus:ring-blue-400 cursor-pointer hover:bg-white/20 transition-colors"
                />
                {!isToday && (
                  <button 
                    onClick={() => onDateChange(new Date().toISOString().split('T')[0])}
                    className="text-xs font-bold text-blue-300 hover:text-white transition-colors underline decoration-blue-300/30"
                  >
                    {t.goToday}
                  </button>
                )}
             </div>
          </div>
        </div>
      </div>

      {/* Dynamic News Ticker */}
      <div className="bg-slate-900 py-4 text-white overflow-hidden border-y border-slate-800 marquee-container" dir="rtl">
        <div className="max-w-7xl mx-auto px-4 flex items-center flex-row-reverse">
          <span className="bg-blue-600 px-4 py-1.5 rounded-sm text-[11px] md:text-[12px] flex-shrink-0 z-10 shadow-lg relative font-black ml-6">
            {t.breaking}
          </span>
          <div className="relative flex-grow overflow-hidden whitespace-nowrap">
            <div 
              key={headlinesString} 
              className="animate-marquee-rtl"
            >
              <span className="text-base px-4">{headlinesString}</span>
              <span className="text-base px-4">{headlinesString}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
