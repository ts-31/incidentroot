"use client";

import React, { useRef, useState } from "react";

interface InputSectionProps {
  logs: string;
  setLogs: (logs: string) => void;
  setImage: (file: File | null) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({
  logs,
  setLogs,
  setImage,
  onAnalyze,
  isAnalyzing,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImage(file);
    setImageName(file.name);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview(null);
    setImageName(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section className="flex-1 flex flex-col p-6 lg:p-8 border-r border-primary/10 overflow-y-auto min-w-[350px] relative">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_left,_rgba(13,185,242,0.05),_transparent_40%)] pointer-events-none" />

      <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full z-10">
        {/* HEADER */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Incident Analysis
          </h1>
          <p className="text-gray-400 text-sm">
            Paste your raw server logs or upload a screenshot to identify the
            root cause.
          </p>
        </div>

        {/* LOG INPUT */}
        <div className="glass-panel p-1 rounded-xl shadow-lg border border-primary/20">
          <div className="bg-[#0b1418] rounded-lg p-4 flex flex-col h-[42vh] lg:h-[300px]">
            <div className="flex justify-between items-center mb-3">
              <label className="text-primary text-xs font-mono uppercase tracking-widest font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">code</span>
                Input Logs
              </label>
              <button
                onClick={() => setLogs("")}
                className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">
                  delete
                </span>
                Clear
              </button>
            </div>

            <textarea
              className="terminal-input w-full flex-1 resize-none bg-transparent text-gray-300 focus:outline-none text-sm"
              placeholder={`> Paste production logs here...
> [ERROR] Connection refused...`}
              spellCheck={false}
              value={logs}
              onChange={(e) => setLogs(e.target.value)}
            />
          </div>
        </div>

        {/* ACTION BAR */}
        <div className="flex items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-3">
            {/* SMALL IMAGE PREVIEW ONLY */}
            {imagePreview && (
              <div
                className="relative w-12 h-12 shrink-0 group"
                title={imageName ?? ""}
              >
                <img
                  src={imagePreview}
                  alt={imageName ?? "uploaded"}
                  className="w-full h-full object-cover rounded-md border border-primary/30"
                />
                <button
                  onClick={handleRemoveImage}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition"
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            )}

            {/* HIDDEN FILE INPUT */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* UPLOAD BUTTON */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm px-3 py-2 rounded-lg hover:bg-white/5 border border-white/10"
            >
              <span className="material-symbols-outlined text-base">
                add_a_photo
              </span>
              Upload
            </button>
          </div>

          {/* ANALYZE BUTTON */}
          <button
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className={`bg-primary hover:bg-[#3bc7f5] text-black font-bold py-3 px-6 rounded-lg shadow-neon transition-all flex items-center gap-2 ${
              isAnalyzing ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            <span
              className={`material-symbols-outlined ${isAnalyzing ? "animate-spin" : ""}`}
            >
              {isAnalyzing ? "sync" : "smart_toy"}
            </span>
            {isAnalyzing ? "Analyzing..." : "Analyze Incident"}
          </button>
        </div>
      </div>
    </section>
  );
};

export default InputSection;
