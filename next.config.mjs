/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // SETU frontend consumes Dev's backend contracts. When the real API lives on a
  // different origin during integration, set NEXT_PUBLIC_API_BASE_URL and (optionally)
  // proxy through rewrites here so the client keeps calling same-origin /api/* paths.
  async rewrites() {
    const apiBase = process.env.SETU_API_PROXY_TARGET;
    if (!apiBase) return [];
    return [
      {
        source: "/api/:path*",
        destination: `${apiBase}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
