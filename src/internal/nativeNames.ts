// Native code keeps the camelCase names, because stored changes tokens and the iOS observer
// configuration contain them.

export function toNativeName(name: string): string {
  if (name === "asleep-rem") {
    return "asleepREM";
  }

  return name.replaceAll(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());
}

export function toPublicName(name: string): string {
  return name
    .replaceAll(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replaceAll("_", "-")
    .toLowerCase();
}

/** Explains a name from before 0.7, or returns `undefined` if `value` never was a valid one. */
export function renamedMessage(
  value: unknown,
  isPublicName: (name: string) => boolean,
): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const publicName = toPublicName(value);

  return publicName !== value && isPublicName(publicName)
    ? `'${value}' is now '${publicName}'`
    : undefined;
}
