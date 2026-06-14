import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "EvolveAI | Self-Improving Prompt Optimizer",
  description: "A meta-system that automatically optimizes agent and prompt configurations using evolutionary algorithms. AI building AI.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
