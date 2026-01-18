import type { Metadata } from "next";
import { Space_Grotesk, Fira_Code } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    variable: "--font-space-grotesk",
});

const firaCode = Fira_Code({
    subsets: ["latin"],
    variable: "--font-fira-code",
});

export const metadata: Metadata = {
    title: "IncidentRoot Professional Dashboard",
    description: "AI Incident Copilot",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <head>
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
                />
            </head>
            <body
                className={`${spaceGrotesk.variable} ${firaCode.variable} antialiased relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-white overflow-x-hidden selection:bg-primary selection:text-white`}
            >
                <div id="root" className="flex flex-col h-screen w-full">
                    {children}
                </div>
            </body>
        </html>
    );
}
