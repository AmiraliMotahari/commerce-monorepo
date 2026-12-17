const MAX_CAUSE_DEPTH = 8;

type ErrorRecord = {
  cause?: unknown;
};

export function* walkErrorChain(error: unknown): Generator<unknown> {
  const visited = new Set<object>();

  let current: unknown = error;

  for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth += 1) {
    if (
      (typeof current !== "object" || current === null) &&
      typeof current !== "function"
    ) {
      return;
    }

    const object = current as object;

    if (visited.has(object)) {
      return;
    }

    visited.add(object);

    yield current;

    current = (current as ErrorRecord).cause;
  }
}

export function findInErrorChain<T>(
  error: unknown,
  predicate: (value: unknown) => value is T,
): T | undefined {
  for (const current of walkErrorChain(error)) {
    if (predicate(current)) {
      return current;
    }
  }

  return undefined;
}
