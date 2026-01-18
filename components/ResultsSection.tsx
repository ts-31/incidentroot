"use client";

import React from 'react';

const ResultsSection: React.FC = () => {
  return (
    <section className="flex-1 bg-[#0d161a] p-6 lg:p-8 overflow-y-auto relative">
      <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#315a68 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
      <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 z-10 relative">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <h3 className="text-xl font-bold text-white flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">analytics</span>
            Analysis Results
          </h3>
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-panel p-5 rounded-xl border-l-4 border-l-primary relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-40 transition-opacity">
              <span className="material-symbols-outlined text-4xl">bug_report</span>
            </div>
            <h4 className="text-gray-400 text-xs font-mono uppercase tracking-widest mb-2">Root Cause</h4>
            <p className="text-lg font-bold text-white leading-tight">Memory Leak in Image Processing Worker</p>
            <p className="text-sm text-gray-400 mt-2">Detected continuous heap growth preceding crash.</p>
          </div>
          <div className="flex flex-col gap-4">
            <div className="glass-panel p-4 rounded-xl flex items-center justify-between border border-white/5">
              <div>
                <h4 className="text-gray-400 text-xs font-mono uppercase tracking-widest mb-1">Severity</h4>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded bg-critical/20 text-critical border border-critical/30 text-xs font-bold font-mono shadow-neon-red">P0 - CRITICAL</span>
                </div>
              </div>
              <span className="material-symbols-outlined text-critical/50 text-3xl">warning</span>
            </div>
            <div className="glass-panel p-4 rounded-xl flex items-center justify-between border border-white/5">
              <div>
                <h4 className="text-gray-400 text-xs font-mono uppercase tracking-widest mb-1">Affected Service</h4>
                <p className="text-white font-mono text-sm">worker-node-v4</p>
              </div>
              <span className="material-symbols-outlined text-primary/50 text-3xl">dns</span>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <h4 className="text-primary text-sm font-mono font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-lg">build_circle</span>
            Remediation Plan
          </h4>
          <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
            <div className="divide-y divide-white/10">
              <div className="p-4 hover:bg-white/5 transition-colors flex gap-4">
                <div className="font-mono text-primary font-bold">01</div>
                <div className="flex-1">
                  <p className="text-white font-medium mb-1">Restart worker pod immediately</p>
                  <code className="block bg-black/30 p-2 rounded text-xs font-mono text-gray-300 mt-2 border border-white/5">kubectl rollout restart deployment/image-worker</code>
                </div>
              </div>
              <div className="p-4 hover:bg-white/5 transition-colors flex gap-4">
                <div className="font-mono text-primary font-bold">02</div>
                <div className="flex-1">
                  <p className="text-white font-medium mb-1">Rollback recent commit</p>
                  <p className="text-sm text-gray-400">Revert commit <span className="text-white font-mono bg-white/10 px-1 rounded">8f3a2b</span> which introduced the new sharp.js library version.</p>
                </div>
              </div>
              <div className="p-4 hover:bg-white/5 transition-colors flex gap-4">
                <div className="font-mono text-primary font-bold">03</div>
                <div className="flex-1">
                  <p className="text-white font-medium mb-1">Monitor heap usage</p>
                  <p className="text-sm text-gray-400">Ensure memory usage stabilizes below 80% threshold.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-white font-bold text-lg">Postmortem Report</h4>
            <button className="text-primary hover:text-white border border-primary/30 hover:border-primary/80 hover:bg-primary/10 px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">auto_fix_high</span>
              Generate Draft
            </button>
          </div>
          <div className="bg-[#0b1418] rounded-xl border border-white/5 p-5 relative group">
            <div className="absolute top-3 right-3 flex gap-2">
              <button className="p-1.5 hover:bg-white/10 rounded text-gray-500 hover:text-white transition-colors" title="Copy Markdown">
                <span className="material-symbols-outlined text-sm">content_copy</span>
              </button>
              <button className="p-1.5 hover:bg-white/10 rounded text-gray-500 hover:text-white transition-colors" title="Expand">
                <span className="material-symbols-outlined text-sm">open_in_full</span>
              </button>
            </div>
            <div className="font-mono text-sm text-gray-400 opacity-60">
              # Incident Postmortem: Memory Leak<br />
              **Date:** Oct 27, 2023<br />
              **Severity:** P0<br /><br />
              ## Summary<br />
              At 10:00 UTC, the image processing service experienced a catastrophic failure due to...
            </div>
            <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-[#0b1418] to-transparent"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResultsSection;