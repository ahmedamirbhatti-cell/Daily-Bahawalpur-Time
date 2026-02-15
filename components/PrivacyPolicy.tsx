
import React from 'react';

interface PrivacyPolicyProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm urdu-font" dir="rtl">
      <div className="bg-white w-full max-w-2xl max-h-[80vh] overflow-hidden rounded-lg shadow-2xl flex flex-col border border-slate-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center flex-row-reverse">
          <h2 className="serif text-2xl font-bold text-slate-900 uppercase tracking-tight">رازداری کی پالیسی</h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-2"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-8 overflow-y-auto text-slate-700 leading-loose text-base space-y-6 text-right">
          <section>
            <h3 className="font-bold text-slate-900 uppercase text-sm mb-2">1. جائزہ</h3>
            <p>
              بہاولپور ٹائمز ایک مصنوعی ذہانت (AI) پر مبنی نیوز ایگریگیٹر ہے۔ ہماری سروس گوگل جیمنی ماڈلز کا استعمال کرتے ہوئے خبریں مرتب اور پیش کرتی ہے۔
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-sm mb-2">2. ڈیٹا کا مجموعہ</h3>
            <p>
              ہم آپ کی ذاتی معلومات جیسے نام، ای میل، یا فون نمبر جمع نہیں کرتے ہیں۔ یہ ایپلی کیشن صرف پڑھنے کے لیے ایک ڈیجیٹل ایڈیشن کے طور پر کام کرتی ہے۔
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-sm mb-2">3. تھرڈ پارٹی سروسز</h3>
            <p>
              ہم مواد کی تیاری کے لیے <strong>Google Gemini API</strong> کا استعمال کرتے ہیں۔ جب آپ خبریں براؤز کرتے ہیں، تو آپ کے استفسارات سے متعلق ڈیٹا گوگل کے انفراسٹرکچر کے ذریعے پروسیس کیا جاتا ہے۔
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-sm mb-2">4. کوکیز</h3>
            <p>
              یہ ایپلیکیشن آپ کے پسندیدہ ایڈیشن یا ترجیحات کو یاد رکھنے کے لیے لوکل براؤزر اسٹوریج کا استعمال کر سکتی ہے۔ ہم ٹریکنگ یا اشتہاری کوکیز استعمال نہیں کرتے ہیں۔
            </p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 uppercase text-sm mb-2">5. اے آئی مواد کی درستگی</h3>
            <p>
              اگرچہ ہم حقائق کی درستگی کے لیے گوگل سرچ کا استعمال کرتے ہیں، تاہم اے آئی کے تیار کردہ خلاصوں میں کبھی کبھار غلطیاں ہو سکتی ہیں۔ ہم قارئین کو مشورہ دیتے ہیں کہ مکمل تصدیق کے لیے خبر کے ساتھ دیے گئے "ذرائع" کے لنکس ملاحظہ کریں۔
            </p>
          </section>

          <section className="bg-slate-50 p-4 rounded border border-slate-100 italic text-slate-500 text-sm">
            بہاولپور ٹائمز کا استعمال کرتے ہوئے، آپ تسلیم کرتے ہیں کہ یہ ایک اے آئی پر مبنی صحافتی تجربہ ہے جس کا مرکز بہاولپور ریجن اور عالمی رپورٹنگ ہے۔
          </section>
        </div>

        <div className="p-6 border-t border-slate-100 text-center">
          <button 
            onClick={onClose}
            className="bg-slate-900 text-white px-8 py-2 rounded font-bold text-sm uppercase tracking-widest hover:bg-blue-700 transition-colors"
          >
            میں سمجھ گیا
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
