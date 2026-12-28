import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

import { appName, repoUrl } from "./shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <span className="font-mono text-sm font-medium">{appName}</span>,
    },
    githubUrl: repoUrl,
  };
}
