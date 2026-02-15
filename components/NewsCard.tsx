
import React, { useState, useEffect } from 'react';
import { NewsArticle } from '../types';
import { generateEditorialImage } from '../services/geminiService';

interface NewsCardProps {
  article: NewsArticle;
  onSeeDetail: (article: NewsArticle) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
}

const cardImageCache: Record<string, string> = {};

const NewsCard: React.FC<NewsCardProps> = ({ article, onSeeDetail, isBookmarked, onToggleBookmark }) => {
  const [imgUrl, setImgUrl] = useState<string | null>(cardImageCache[article.headline] || null);
  const [imgLoading, setImgLoading] = useState(!cardImageCache[article.headline]);

  const t = {
    seeDetail: "مکمل تفصیل پڑھیں ←",
    generating: "تصویر لوڈ ہو رہی ہے...",
    unavailable: "تصویر دستیاب نہیں"
  };

  useEffect(() => {
    if (cardImageCache[article.headline]) {
      setImgUrl(cardImageCache[article.headline]);
      setImgLoading(false);
      return;
    }

    let isMounted = true;
    const fetchImg = async () => {
      setImgLoading(true);
      const url = await generateEditorialImage(article.headline, "1:1");
      if (isMounted) {
        if (url) cardImageCache[article.headline] = url;
        setImgUrl(url);
        setImgLoading(false);
      }
    };
    
    const timer = setTimeout(fetchImg, 200);
    return () => { 
      isMounted = false;
      clearTimeout(timer);
    };
  }, [article.headline]);

  return (
    <div className="group border-t border-slate-200 pt-8 pb-4 flex flex-col h-full hover:border-blue-600 transition-colors duration-500 text-right urdu-font" dir="rtl">
      <div className="flex-grow">
        <div className="relative mb-6">
          <button 
            onClick={() => onSeeDetail(article)}
            className="block w-full bg-slate-100 aspect-square overflow-hidden rounded-sm relative border border-slate-100 shadow-sm"
          >
            {imgLoading ? (
              <div className="absolute inset-0 animate-pulse bg-slate-200 flex items-center justify-center">
                <span className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">
                  {t.generating}
                </span>
              </div>
            ) : imgUrl ? (
              <img 
                src={imgUrl} 
                alt={article.headline} 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
                 <span className="text-[12px] font-bold text-slate-300 uppercase">
                   {t.unavailable}
                 </span>
              </div>
            )}
          </button>
          
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark();
            }}
            className={`absolute top-4 left-4 p-2 rounded-full transition-all shadow-md z-20 ${isBookmarked ? 'bg-blue-600 text-white' : 'bg-white/90 text-slate-400 hover:text-blue-600'}`}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
            </svg>
          </button>
        </div>

        <div className="flex items-center justify-between mb-4 flex-row-reverse">
          <span className="text-[12px] font-black text-blue-700 uppercase">
            {article.category}
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase">
            {new Date().toLocaleTimeString('ur-PK', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
        
        <button onClick={() => onSeeDetail(article)} className="block w-full text-right group-hover:text-blue-900 transition-colors">
          <h3 className="serif text-2xl font-bold text-slate-900 mb-4 leading-tight">
            {article.headline}
          </h3>
        </button>
        
        <p className="text-slate-600 text-lg leading-relaxed mb-6 font-light line-clamp-4">
          {article.summary}
        </p>

        <div className="mb-6 text-right">
          <button 
            onClick={() => onSeeDetail(article)}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase flex items-center gap-2 flex-row-reverse group-hover:-translate-x-1 duration-300"
          >
            {t.seeDetail}
          </button>
        </div>
      </div>
      
      <div className="mt-auto">
        {article.sources.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-50 pt-4 opacity-60 hover:opacity-100 transition-opacity flex-row-reverse">
            {article.sources.map((source, idx) => (
              <span 
                key={idx}
                className="text-[10px] font-bold text-slate-400 uppercase"
              >
                {source.title.split(' - ')[0]}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsCard;
