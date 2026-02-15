
import React from 'react';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "h-12" }) => {
  return (
    <div className={`flex items-center gap-2 md:gap-4 ${className} flex-row-reverse`}>
      {/* Bahawalpur Heritage Inspired Icon */}
      <svg 
        viewBox="0 0 100 100" 
        className="h-full w-auto filter drop-shadow-md flex-shrink-0" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="35" y="75" width="30" height="20" fill="#0f172a" />
        <rect x="42" y="35" width="16" height="40" fill="#334155" />
        <path d="M50 8 L80 35 H20 L50 8Z" fill="#947a3e" />
        <circle cx="50" cy="50" r="7" fill="white" stroke="#0f172a" strokeWidth="2" />
        <path d="M50 50 V46 M50 50 L54 50" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="38" y="30" width="24" height="4" fill="#b59d5c" />
      </svg>
      
      <div className="flex flex-col leading-none pt-2">
        <span 
          className="urdu-font text-2xl md:text-3xl lg:text-4xl font-bold tracking-normal"
          style={{ color: '#110459' }}
        >
          بہاولپور ٹائمز
        </span>
      </div>
    </div>
  );
};

export default Logo;
