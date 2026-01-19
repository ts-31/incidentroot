import React from "react";
import { AnalysisResult } from "../app/page";
interface ResultsSectionProps {
  result: AnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
}
const ResultsSection: React.FC<ResultsSectionProps> = ({
  result,
  isAnalyzing,
  error,
}) => {
  const [copied, setCopied] = React.useState(false);
  const rightRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = React.useState(0);
  const [isOverflowing, setIsOverflowing] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  React.useEffect(() => {
    const updateHeight = () => {
      if (rightRef.current) {
        setMaxHeight(rightRef.current.clientHeight);
      }
    };
    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, [result]);
  React.useEffect(() => {
    if (contentRef.current && maxHeight > 0) {
      setIsOverflowing(contentRef.current.scrollHeight > maxHeight);
    }
  }, [maxHeight, result]);
  const handleCopyPostmortem = async () => {
    if (!result?.postmortem?.markdown) return;
    const textToCopy = `# ${result.postmortem.title || "Incident Postmortem"}\n\n${result.postmortem.markdown}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy postmortem", err);
    }
  };
  const getSeverityStyles = (level: string) => {
    switch (level?.toUpperCase()) {
      case "P0":
        return "bg-critical/20 text-critical border-critical/30 shadow-neon-red";
      case "P1":
        return "bg-orange-500/20 text-orange-500 border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.3)]";
      case "P2":
        return "bg-yellow-500/20 text-yellow-500 border-yellow-500/30 shadow-[0_0_10px_rgba(234,179,8,0.3)]";
      case "P3":
        return "bg-green-500/20 text-green-500 border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.3)]";
      default:
        return "bg-gray-500/20 text-gray-400 border-white/10";
    }
  };
  const getSeverityIcon = (level: string) => {
    switch (level?.toUpperCase()) {
      case "P0":
      case "P1":
        return (
          <span className="material-symbols-outlined text-critical/50 text-3xl">
            warning
          </span>
        );
      case "P2":
        return (
          <span className="material-symbols-outlined text-yellow-500/50 text-3xl">
            info
          </span>
        );
      case "P3":
        return (
          <span className="material-symbols-outlined text-green-500/50 text-3xl">
            check_circle
          </span>
        );
      default:
        return (
          <span className="material-symbols-outlined text-primary/50 text-3xl">
            analytics
          </span>
        );
    }
  };
  return (
    <section
      id="results-section"
      className="flex-1 bg-[#0d161a] p-6 lg:p-8 overflow-y-auto relative min-h-[50vh]"
    >
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#315a68 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      ></div>
      <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 z-10 relative">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <h3 className="text-xl font-bold text-white flex items-center gap-3">
            <span className="material-symbols-outlined text-primary">
              analytics
            </span>
            Analysis Results
          </h3>
          {isAnalyzing && (
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
          )}
        </div>
        {isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-20 animate-pulse">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
            <p className="text-primary font-mono text-sm tracking-widest uppercase">
              Analyzing System State...
            </p>
          </div>
        )}
        {error && (
          <div className="glass-panel p-6 rounded-xl border border-critical/50 bg-critical/5 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex items-start gap-4">
              <span className="material-symbols-outlined text-critical">
                error
              </span>
              <div>
                <h4 className="text-white font-bold mb-1">Analysis Error</h4>
                <p className="text-gray-400 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}
        {!isAnalyzing && !result && !error && (
          <div className="flex flex-col items-center justify-center py-20 opacity-30">
            <span className="material-symbols-outlined text-6xl mb-4">
              query_stats
            </span>
            <p className="text-gray-400">
              Ready to analyze. Submit logs or a screenshot on the left.
            </p>
          </div>
        )}
        {result && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-panel p-5 rounded-xl border-l-4 border-l-primary relative group">
                <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-40 transition-opacity">
                  <span className="material-symbols-outlined text-4xl">
                    bug_report
                  </span>
                </div>
                <h4 className="text-gray-400 text-xs font-mono uppercase tracking-widest mb-2">
                  Root Cause
                </h4>
                <div className="relative">
                  <div
                    ref={contentRef}
                    className={`${!expanded ? "overflow-hidden pb-10" : ""}`}
                    style={{ maxHeight: expanded ? "none" : `${maxHeight}px` }}
                  >
                    <p className="text-lg font-bold text-white leading-tight">
                      {result.bug_report.root_cause}
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                      {result.bug_report.summary}
                    </p>
                  </div>

                  {!expanded && isOverflowing && (
                    <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#0d161a] to-transparent flex justify-center items-end pb-1">
                      <button
                        className="text-primary text-xs underline mt-2"
                        onClick={() => setExpanded(true)}
                      >
                        more
                      </button>
                    </div>
                  )}
                </div>
                {expanded && (
                  <div className="flex justify-center mt-2">
                    <button
                      className="text-primary text-xs underline"
                      onClick={() => setExpanded(false)}
                    >
                      less
                    </button>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-4" ref={rightRef}>
                <div className="glass-panel p-4 rounded-xl flex items-center justify-between border border-white/5">
                  <div>
                    <h4 className="text-gray-400 text-xs font-mono uppercase tracking-widest mb-1">
                      Severity
                    </h4>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded border text-xs font-bold font-mono ${getSeverityStyles(result.severity.level)}`}
                      >
                        {result.severity.level} - {result.severity.label}
                      </span>
                    </div>
                  </div>
                  {getSeverityIcon(result.severity.level)}
                </div>
                <div className="glass-panel p-4 rounded-xl flex items-center justify-between border border-white/5">
                  <div>
                    <h4 className="text-gray-400 text-xs font-mono uppercase tracking-widest mb-1">
                      Affected Service
                    </h4>
                    <p className="text-white font-mono text-sm">
                      {result.affected_service || "N/A"}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-primary/50 text-3xl">
                    dns
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <h4 className="text-primary text-sm font-mono font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">
                  build_circle
                </span>
                Remediation Plan
              </h4>
              <div className="glass-panel rounded-xl overflow-hidden border border-white/10">
                <div className="divide-y divide-white/10">
                  {result.remediation_plan.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-4 hover:bg-white/5 transition-colors flex gap-4"
                    >
                      <div className="font-mono text-primary font-bold">
                        {(idx + 1).toString().padStart(2, "0")}
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium mb-1">
                          {step.title}
                        </p>
                        {step.command && (
                          <code className="block bg-black/30 p-2 rounded text-xs font-mono text-gray-300 mt-2 border border-white/5 break-all">
                            {step.command}
                          </code>
                        )}
                      </div>
                    </div>
                  ))}
                  {result.remediation_plan.length === 0 && (
                    <div className="p-4 text-gray-500 italic text-sm text-center">
                      No remediation steps identified.
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-white font-bold text-lg">
                  {result.postmortem.title || "Postmortem Report"}
                </h4>
                <button
                  onClick={handleCopyPostmortem}
                  className={`min-w-[140px] text-primary hover:text-white border border-primary/30 hover:border-primary/80 hover:bg-primary/10 px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${copied ? "shadow-[0_0_12px_rgba(34,197,94,0.4)] border-green-500/50 text-green-400" : ""}`}
                >
                  <span className="material-symbols-outlined text-lg">
                    {copied ? "check_circle" : "content_copy"}
                  </span>
                  <span className="whitespace-nowrap">
                    {copied ? "Copied" : "Copy Report"}
                  </span>
                </button>
              </div>
              <div className="bg-[#0b1418] rounded-xl border border-white/5 p-5 relative group">
                <div className="prose prose-invert prose-sm max-w-none text-gray-300 font-normal leading-relaxed overflow-x-auto">
                  {/* Simple markdown placeholder rendering */}
                  {result.postmortem.markdown.split("\n").map((line, i) => (
                    <React.Fragment key={i}>
                      {line.startsWith("#") ? (
                        <h1 className="text-white font-bold mt-4 mb-2">
                          {line.replace(/^#+\s/, "")}
                        </h1>
                      ) : line.startsWith("**") ? (
                        <p className="mb-2">
                          <strong>{line.replace(/\*\*/g, "")}</strong>
                        </p>
                      ) : (
                        <p className="mb-1">{line}</p>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-[#0b1418] to-transparent pointer-events-none"></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
export default ResultsSection;
