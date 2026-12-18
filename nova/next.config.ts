import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Only the founder page needs isolation for threaded local voice inference.
  async headers() {
    return [{source:'/founder',headers:[
      {key:'Cross-Origin-Opener-Policy',value:'same-origin'},
      {key:'Cross-Origin-Embedder-Policy',value:'credentialless'},
    ]}];
  },
  serverExternalPackages: ['espeak-ng'],
  outputFileTracingIncludes: {'/api/factory/free-voice': ['./node_modules/espeak-ng/dist/**/*']},
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;


