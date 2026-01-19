import React, { useRef, useState, useEffect, useTransition } from "react";
interface InputSectionProps {
  logs: string;
  setLogs: (logs: string) => void;
  setImage: (file: File | null) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}
type Sample = {
  id: string;
  logPath: string;
  imgPath: string;
  label?: string;
};
const SAMPLES: Sample[] = [
  {
    id: "crashloopbackoff",
    label: "CrashLoopBackOff — data-sync",
    logPath: "/samples/crashloopbackoff_data-sync_spawn-eacces.log",
    imgPath: "/samples/crashloopbackoff_data-sync_spawn-eacces.png",
  },
  {
    id: "db-conn",
    label: "DB Conn Refused — payments-service",
    logPath: "/samples/db-connection-failure_payments-service_econnrefused.log",
    imgPath: "/samples/db-connection-failure_payments-service_econnrefused.png",
  },
  {
    id: "deploy-500",
    label: "Deploy Regression — frontend-api 500 spike",
    logPath: "/samples/deployment-regression_frontend-api_500-spike.log",
    imgPath: "/samples/deployment-regression_frontend-api_500-spike.png",
  },
  {
    id: "oom",
    label: "OOM Crash — worker-processor",
    logPath: "/samples/oom-crash_worker-processor_heap-out-of-memory.log",
    imgPath: "/samples/oom-crash_worker-processor_heap-out-of-memory.png",
  },
  {
    id: "redis-evict",
    label: "Redis LRU Eviction — cache-service",
    logPath: "/samples/redis-lru-eviction_cache-service_latency-eviction.log",
    imgPath: "/samples/redis-lru-eviction_cache-service_latency-eviction.png",
  },
  {
    id: "ssl-expiry",
    label: "SSL Expiry — auth-proxy",
    logPath: "/samples/ssl-expiry_auth-proxy_cert-expired.log",
    imgPath: "/samples/ssl-expiry_auth-proxy_cert-expired.png",
  },
];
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
  const [loadingSample, setLoadingSample] = useState(false);
  const [currentSampleIndex, setCurrentSampleIndex] = useState<number | null>(
    null,
  );
  const [showFullImage, setShowFullImage] = useState(false);
  // useTransition keeps UI responsive while we set large states (logs)
  const [isPending, startTransition] = useTransition();
  // --- Helper: load a random sample
  const loadRandomSample = async () => {
    // Prevent action if already loading or analyzing
    if (loadingSample || isAnalyzing || isPending) return;
    const idx = Math.floor(Math.random() * SAMPLES.length);
    await loadSample(idx);
  };
  // --- Load sample by index (internal)
  const loadSample = async (index: number) => {
    try {
      setLoadingSample(true);
      // clear existing input non-blocking
      startTransition(() => {
        setImage(null);
        setImageName(null);
        setImagePreview(null);
        setLogs("");
        setCurrentSampleIndex(null);
      });
      const sample = SAMPLES[index];
      // fetch log text and image in parallel
      const [logResp, imgResp] = await Promise.all([
        fetch(sample.logPath),
        fetch(sample.imgPath),
      ]);
      if (!logResp.ok) throw new Error(`Failed to load log: ${sample.logPath}`);
      if (!imgResp.ok)
        throw new Error(`Failed to load image: ${sample.imgPath}`);
      const [logText, imgBlob] = await Promise.all([
        logResp.text(),
        imgResp.blob(),
      ]);
      const ext = (sample.imgPath.split(".").pop() || "png").toLowerCase();
      const filename = `${sample.id}.${ext}`;
      const file = new File([imgBlob], filename, {
        type: imgBlob.type || "image/png",
      });
      const objectUrl = URL.createObjectURL(file);
      // apply the new states in a non-blocking transition so React remains responsive
      startTransition(() => {
        setLogs(logText);
        setImage(file);
        setImageName(filename);
        setImagePreview(objectUrl);
        setCurrentSampleIndex(index);
      });
    } catch (err) {
      console.error("Sample load failed:", err);
      // keep alert minimal to avoid layout reflow
      window.alert(
        "Failed to load sample. Ensure sample files exist in /public/samples/",
      );
    } finally {
      // small graceful delay so animation feels smoother (no UI jank)
      setTimeout(() => setLoadingSample(false), 200);
    }
  };
  // --- File input change handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    startTransition(() => {
      setImage(file);
      setImageName(file.name);
    });
    const reader = new FileReader();
    reader.onloadend = () => {
      // smooth fade by using requestAnimationFrame
      requestAnimationFrame(() => {
        setImagePreview(reader.result as string);
      });
    };
    reader.readAsDataURL(file);
  };
  const handleRemoveImage = () => {
    startTransition(() => {
      setImage(null);
      setImagePreview(null);
      setImageName(null);
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setCurrentSampleIndex(null);
  };
  // Clean up object URL when preview changes/unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imagePreview]);
  // textarea skeleton overlay classes
  const skeletonVisible = loadingSample || isPending;
  return (
    <section className="flex-1 flex flex-col p-6 lg:p-8 border-r border-primary/10 overflow-y-auto min-w-[350px] relative">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_left,_rgba(13,185,242,0.02),_transparent_40%)] pointer-events-none" />
      <div className="flex flex-col gap-4 max-w-2xl mx-auto w-full z-10">
        {/* HEADER with single sample button on top */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <span>Incident Analysis</span>
              {/* sample label intentionally removed to avoid displaying it */}
            </h1>
            <p className="text-gray-400 text-sm">
              Paste your raw server logs or upload a screenshot to identify the
              root cause. Use sample data for a quick demo.
            </p>
          </div>
          {/* SINGLE BUTTON: Use Sample (fixed width to avoid layout shift) */}
          <div className="flex items-center gap-2">
            <button
              onClick={loadRandomSample}
              disabled={loadingSample || isAnalyzing || isPending}
              // keep button width stable: use min-w and reserve icon space
              className="relative inline-flex items-center justify-center min-w-[120px] px-3 py-2 rounded-lg bg-white/5 hover:bg-white/6 border border-white/10 text-gray-200 transition"
              title="Load a random sample log + image"
            >
              {/* left slot: spinner or icon (kept width) */}
              <span className="flex items-center justify-center w-5 h-5 mr-2">
                {loadingSample ? (
                  <span className="w-4 h-4 rounded-full border-2 border-t-primary animate-spin" />
                ) : (
                  <span className="material-symbols-outlined text-sm">
                    auto_fix_high
                  </span>
                )}
              </span>
              {/* Label remains constant to prevent width change */}
              <span className="font-medium text-sm select-none">
                Use Sample
              </span>
            </button>
          </div>
        </div>
        {/* LOG INPUT */}
        <div className="glass-panel p-1 rounded-xl shadow-lg border border-primary/20 relative">
          <div className="bg-[#0b1418] rounded-lg p-4 flex flex-col h-[42vh] lg:h-[300px] relative">
            <div className="flex justify-between items-center mb-3">
              <label className="text-primary text-xs font-mono uppercase tracking-widest font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">code</span>
                Input Logs
              </label>
              <button
                onClick={() => startTransition(() => setLogs(""))}
                className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                aria-label="Clear logs"
              >
                <span className="material-symbols-outlined text-sm">
                  delete
                </span>
                Clear
              </button>
            </div>
            {/* textarea wrapper to support skeleton overlay */}
            <div className="relative flex-1">
              <textarea
                className={`terminal-input w-full h-full resize-none bg-transparent text-gray-300 focus:outline-none text-sm transition-opacity duration-300 ${skeletonVisible ? "opacity-40" : "opacity-100"}`}
                placeholder={`> Paste production logs here...
> [ERROR] Connection refused...`}
                spellCheck={false}
                value={logs}
                onChange={(e) => setLogs(e.target.value)}
              />
              {/* skeleton overlay when loading sample */}
              {skeletonVisible && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full border-4 border-t-primary animate-spin" />
                  </div>
                </div>
              )}
            </div>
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
                  className="w-full h-full object-cover rounded-md border border-primary/30 transition-opacity duration-400 ease-out cursor-pointer"
                  style={{ opacity: imagePreview ? 1 : 0 }}
                  onClick={() => setShowFullImage(true)}
                />
                <span className="absolute bottom-0 left-0 bg-black/70 text-white text-xs px-1 rounded opacity-0 group-hover:opacity-100 transition pointer-events-none">
                  View Img
                </span>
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
            disabled={isAnalyzing || loadingSample || isPending}
            className={`bg-primary hover:bg-[#3bc7f5] text-black font-bold py-3 px-6 rounded-lg shadow-neon transition-all flex items-center gap-2 ${isAnalyzing || loadingSample || isPending ? "opacity-50 cursor-not-allowed" : ""}`}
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
      {showFullImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setShowFullImage(false)}
        >
          <img
            src={imagePreview}
            alt={imageName ?? "uploaded"}
            className="max-w-[90%] max-h-[90%] object-contain"
          />
        </div>
      )}
    </section>
  );
};
export default InputSection;
