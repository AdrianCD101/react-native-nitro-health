import { createFromSource } from "fumadocs-core/search/server";

import { source } from "@/lib/source";

export const revalidate = false;

// Exported at build time as one static index; the search dialog loads it in the browser.
export const { staticGET: GET } = createFromSource(source, {
  language: "english",
});
