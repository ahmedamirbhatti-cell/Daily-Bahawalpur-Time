
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { NewsCategory, NewsArticle, NewsState } from './types';
import { fetchDailyNews, generateEditorialImage, fetchLiveScore, LiveScore } from './services/geminiService';
import Header from './components/Header';
import CategoryFilter from './components/CategoryFilter';
import NewsCard from './components/NewsCard';
import NewsCardSkeleton from './components/NewsCardSkeleton';
import NewsDetailModal from './components/NewsDetailModal';
import Logo from './components/Logo';
import PrivacyPolicy from './components/PrivacyPolicy';

const newsCache: Record<string, NewsArticle[]> = {};
const imageCache: Record<string, string> = {};

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [activeCategory, setActiveCategory] = useState<NewsCategory>(NewsCategory.GENERAL);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [bookmarks, setBookmarks] = useState<NewsArticle[]>([]);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [isCheckingKey, setIsCheckingKey] = useState<boolean>(true);
  const [liveScore, setLiveScore] = useState<LiveScore | null>(null);
  
  const [featuredImageUrl, setFeaturedImageUrl] = useState<string | null>(null);
  const [isImgGenerating, setIsImgGenerating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  
  const [newsState, setNewsState] = useState<NewsState>({
    articles: [],
    loading: true,
    error: null,
  });

  const requestCount = useRef(0);

  // Check for API Key selection
  useEffect(() => {
    const checkKey = async () => {
      try {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      } catch (e) {
        setHasApiKey(false);
      } finally {
        setIsCheckingKey(false);
      }
    };
    checkKey();

    const handleKeyError = () => {
      setHasApiKey(false);
    };
    window.addEventListener('gemini-key-error', handleKeyError);
    return () => window.removeEventListener('gemini-key-error', handleKeyError);
  }, []);

  const handleSelectKey = async () => {
    try {
      await (window as any).aistudio.openSelectKey();
      setHasApiKey(true);
    } catch (e) {
      console.error("Key selection failed", e);
    }
  };

  // Live Score Polling
  useEffect(() => {
    if (!hasApiKey) return;
    
    const isToday = currentDate === new Date().toISOString().split('T')[0];
    if (!isToday) {
      setLiveScore(null);
      return;
    }

    const updateScore = async () => {
      const score = await fetchLiveScore();
      setLiveScore(score);
    };

    updateScore();
    const interval = setInterval(updateScore, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [hasApiKey, currentDate]);

  // Load bookmarks
  useEffect(() => {
    const saved = localStorage.getItem('bt_bookmarks');
    if (saved) {
      try {
        setBookmarks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse bookmarks", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('bt_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const toggleBookmark = (article: NewsArticle) => {
    setBookmarks(prev => {
      const exists = prev.find(b => b.id === article.id);
      if (exists) {
        return prev.filter(b => b.id !== article.id);
      }
      return [article, ...prev];
    });
  };

  const loadNews = useCallback(async (isSilent = false) => {
    if (!hasApiKey) return;
    
    if (activeCategory === NewsCategory.SAVED) {
      setNewsState({
        articles: bookmarks,
        loading: false,
        error: null,
      });
      return;
    }

    const cacheKey = `${currentDate}-${activeCategory}`;
    
    if (!isSilent && newsCache[cacheKey]) {
      setNewsState({
        articles: newsCache[cacheKey],
        loading: false,
        error: null,
      });
      const firstHeadline = newsCache[cacheKey][0]?.headline;
      if (firstHeadline && imageCache[firstHeadline]) {
        setFeaturedImageUrl(imageCache[firstHeadline]);
      }
      return;
    }

    if (!isSilent) setNewsState(prev => ({ ...prev, loading: true, error: null }));
    
    const currentRequestId = ++requestCount.current;

    try {
      const news = await fetchDailyNews(activeCategory, currentDate);
      
      if (currentRequestId !== requestCount.current) return;

      newsCache[cacheKey] = news;
      
      setNewsState({
        articles: news,
        loading: false,
        error: null,
      });
      
      setLastUpdated(new Date().toLocaleTimeString('ur-PK', { hour: '2-digit', minute: '2-digit' }));

      if (news.length > 0) {
        const headline = news[0].headline;
        if (imageCache[headline]) {
          setFeaturedImageUrl(imageCache[headline]);
        } else if (!isSilent || !featuredImageUrl) {
          setIsImgGenerating(true);
          const img = await generateEditorialImage(headline, "16:9");
          if (img) imageCache[headline] = img;
          setFeaturedImageUrl(img);
          setIsImgGenerating(false);
        }
      }
    } catch (err) {
      if (currentRequestId !== requestCount.current) return;
      if (!isSilent) {
        setNewsState({
          articles: [],
          loading: false,
          error: err instanceof Error ? err.message : 'نامعلوم غلطی پیش آگئی ہے۔',
        });
      }
    }
  }, [activeCategory, currentDate, featuredImageUrl, bookmarks, hasApiKey]);

  useEffect(() => {
    if (hasApiKey) loadNews();
  }, [activeCategory, currentDate, hasApiKey]);

  const featuredArticle = newsState.articles[0];
  const remainingArticles = newsState.articles.slice(1);

  const t = {
    edition: activeCategory === NewsCategory.SAVED ? "آپ کی محفوظ کردہ فہرست" : "ڈیجیٹل ایڈیشن",
    lead: "آج کی سب سے بڑی خبر",
    seeDetail: "تفصیل دیکھیں ←",
    generating: "تازہ ترین تصویر لوڈ ہو رہی ہے...",
    pressPhoto: "بہاولپور ٹائمز پریس فوٹو",
    archiveQuiet: activeCategory === NewsCategory.SAVED ? "کوئی خبر محفوظ نہیں" : "آرکائیو خاموش ہے",
    noNews: activeCategory === NewsCategory.SAVED ? "آپ نے ابھی تک کوئی خبر محفوظ نہیں کی ہے۔" : "اس تاریخ کے لیے مزید خبریں دستیاب نہیں ہیں۔",
    retry: "دوبارہ کوشش کریں",
    footerText: "بہاولپور ٹائمز جنوبی پنجاب کا سب سے بڑا ڈیجیٹل اخبار ہے، جو صحافتی اقدار اور جدید رپورٹنگ کے اصولوں پر کاربند ہے۔ ہم اپنے قارئین کو دنیا بھر کی تصدیق شدہ خبریں فراہم کرتے ہیں۔",
    verifiedBy: "تصدیق شدہ ڈیجیٹل ذرائع • بہاولپور • پاکستان",
    privacy: "رازداری",
    editorial: "ادارتی بورڈ",
    tips: "خبر کی اطلاع",
    welcome: "بہاولپور ٹائمز میں خوش آمدید",
    keyRequired: "اعلی معیار کی خبروں اور تصاویر کے لیے، براہ کرم اپنا گوگل جیمنی API کی (API Key) منتخب کریں۔",
    connectBtn: "جیمنی سے جڑیں",
    billingInfo: "بلنگ کی معلومات کے لیے ai.google.dev/gemini-api/docs/billing ملاحظہ کریں۔"
  };

  if (isCheckingKey) {
    return (
      <div className="min-h-screen bg-[#fcfcf9] flex items-center justify-center p-8">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!hasApiKey) {
    return (
      <div className="min-h-screen bg-[#fcfcf9] flex items-center justify-center p-4 urdu-font" dir="rtl">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl border border-slate-100 text-center flex flex-col items-center">
          <Logo className="h-20 mb-8" />
          <h1 className="text-2xl font-bold text-slate-900 mb-4">{t.welcome}</h1>
          <p className="text-slate-600 mb-8 leading-loose">{t.keyRequired}</p>
          <button 
            onClick={handleSelectKey}
            className="w-full bg-[#110459] text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-all shadow-lg active:scale-95 mb-4"
          >
            {t.connectBtn}
          </button>
          <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
            {t.billingInfo}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfcf9] flex flex-col urdu-font" dir="rtl">
      <PrivacyPolicy isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
      
      {selectedArticle && (
        <NewsDetailModal 
          article={selectedArticle} 
          onClose={() => setSelectedArticle(null)} 
        />
      )}
      
      <Header 
        currentDate={currentDate} 
        onDateChange={setCurrentDate} 
        lastUpdated={lastUpdated}
        articles={newsState.articles}
        liveScore={liveScore}
      />
      
      <CategoryFilter 
        activeCategory={activeCategory} 
        onCategoryChange={setActiveCategory} 
      />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full content-fade-in" key={activeCategory + currentDate}>
        <div className="border-b border-slate-900 mb-8 pb-3 flex flex-col md:flex-row justify-between items-baseline md:flex-row-reverse">
          <h2 className="serif text-xl md:text-3xl font-bold text-slate-900 pt-2">
            {activeCategory === NewsCategory.SAVED ? "محفوظ شدہ خبریں" : new Date(currentDate).toLocaleDateString('ur-PK', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </h2>
          <div className="text-slate-500 font-bold uppercase tracking-widest mt-1 md:mt-0 text-xs">
            {t.edition} {activeCategory !== NewsCategory.SAVED && `• ${activeCategory}`}
          </div>
        </div>

        {newsState.error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-8 flex items-center gap-3 shadow-sm flex-row-reverse">
            <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="font-medium text-sm">{newsState.error}</p>
            <button onClick={() => loadNews()} className="text-xs font-bold hover:underline mr-auto ml-0">{t.retry}</button>
          </div>
        )}

        {newsState.loading ? (
          <div className="flex flex-col gap-10">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8 pb-10 border-b border-slate-200 animate-pulse">
               <div className="order-2 space-y-4">
                 <div className="h-3 w-20 bg-slate-200 rounded mr-auto ml-0"></div>
                 <div className="space-y-3">
                   <div className="h-7 w-full bg-slate-300 rounded"></div>
                   <div className="h-7 w-2/3 bg-slate-300 rounded mr-auto ml-0"></div>
                 </div>
                 <div className="space-y-2 pt-2">
                   <div className="h-3 w-full bg-slate-100 rounded"></div>
                   <div className="h-3 w-full bg-slate-100 rounded"></div>
                 </div>
               </div>
               <div className="order-1 bg-slate-200 h-64 lg:h-80 rounded-sm border border-slate-100 shadow-inner"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
               {Array.from({ length: 6 }).map((_, i) => (
                <NewsCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ) : newsState.articles.length > 0 ? (
          <div className="flex flex-col gap-10">
            {featuredArticle && activeCategory !== NewsCategory.SAVED && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10 border-b border-slate-200 content-fade-in">
                <div className="lg:col-span-2 space-y-4">
                  <span className="text-blue-700 font-bold uppercase text-xs">{t.lead}</span>
                  <button onClick={() => setSelectedArticle(featuredArticle)} className="block text-right w-full">
                    <h1 className="serif font-black text-slate-900 leading-tight text-3xl md:text-4xl mb-3 text-right">
                      {featuredArticle.headline}
                    </h1>
                  </button>
                  <p className="text-slate-600 leading-relaxed font-light text-lg">
                    {featuredArticle.summary}
                  </p>
                  <div className="flex gap-4 pt-4 flex-row-reverse items-center justify-between">
                     <button 
                        onClick={() => setSelectedArticle(featuredArticle)}
                        className="text-[14px] font-bold text-blue-600 hover:text-blue-800 transition-colors"
                     >
                       {t.seeDetail}
                     </button>
                     <button 
                        onClick={() => toggleBookmark(featuredArticle)}
                        className={`p-2 rounded-full transition-all ${bookmarks.find(b => b.id === featuredArticle.id) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400 hover:text-slate-600'}`}
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
                        </svg>
                      </button>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedArticle(featuredArticle)}
                  className="bg-slate-100 h-64 lg:h-80 rounded-sm flex items-center justify-center relative overflow-hidden group border border-slate-200 shadow-inner"
                >
                   {isImgGenerating ? (
                      <div className="flex flex-col items-center justify-center h-full w-full bg-slate-50">
                         <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                         <span className="text-slate-400 font-bold text-xs uppercase">{t.generating}</span>
                      </div>
                   ) : featuredImageUrl ? (
                     <img 
                        src={featuredImageUrl} 
                        alt="News Photo" 
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                     />
                   ) : (
                     <div className="absolute inset-0 bg-gradient-to-tr from-slate-200 to-white flex items-center justify-center">
                        <span className="text-slate-400 font-bold text-lg uppercase text-center px-6">
                          بہاولپور ٹائمز
                        </span>
                     </div>
                   )}
                   <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-2 py-1 text-[10px] font-bold text-slate-600 uppercase rounded shadow-sm">{t.pressPhoto}</div>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 content-fade-in">
              {(activeCategory === NewsCategory.SAVED ? newsState.articles : remainingArticles).map((article) => (
                <NewsCard 
                  key={article.id} 
                  article={article} 
                  onSeeDetail={setSelectedArticle}
                  isBookmarked={!!bookmarks.find(b => b.id === article.id)}
                  onToggleBookmark={() => toggleBookmark(article)}
                />
              ))}
            </div>
          </div>
        ) : null}

        {!newsState.loading && newsState.articles.length === 0 && !newsState.error && (
          <div className="text-center py-24 border-2 border-dashed border-slate-200 rounded-lg content-fade-in">
            <h3 className="serif text-2xl font-bold text-slate-900 mb-2">{t.archiveQuiet}</h3>
            <p className="text-slate-500 text-sm">{t.noNews}</p>
          </div>
        )}
      </main>

      <footer className="bg-slate-900 text-slate-300 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex justify-center mb-6 opacity-80 hover:opacity-100 transition-opacity">
            <Logo className="h-10 brightness-0 invert" />
          </div>
          <p className="text-sm md:text-base max-w-2xl mx-auto text-slate-400 mb-8 leading-loose px-4">
            {t.footerText}
          </p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-10 text-xs font-bold uppercase tracking-widest text-slate-500 flex-row-reverse">
            <button 
              onClick={(e) => { e.preventDefault(); setIsPrivacyOpen(true); }}
              className="hover:text-white transition-colors uppercase border-b border-transparent hover:border-slate-500"
            >
              {t.privacy}
            </button>
            <a href="#" className="hover:text-white transition-colors uppercase border-b border-transparent hover:border-slate-500">{t.editorial}</a>
            <a href="#" className="hover:text-white transition-colors uppercase border-b border-transparent hover:border-slate-500">{t.tips}</a>
          </div>
          <div className="mt-10 h-px bg-slate-800 w-full max-w-xs mx-auto mb-6"></div>
          <p className="text-[12px] text-slate-600 font-bold tracking-normal uppercase px-4">
            {t.verifiedBy}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
