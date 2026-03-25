import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep livekit-server-sdk on the server only (not bundled to client)
  serverExternalPackages: ['livekit-server-sdk'],
  // Silence the Turbopack/webpack conflict warning in Next.js 16
  turbopack: {},
};

export default nextConfig;
