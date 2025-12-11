import type { Metadata } from "next";
import "./globals.css";
import { CopilotProvider } from "@/components/providers/CopilotProvider";

export const metadata: Metadata = {
  title: "Debate Diaries",
  description: "AI-Powered Community Debate Platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <CopilotProvider>
          {children}
        </CopilotProvider>
      </body>
    </html>
  );
}
