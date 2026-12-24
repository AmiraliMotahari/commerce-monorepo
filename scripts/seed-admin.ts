import { resolve } from "node:path";

const repoRoot = resolve(import.meta.dir, "..");
const backendDir = resolve(process.env.BACKEND_DIR ?? resolve(repoRoot, "..", "backend"));
const apiUrl = process.env.API_URL ?? "https://localhost:8443";
const adminEmail = process.env.ADMIN_EMAIL ?? "admin@email.com";
const adminPassword = process.env.ADMIN_PASSWORD ?? "123456789123";
const adminName = process.env.ADMIN_NAME ?? "Admin";
const rejectUnauthorized = process.env.API_TLS_REJECT_UNAUTHORIZED === "true";

type CommandResult = {
  exitCode: number;
  stdout: string;
  stderr: string;
};

const cookies = new Map<string, string>();

function storeCookies(headers: Headers): void {
  const headersWithCookies = headers as Headers & { getSetCookie?: () => string[] };
  const values =
    headersWithCookies.getSetCookie?.() ??
    (headers.get("set-cookie") ? [headers.get("set-cookie")!] : []);

  for (const value of values) {
    const [pair] = value.split(";", 1);
    if (!pair) continue;

    const separator = pair.indexOf("=");
    if (separator <= 0) continue;

    cookies.set(pair.slice(0, separator).trim(), pair.slice(separator + 1).trim());
  }
}

function cookieHeader(): string {
  return Array.from(cookies, ([name, value]) => `${name}=${value}`).join("; ");
}

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const cookie = cookieHeader();
  if (cookie) headers.set("Cookie", cookie);

  const response = await fetch(new URL(path, apiUrl), {
    ...init,
    headers,
    tls: { rejectUnauthorized },
  });
  storeCookies(response.headers);
  return response;
}

async function getCsrfToken(): Promise<string> {
  const response = await request("/api/v1/auth/csrf");
  if (!response.ok) {
    throw new Error(`CSRF request failed with HTTP ${response.status}: ${await response.text()}`);
  }

  const body = (await response.json()) as { token?: string };
  if (!body.token) {
    throw new Error("CSRF response did not include a token.");
  }

  return body.token;
}

function postJson(path: string, body: unknown, csrfToken: string): Promise<Response> {
  return request(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(body),
  });
}

async function readOutput(stream: ReadableStream<Uint8Array> | number | undefined): Promise<string> {
  return stream instanceof ReadableStream ? new Response(stream).text() : "";
}

async function run(
  cmd: string[],
  options: { cwd?: string; env?: Record<string, string>; check?: boolean } = {},
): Promise<CommandResult> {
  let proc: ReturnType<typeof Bun.spawn>;

  try {
    proc = Bun.spawn(cmd, {
      cwd: options.cwd,
      env: { ...process.env, ...options.env },
      stdout: "pipe",
      stderr: "pipe",
    });
  } catch (error) {
    if (options.check === false) {
      return {
        exitCode: 127,
        stdout: "",
        stderr: error instanceof Error ? error.message : String(error),
      };
    }
    throw error;
  }

  const [stdout, stderr, exitCode] = await Promise.all([
    readOutput(proc.stdout),
    readOutput(proc.stderr),
    proc.exited,
  ]);

  if (exitCode !== 0 && options.check !== false) {
    throw new Error(
      `${cmd.join(" ")} failed with exit code ${exitCode}: ${stderr.trim() || stdout.trim()}`,
    );
  }

  return { exitCode, stdout, stderr };
}

async function composeCommand(): Promise<string[] | null> {
  const composeFile = resolve(backendDir, "docker-compose.yml");

  if ((await run(["docker", "compose", "version"], { check: false })).exitCode === 0) {
    return ["docker", "compose", "-f", composeFile];
  }

  if ((await run(["docker-compose", "version"], { check: false })).exitCode === 0) {
    return ["docker-compose", "-f", composeFile];
  }

  return null;
}

async function provisionAdmin(): Promise<void> {
  const compose = await composeCommand();

  if (compose) {
    const services = await run([...compose, "ps", "--status", "running", "--services"], {
      check: false,
    });
    const runningServices =
      services.exitCode === 0
        ? services.stdout.split(/\r?\n/).map((service) => service.trim())
        : [];

    if (runningServices.includes("api")) {
      const result = await run([
        ...compose,
        "exec",
        "-T",
        "-e",
        `STUDIOSHOPAPI_ADMIN_EMAIL=${adminEmail}`,
        "api",
        "dotnet",
        "StudioShopAPI.WebApi.dll",
        "--provision-shop-admin",
      ]);
      process.stdout.write(result.stdout);
      process.stderr.write(result.stderr);
      return;
    }
  }

  const hasLocalConnection = Boolean(
    process.env.ConnectionStrings__StudioShopAPIDb || process.env.STUDIOSHOPAPI_SECRETS_FILE,
  );
  if (hasLocalConnection && (await run(["dotnet", "--version"], { check: false })).exitCode === 0) {
    const result = await run(
      [
        "dotnet",
        "run",
        "--project",
        "src/Hosts/StudioShopAPI.WebApi",
        "--no-launch-profile",
        "--",
        "--provision-shop-admin",
      ],
      {
        cwd: backendDir,
        env: { STUDIOSHOPAPI_ADMIN_EMAIL: adminEmail },
      },
    );
    process.stdout.write(result.stdout);
    process.stderr.write(result.stderr);
    return;
  }

  throw new Error(
    `Start the backend with 'docker compose up --build -d' in ${backendDir}, or expose ConnectionStrings__StudioShopAPIDb.`,
  );
}

async function main(): Promise<void> {
  const health = await request("/health/ready");
  if (!health.ok) {
    throw new Error(`StudioShopAPI is not ready at ${apiUrl}/health/ready (HTTP ${health.status}).`);
  }

  let csrfToken = await getCsrfToken();
  const registerResponse = await postJson(
    "/api/v1/auth/register",
    { email: adminEmail, name: adminName, password: adminPassword },
    csrfToken,
  );

  if (registerResponse.status === 201) {
    console.log(`Registered ${adminEmail}.`);
  } else if (registerResponse.status === 409) {
    console.log(`Account ${adminEmail} already exists.`);
  } else {
    throw new Error(
      `Registration failed with HTTP ${registerResponse.status}: ${await registerResponse.text()}`,
    );
  }

  await provisionAdmin();

  csrfToken = await getCsrfToken();
  const loginResponse = await postJson(
    "/api/v1/auth/login",
    { email: adminEmail, password: adminPassword },
    csrfToken,
  );

  if (loginResponse.status !== 204) {
    throw new Error(`Login failed with HTTP ${loginResponse.status}: ${await loginResponse.text()}`);
  }

  const profileResponse = await request("/api/v1/users/me");
  if (!profileResponse.ok) {
    throw new Error(
      `Profile check failed with HTTP ${profileResponse.status}: ${await profileResponse.text()}`,
    );
  }

  const profile = (await profileResponse.json()) as { role?: string | number };
  const role = String(profile.role ?? "").toLowerCase();
  if (role !== "admin" && role !== "2") {
    throw new Error(`Account ${adminEmail} is not an admin (role: ${role || "unknown"}).`);
  }

  console.log("Admin account seeded.");
  console.log(`Email: ${adminEmail}`);
  console.log(`Password: ${adminPassword}`);
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
