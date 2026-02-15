
import React from 'react';

const NewsCardSkeleton: React.FC = () => {
  return (
    <div className="border-t-2 border-slate-100 pt-6 flex flex-col h-full animate-pulse text-right urdu-font" dir="rtl">
      <div className="flex-grow">
        {/* Image Area Skeleton */}
        <div className="mb-4 bg-slate-200 aspect-square rounded-sm border border-slate-100 shadow-inner"></div>

        {/* Category and Time Skeleton */}
        <div className="flex items-center justify-between mb-4 flex-row-reverse">
          <div className="h-2 w-16 bg-slate-200 rounded"></div>
          <div className="h-2 w-12 bg-slate-200 rounded"></div>
        </div>
        
        {/* Headline Skeleton */}
        <div className="space-y-3 mb-5">
          <div className="h-5 w-full bg-slate-300 rounded"></div>
          <div className="h-5 w-4/5 bg-slate-300 rounded mr-0 ml-auto"></div>
        </div>
        
        {/* Summary Skeleton */}
        <div className="space-y-2 mb-6">
          <div className="h-3 w-full bg-slate-100 rounded"></div>
          <div className="h-3 w-full bg-slate-100 rounded"></div>
          <div className="h-3 w-2/3 bg-slate-100 rounded mr-0 ml-auto"></div>
        </div>
      </div>
      
      {/* Sources Skeleton */}
      <div className="mt-auto border-t border-slate-50 pt-4 flex gap-4 flex-row-reverse">
        <div className="h-2 w-12 bg-slate-200 rounded"></div>
        <div className="h-2 w-16 bg-slate-200 rounded"></div>
      </div>
    </div>
  );
};

export default NewsCardSkeleton;
