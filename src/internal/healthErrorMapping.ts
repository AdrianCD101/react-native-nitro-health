import { HealthError } from "../HealthError";
import type { HealthErrorCode } from "../HealthError";

const HEALTH_ERROR_CODES = {
  "invalid-argument": true,
  unsupported: true,
  "permission-required": true,
  unavailable: true,
  "not-in-foreground": true,
  "invalid-cursor": true,
  "invalid-changes-token": true,
  "not-found": true,
  "platform-error": true,
  internal: true,
} satisfies Record<HealthErrorCode, true>;

const CODE_TAG = /\[NitroHealth:([a-z-]+)\]\s*/;
// Nitro adds this to errors thrown before the native method returns its promise.
const NITRO_METHOD_PREFIX = /^NitroHealth\.\w+(?:\(\.\.\.\))?: /;
const NS_ERROR_DESCRIPTION = /^Error Domain=\S+ Code=-?\d+ "([\s\S]*?)"(?: UserInfo=|$)/;
const JAVA_CLASS_PREFIX = /^[\w$]+(?:\.[\w$]+)+: /;
// On Android the text is the whole printed stack trace, not only the exception's message.
const JAVA_STACK_TRACE = /\n(?:\s+at |Caused by: )[\s\S]*$/;

function isHealthErrorCode(value: string): value is HealthErrorCode {
  return Object.keys(HEALTH_ERROR_CODES).includes(value);
}

function errorText(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return String(error);
}

function unwrapPlatformText(text: string): string {
  const platformText = text.replace(NITRO_METHOD_PREFIX, "");
  const description = NS_ERROR_DESCRIPTION.exec(platformText)?.[1];

  if (description !== undefined && description !== "(null)") {
    return description;
  }

  return platformText.replace(JAVA_STACK_TRACE, "").replace(JAVA_CLASS_PREFIX, "");
}

export function toHealthError(error: unknown): HealthError {
  if (error instanceof HealthError) {
    return error;
  }

  const text = unwrapPlatformText(errorText(error));
  const tag = CODE_TAG.exec(text);
  const code = tag?.[1];

  if (tag !== null && code !== undefined && isHealthErrorCode(code)) {
    return new HealthError(code, text.slice(tag.index + tag[0].length), { cause: error });
  }

  return new HealthError("platform-error", text, { cause: error });
}
