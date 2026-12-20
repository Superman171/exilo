/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@skillforge/shared", "@skillforge/simulation-engine"],
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js"]
    };
    return config;
  }
};

export default nextConfig;
