import Link from "next/link";

import { repoUrl } from "@/lib/shared";

const install = "bun add react-native-nitro-health react-native-nitro-modules";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Apple HealthKit and Health Connect in one React Native API
      </h1>
      <p className="text-lg text-pretty text-fd-muted-foreground">
        Read, write and sync steps, heart rate, sleep, workouts, nutrition and 19 other data types
        with the same typed methods on both platforms. Built on Nitro Modules, with Swift on iOS and
        Kotlin on Android.
      </p>
      <pre className="overflow-x-auto rounded-lg border bg-fd-card px-4 py-3 font-mono text-sm">
        <code>{install}</code>
      </pre>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/docs"
          className="inline-flex h-10 items-center rounded-md bg-fd-primary px-4 text-sm font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/90"
        >
          Read the docs
        </Link>
        <a
          href={repoUrl}
          className="inline-flex h-10 items-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          GitHub
        </a>
      </div>
    </main>
  );
}
