"use client";

import { useState } from "react";
import Header from "../components/Header";
import InputSection from "../components/InputSection";
import ResultsSection from "../components/ResultsSection";

export interface AnalysisResult {
    bug_report: {
        root_cause: string;
        summary: string;
    };
    severity: {
        level: string;
        label: string;
    };
    affected_service: string;
    remediation_plan: {
        step: number;
        title: string;
        command: string;
    }[];
    postmortem: {
        title: string;
        markdown: string;
    };
}

export default function Home() {
    const [logs, setLogs] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAnalyze = async () => {
        if (!logs && !image) {
            setError("Please provide logs or an image to analyze.");
            return;
        }

        setIsAnalyzing(true);
        setError(null);
        setResult(null);

        try {
            const formData = new FormData();
            if (logs) formData.append("logs", logs);
            if (image) formData.append("image", image);

            const response = await fetch("/api/analyze", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to analyze incident.");
            }

            const data = await response.json();
            setResult(data);

            // Smooth scroll to results on success
            setTimeout(() => {
                document.getElementById("results-section")?.scrollIntoView({ behavior: "smooth" });
            }, 100);

        } catch (err: any) {
            console.error("Analysis failed:", err);
            setError(err.message || "An unexpected error occurred. Please try again.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="flex flex-col h-full w-full">
            <Header />
            <main className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
                <InputSection
                    logs={logs}
                    setLogs={setLogs}
                    setImage={setImage}
                    onAnalyze={handleAnalyze}
                    isAnalyzing={isAnalyzing}
                />
                <ResultsSection
                    result={result}
                    isAnalyzing={isAnalyzing}
                    error={error}
                />
            </main>
        </div>
    );
}
