import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";
import containerQueries from "@tailwindcss/container-queries";

const config: Config = {
    content: [
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#0db9f2",
                "background-light": "#f5f8f8",
                "background-dark": "#101e23",
                "surface-dark": "#182d34",
                "neon-accent": "#0db9f2",
                "critical": "#ef4444",
            },
            fontFamily: {
                "display": ["var(--font-space-grotesk)", "sans-serif"],
                "mono": ["var(--font-fira-code)", "monospace"],
            },
            boxShadow: {
                'neon': '0 0 10px rgba(13, 185, 242, 0.5), 0 0 20px rgba(13, 185, 242, 0.3)',
                'neon-sm': '0 0 5px rgba(13, 185, 242, 0.5)',
                'neon-red': '0 0 10px rgba(239, 68, 68, 0.5)',
            },
        },
    },
    plugins: [
        forms,
        containerQueries,
    ],
};

export default config;
