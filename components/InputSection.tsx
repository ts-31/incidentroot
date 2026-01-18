"use client";

import React from 'react';

const InputSection: React.FC = () => {
  return (
    <section className="flex-1 flex flex-col p-6 lg:p-8 border-r border-primary/10 overflow-y-auto min-w-[350px] relative">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_left,_rgba(13,185,242,0.05),_transparent_40%)] pointer-events-none"></div>
      <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full z-10">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Incident Analysis</h1>
          <p className="text-gray-400 text-sm font-normal">Paste your raw server logs or upload a log file to identify the root cause.</p>
        </div>
        <div className="glass-panel p-1 rounded-xl shadow-lg border border-primary/20 flex flex-col gap-4 group transition-all duration-300 hover:border-primary/40 hover:shadow-neon-sm">
          <div className="bg-[#0b1418] rounded-lg p-4 flex flex-col h-[50vh] lg:h-[450px]">
            <div className="flex justify-between items-center mb-3">
              <label className="text-primary text-xs font-mono uppercase tracking-widest font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">code</span>
                Input Logs
              </label>
              <button className="text-xs text-gray-400 hover:text-white flex items-center gap-1 transition-colors">
                <span className="material-symbols-outlined text-sm">content_copy</span> Copy
              </button>
            </div>
            <textarea
              className="terminal-input w-full flex-1 resize-none bg-transparent text-gray-300 focus:outline-0 focus:ring-0 border-0 p-0 text-sm leading-relaxed placeholder:text-gray-700"
              placeholder={`> Paste production logs here...
> [INFO] 2023-10-27 10:00:01 Service started...
> [ERROR] Connection timed out...`}
              spellCheck={false}
            ></textarea>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <button className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm px-4 py-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 w-full sm:w-auto justify-center">
            <span className="material-symbols-outlined">upload_file</span>
            Upload Log File
          </button>
          <button className="bg-primary hover:bg-[#3bc7f5] text-background-dark font-bold py-3 px-8 rounded-lg shadow-neon hover:shadow-[0_0_20px_rgba(13,185,242,0.6)] transition-all duration-200 flex items-center gap-2 w-full sm:w-auto justify-center group">
            <span className="material-symbols-outlined group-hover:animate-pulse">smart_toy</span>
            Analyze Incident
          </button>
        </div>
      </div>
    </section>
  );
};

export default InputSection;