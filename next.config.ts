import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGithubPages ? "/karthik-portfolio" : "";

const nextConfig: NextConfig = {
  ...(isGithubPages && {
    output: "export",
    basePath,
    trailingSlash: true,
  }),
  // Server routes are named `route.server.ts`. The static GitHub Pages export cannot run them,
  // so that build simply does not see the extension.
  pageExtensions: isGithubPages ? ["tsx", "ts"] : ["server.ts", "tsx", "ts"],
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: isGithubPages,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_DEPLOY_TARGET: isGithubPages ? "github-pages" : process.env.VERCEL ? "vercel" : "server",
  },
};

export default nextConfig;
