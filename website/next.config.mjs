import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

// GitHub Pages serves the site under /react-native-nitro-health. The docs workflow sets
// PAGES_BASE_PATH; `bun run dev` serves from the root.
const basePath = process.env.PAGES_BASE_PATH ?? "";

/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  basePath,
  // Every page exports as <route>/index.html, which GitHub Pages serves without a rewrite.
  trailingSlash: true,
  images: { unoptimized: true },
  // Plain fetches (search, markdown copy) do not get Next's basePath, so they read it from here.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  reactStrictMode: true,
};

export default withMDX(config);
