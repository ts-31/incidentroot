"use client";

import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="flex items-center justify-between px-4 md:px-8 py-3 md:py-4 bg-[#1e1e1e] relative shrink-0 z-20 transition-all duration-300">
      <div className="flex items-center gap-3 md:gap-4 z-10 font-mono">
        <div className="relative flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-lg border border-primary/40 bg-primary/10 shadow-[0_0_15px_rgba(13,185,242,0.25)] shrink-0">
          <svg className="w-5 h-5 md:w-6 md:h-6 text-primary" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3v9m0 0l-3.5 3.5m3.5-3.5l3.5 3.5" strokeLinecap="round" strokeLinejoin="round"></path>
            <circle cx="12" cy="3" fill="currentColor" r="1.5"></circle>
            <circle cx="8.5" cy="15.5" fill="currentColor" r="1.5"></circle>
            <circle cx="15.5" cy="15.5" fill="currentColor" r="1.5"></circle>
            <rect height="18" rx="3" strokeOpacity="0.5" width="18" x="3" y="3"></rect>
          </svg>
        </div>
        <div className="flex items-baseline gap-2 md:gap-3">
          <span className="text-white text-lg md:text-xl font-bold tracking-tight drop-shadow-md">IncidentRoot</span>
          <span className="text-gray-400 text-xs md:text-sm font-medium opacity-80 hidden sm:inline-block whitespace-nowrap">— AI Incident Copilot</span>
        </div>
      </div>
      <div className="flex items-center gap-4 md:gap-8 font-mono text-[10px] md:text-xs tracking-wide z-10">
        <div className="flex items-center gap-1.5 md:gap-2 text-gray-300 whitespace-nowrap">
          <span className="text-primary shadow-[0_0_8px_rgba(13,185,242,0.8)] rounded-full animate-pulse text-[8px] md:text-[10px]">●</span>
          <span className="hidden sm:inline">AI Engine Online</span>
          <span className="sm:hidden">Online</span>
        </div>
        <div className="text-gray-400 hidden sm:block whitespace-nowrap">
          ENV: <span className="text-white">Production</span>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 h-[1px] w-full bg-gradient-to-r from-transparent via-primary to-transparent opacity-80 shadow-neon"></div>
    </header>
  );
};

export default Header;