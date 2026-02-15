
import React from 'react';
import { NewsCategory } from '../types';

interface CategoryFilterProps {
  activeCategory: NewsCategory;
  onCategoryChange: (category: NewsCategory) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ activeCategory, onCategoryChange }) => {
  const categories = Object.values(NewsCategory);

  return (
    <div className="bg-white border-b border-slate-200 overflow-x-auto no-scrollbar urdu-font" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex space-x-8 h-12 items-center flex-row-reverse space-x-reverse">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => onCategoryChange(cat)}
              className={`whitespace-nowrap h-full px-1 text-base font-medium border-b-2 transition-all duration-200 ${
                activeCategory === cat
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default CategoryFilter;
