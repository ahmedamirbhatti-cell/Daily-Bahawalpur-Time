
import React, { useState, useEffect } from 'react';
import { NewsArticle } from '../types';
import { fetchArticleDetail } from '../services/geminiService';
import Logo from './Logo';

interface NewsDetailModalProps {
  article: NewsArticle | null;
  onClose: () => void;
}

const NewsDetailModal: React.FC<NewsDetailModalProps> = ({ article, onClose }) => {
  const [detailText, setDetailText] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const t = {
    loading: "مکمل رپورٹ تیار کی جا رہی ہے...",
    close: "بند کریں",
    sources: "بنیادی ذرائع",
    error: "تفصیلات لوڈ کرنے میں غلطی"
  };

  useEffect(() => {
    if (article) {
      setLoading(true);
      setDetailText("");
      fetchArticleDetail(article.headline, article.summary)
        .then(text => {
          setDetailText(text);
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
        });
    }
  }, [article]);

  if (!article) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-0 sm:p-4 bg-slate-900/80 backdrop-blur-md urdu-font" dir="rtl">
      <div className="bg-[#fcfcf9] w-full max-w-4xl h-full sm:h-[90vh] overflow-hidden sm:rounded-xl shadow-2xl flex flex-col border border-slate-200">
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b-2 border-slate-900 bg-white flex justify-between items-center flex-row-reverse">
          <Logo className="h-8 sm:h-10 opacity-70" />
          <button 
            onClick={onClose}
            className="text-slate-500 hover:text-slate-900 transition-colors p-2 bg-slate-100 rounded-full sm:bg-transparent"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Content Area */}
        <div className="flex-grow p-6 sm:p-12 overflow-y-auto text-right">
          <div className="max-w-2xl mx-auto">
            <span className="text-blue-700 font-bold uppercase text-[12px] mb-4 block">
              {article.category}
            </span>
            <h1 className="serif text-3xl sm:text-4xl font-black text-slate-900 leading-tight mb-8">
              {article.headline}
            </h1>
            
            <div className="h-px bg-slate-200 w-full mb-8"></div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-slate-400 font-medium">{t.loading}</p>
              </div>
            ) : (
              <div className="prose prose-slate max-w-none prose-lg text-xl">
                {detailText.split('\n').map((paragraph, i) => (
                  paragraph.trim() ? <p key={i} className="mb-6 text-slate-700 leading-loose">{paragraph}</p> : null
                ))}
              </div>
            )}

            {/* Verification Sources Footer */}
            {!loading && article.sources.length > 0 && (
              <div className="mt-12 pt-8 border-t border-slate-200 text-right">
                <h4 className="text-[12px] font-bold text-slate-400 uppercase tracking-widest mb-4">{t.sources}</h4>
                <div className="flex flex-wrap gap-4 flex-row-reverse">
                  {article.sources.map((source, i) => (
                    <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-blue-600 hover:underline">
                      {source.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-center">
          <button 
            onClick={onClose}
            className="bg-slate-900 text-white px-10 py-3 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg active:scale-95"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewsDetailModal;
