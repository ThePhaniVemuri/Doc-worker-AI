import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Empty turbopack config silences the warning and enables Turbopack properly
  turbopack: {},

  // Tell Next.js not to bundle pdfjs-dist — let Node.js require it at runtime
  serverExternalPackages: ["pdfjs-dist"],
};

export default nextConfig;