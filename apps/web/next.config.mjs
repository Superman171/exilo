/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@exilo/shared", "@exilo/simulation-engine"],
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js"]
    };
    return config;
  }
};

export default nextConfig;
