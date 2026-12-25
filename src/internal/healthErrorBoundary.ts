import { toHealthError } from "./healthErrorMapping";

// oxlint-disable-next-line quality/no-unknown-returns -- stands for every method of the wrapped API, whose results share no type
type AnyFunction = (...args: Array<unknown>) => unknown;

function isFunction(value: unknown): value is AnyFunction {
  return typeof value === "function";
}

function isPromise(value: unknown): value is Promise<unknown> {
  return typeof value === "object" && value !== null && "then" in value && isFunction(value.then);
}

function rethrowAsHealthError(error: unknown): never {
  throw toHealthError(error);
}

function withHealthError(run: AnyFunction): AnyFunction {
  return (...args) => {
    try {
      const result = run(...args);

      return isPromise(result) ? result.catch(rethrowAsHealthError) : result;
    } catch (error) {
      return rethrowAsHealthError(error);
    }
  };
}

/** Makes every method and getter of `api` fail with a HealthError only. */
export function withHealthErrors<Api extends object>(api: Api): Api {
  // Reads descriptors rather than values, because reading a getter would call the native module.
  for (const [name, descriptor] of Object.entries(Object.getOwnPropertyDescriptors(api))) {
    const value: unknown = descriptor.value;

    if (isFunction(value)) {
      Object.defineProperty(api, name, { ...descriptor, value: withHealthError(value) });
    } else if (descriptor.get !== undefined) {
      Object.defineProperty(api, name, {
        ...descriptor,
        get: withHealthError(() => descriptor.get?.call(api)),
      });
    }
  }

  return api;
}
