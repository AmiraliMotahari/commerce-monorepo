import { Writable } from "node:stream";
import type { DestinationStream } from "pino";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// Vitest runs in Node; Next.js' server-only marker is enforced by Next.js builds.
// Keep the alias in vitest.config.mts if Vite cannot resolve this package.
import { AppError } from "../error";
import { createAppLogger } from "./create-app-logger";

type LogRecord = Record<string, unknown> & {
  level: number;
  time?: string;
  msg?: string;
};

/** Captures the JSON lines written by Pino without touching stdout. */
class MemoryDestination extends Writable implements DestinationStream {
  readonly lines: string[] = [];

  constructor() {
    super({ decodeStrings: true });
  }

  override _write(
    chunk: Buffer | string,
    _encoding: BufferEncoding,
    callback: (error?: Error | null) => void,
  ): void {
    this.lines.push(chunk.toString());
    callback();
  }

  records(): LogRecord[] {
    return this.lines
      .filter((line) => line.trim().length > 0)
      .map((line) => JSON.parse(line) as LogRecord);
  }

  clear(): void {
    this.lines.length = 0;
  }
}

describe("application logger", () => {
  let destination: MemoryDestination;

  beforeEach(() => {
    destination = new MemoryDestination();
  });

  afterEach(() => {
    destination.end();
  });

  function makeLogger(level = "trace") {
    return createAppLogger({
      destination,
      level,
      service: "logger-test",
      env: "test",
    });
  }

  describe("Pino configuration", () => {
    it("writes structured JSON records", () => {
      const testLogger = makeLogger();

      testLogger.info("User loaded", { userId: "user-123" });

      expect(destination.records()[0]).toMatchObject({
        level: 30,
        service: "logger-test",
        env: "test",
        userId: "user-123",
        msg: "User loaded",
      });
    });

    it("uses Pino's standard numeric log levels", () => {
      const testLogger = makeLogger();

      testLogger.debug("debug message");
      testLogger.info("info message");
      testLogger.warn("warn message");
      testLogger.error(new Error("failure"), "error message");

      expect(destination.records().map(({ level }) => level)).toEqual([
        20, 30, 40, 50,
      ]);
    });

    it("filters records below the configured level", () => {
      const testLogger = makeLogger("info");

      testLogger.debug("must not be written");
      testLogger.info("must be written");

      expect(destination.records()).toHaveLength(1);
      expect(destination.records()[0]?.msg).toBe("must be written");
    });

    it("includes the configured service and environment bindings", () => {
      makeLogger().info("Application started");

      expect(destination.records()[0]).toMatchObject({
        service: "logger-test",
        env: "test",
      });
    });

    it("writes an ISO-8601 timestamp", () => {
      makeLogger().info("Timestamp test");

      const timestamp = destination.records()[0]?.time;

      expect(typeof timestamp).toBe("string");
      expect(Number.isNaN(Date.parse(timestamp as string))).toBe(false);
      expect(new Date(timestamp as string).toISOString()).toBe(timestamp);
    });
  });

  describe("credential redaction", () => {
    it("redacts configured top-level credential fields", () => {
      makeLogger().info("Credentials test", {
        password: "plain-password",
        token: "plain-token",
        accessToken: "plain-access-token",
        refreshToken: "plain-refresh-token",
        authorization: "Bearer top-level",
        cookie: "session=top-level",
      });

      const json = destination.lines.join("\n");

      for (const secret of [
        "plain-password",
        "plain-token",
        "plain-access-token",
        "plain-refresh-token",
        "Bearer top-level",
        "session=top-level",
      ]) {
        expect(json).not.toContain(secret);
      }

      expect(destination.records()[0]).toMatchObject({
        password: "[REDACTED]",
        token: "[REDACTED]",
        accessToken: "[REDACTED]",
        refreshToken: "[REDACTED]",
        authorization: "[REDACTED]",
        cookie: "[REDACTED]",
      });
    });

    it("redacts credentials in configured nested header paths", () => {
      makeLogger().info("Nested credentials test", {
        headers: {
          authorization: "Bearer headers-token",
          cookie: "session=headers-cookie",
        },
        req: {
          headers: {
            authorization: "Bearer request-token",
            cookie: "session=request-cookie",
          },
        },
      });

      const json = destination.lines.join("\n");

      for (const secret of [
        "headers-token",
        "headers-cookie",
        "request-token",
        "request-cookie",
      ]) {
        expect(json).not.toContain(secret);
      }

      expect(destination.records()[0]).toMatchObject({
        headers: {
          authorization: "[REDACTED]",
          cookie: "[REDACTED]",
        },
        req: {
          headers: {
            authorization: "[REDACTED]",
            cookie: "[REDACTED]",
          },
        },
      });
    });

    it("applies redaction to child logger records", () => {
      const child = makeLogger().child({ requestId: "request-123" });

      child.info("Child request", {
        authorization: "Bearer child-secret",
      });

      expect(destination.records()[0]).toMatchObject({
        requestId: "request-123",
        authorization: "[REDACTED]",
      });
      expect(destination.lines.join("\n")).not.toContain("child-secret");
    });
  });

  describe("error serialization", () => {
    it("serializes Error instances under the conventional `err` key", () => {
      const error = new TypeError("Invalid museum identifier");

      makeLogger().error(error, "Museum lookup failed");

      expect(destination.records()[0]).toMatchObject({
        err: {
          type: "TypeError",
          message: "Invalid museum identifier",
        },
        msg: "Museum lookup failed",
      });
    });

    it("does not serialize arbitrary properties of non-Error thrown values", () => {
      const thrownValue = {
        reason: "sensitive rejection detail",
        retryCount: 2,
        token: "must-not-leak",
      };

      makeLogger().error(thrownValue, "Non-Error rejection");

      const json = destination.lines.join("\n");
      const serializedError = destination.records()[0]?.err;

      expect(serializedError).toMatchObject({ type: "object" });
      expect(json).not.toContain("sensitive rejection detail");
      expect(json).not.toContain("must-not-leak");
    });

    it("preserves AppError classification and safe diagnostic fields", () => {
      const cause = new Error("Connection refused");
      const error = new AppError({
        code: "SERVICE_UNAVAILABLE",
        publicMessage: "Service unavailable.",
        diagnosticMessage: "External connection failed.",
        cause,
      });

      makeLogger().error(error, "Request failed");

      expect(destination.records()[0]?.err).toMatchObject({
        type: "AppError",
        code: "SERVICE_UNAVAILABLE",
        message: "Service unavailable.",
        diagnosticMessage: "External connection failed.",
        cause: {
          type: "Error",
          message: "Connection refused",
        },
      });
    });

    it("handles circular error causes without throwing", () => {
      const error = new Error("Root failure");
      Object.defineProperty(error, "cause", {
        configurable: true,
        value: error,
      });

      expect(() => {
        makeLogger().error(error, "Circular cause");
      }).not.toThrow();

      expect(destination.records()[0]?.err).toMatchObject({
        type: "Error",
        message: "Root failure",
        cause: {
          type: "Error",
          circularCause: true,
        },
      });
    });

    it("does not allow metadata to overwrite the actual error", () => {
      const testLogger = makeLogger();
      const actualError = new Error("Actual failure");

      testLogger.error(actualError, "Operation failed", {
        error: "legacy error metadata",
        err: "malicious replacement",
        operation: "museum.get",
      });

      const record = destination.records()[0];

      expect(record).toMatchObject({
        operation: "museum.get",
        err: {
          type: "Error",
          message: "Actual failure",
        },
        msg: "Operation failed",
      });

      expect(record).not.toHaveProperty("error");
    });

    it("does not apply the `err` serializer to unrelated metadata fields", () => {
      const cause = new Error("Metadata error");

      makeLogger().info("Metadata test", { cause });

      const record = destination.records()[0];

      expect(record?.err).toBeUndefined();
      // Error.message and Error.stack are non-enumerable, so generic JSON
      // serialization does not expose them under an unrelated property.
      expect(record?.cause).toEqual({});
    });
  });

  describe("child loggers", () => {
    it("inherits base bindings and adds child context", () => {
      const child = makeLogger().child({ requestId: "request-123" });

      child.info("Child request", { operation: "museum.get" });

      expect(destination.records()[0]).toMatchObject({
        service: "logger-test",
        env: "test",
        requestId: "request-123",
        operation: "museum.get",
        msg: "Child request",
      });
    });

    it("supports nested child loggers", () => {
      const requestLogger = makeLogger().child({
        requestId: "request-123",
      });
      const operationLogger = requestLogger.child({
        operation: "museum.get",
      });

      operationLogger.info("Museum retrieved");

      expect(destination.records()[0]).toMatchObject({
        service: "logger-test",
        env: "test",
        requestId: "request-123",
        operation: "museum.get",
        msg: "Museum retrieved",
      });
    });
  });

  describe("application logger facade", () => {
    it("forwards debug, info, and warn messages with metadata", () => {
      const testLogger = makeLogger();

      testLogger.debug("Debug event", { operation: "debug.test" });
      testLogger.info("Info event", { operation: "info.test" });
      testLogger.warn("Warning event", { operation: "warn.test" });

      expect(destination.records().map((record) => record.msg)).toEqual([
        "Debug event",
        "Info event",
        "Warning event",
      ]);

      expect(destination.records().map((record) => record.operation)).toEqual([
        "debug.test",
        "info.test",
        "warn.test",
      ]);
    });

    it("uses the default error message when no message is provided", () => {
      makeLogger().error(new Error("Unexpected failure"));

      expect(destination.records()[0]?.msg).toBe("Unhandled error");
    });

    it("does not allow metadata to overwrite the actual error", () => {
      const actualError = new Error("Actual failure");

      makeLogger().error(actualError, "Operation failed", {
        error: "legacy error metadata",
        err: "malicious replacement",
        operation: "museum.get",
      });

      const record = destination.records()[0];

      expect(record).toMatchObject({
        operation: "museum.get",
        err: {
          type: "Error",
          message: "Actual failure",
        },
        msg: "Operation failed",
      });
      expect(record?.error).toBeUndefined();
      expect(destination.lines.join("\n")).not.toContain(
        "malicious replacement",
      );
    });

    it("does not mutate the caller's metadata", () => {
      const meta = {
        operation: "museum.get",
        err: "caller-provided value",
      };
      const originalMeta = { ...meta };

      makeLogger().error(new Error("Actual failure"), "Failed", meta);

      expect(meta).toEqual(originalMeta);
    });
  });
});
