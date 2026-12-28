export const appName = "react-native-nitro-health";
export const docsRoute = "/docs";

// Next adds its basePath to links and router pushes, not to plain fetches. See next.config.mjs.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const gitConfig = {
  user: "AdrianCD101",
  repo: "react-native-nitro-health",
  branch: "main",
};

export const repoUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
