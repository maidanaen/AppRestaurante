import { spawn } from "node:child_process";
import process from "node:process";
import { chromium } from "playwright";

const ROOT = "D:/AppRestaurante";
const BACKEND_CWD = `${ROOT}/backend/src/OrderBy.WebApi`;
const FRONTEND_CWD = `${ROOT}/frontend`;
const API_BASE = "http://localhost:5000/api";
const WEB_BASE = "http://localhost:3000";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForUrl(url, timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok || response.status < 500) {
        return;
      }
    } catch {
      // keep polling
    }
    await sleep(1000);
  }
  throw new Error(`Timeout waiting for ${url}`);
}

function startProcess(command, args, cwd, env = {}) {
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: "pipe",
    shell: true,
  });
  child.stdout.on("data", () => {});
  child.stderr.on("data", () => {});
  return child;
}

async function launchBrowser() {
  const channels = ["msedge", "chrome"];
  for (const channel of channels) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch {
      // try next channel
    }
  }
  return await chromium.launch({ headless: true });
}

async function createTenant() {
  const body = {
    name: `Smoke Tenant ${new Date().toISOString().slice(11, 19).replace(/:/g, "")}`,
    subdomain: `smoke-${Date.now().toString().slice(-6)}`,
  };
  const response = await fetch(`${API_BASE}/tenants`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`Unable to create tenant: ${response.status}`);
  }
  const payload = await response.json();
  return payload.id;
}

async function run() {
  const backend = startProcess(
    "dotnet",
    ["run", "--no-build", "--urls", "http://localhost:5000"],
    BACKEND_CWD
  );
  const frontend = startProcess("npm", ["run", "dev", "--", "--port", "3000"], FRONTEND_CWD, {
    NEXT_PUBLIC_API_URL: "http://localhost:5000",
  });

  let browser;
  try {
    await waitForUrl("http://localhost:5000/api/HealthCheck");
    await waitForUrl("http://localhost:3000");

    const tenantId = await createTenant();
    browser = await launchBrowser();
    const page = await browser.newPage();

    // 1) Admin subscriptions
    await page.goto(`${WEB_BASE}/admin/subscriptions`, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: "Planes de Suscripción" }).waitFor();
    await page.getByRole("button", { name: "Crear Nuevo Plan" }).click();
    const modal = page.locator("form").last();
    await modal.locator("input[type='text']").first().fill("Smoke UI Plan");
    await modal.locator("input[type='number']").first().fill("77");
    await modal.getByRole("button", { name: "Guardar" }).click();
    await page.getByRole("heading", { name: "Smoke UI Plan" }).first().waitFor();

    // 2) Branch settings
    await page.goto(`${WEB_BASE}/branch/${tenantId}/settings`, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: "Configuración", exact: true }).waitFor();
    await page.locator("input[type='text']").first().fill("Smoke Name Updated");
    const settingsSaveResponse = page.waitForResponse((response) =>
      response.url().includes(`/api/branchsettings/${tenantId}`) &&
      response.request().method() === "PUT"
    );
    await page.getByRole("button", { name: "Guardar Cambios" }).click();
    const saveResponse = await settingsSaveResponse;
    if (!saveResponse.ok()) {
      throw new Error(`Branch settings save failed: ${saveResponse.status()}`);
    }

    // 3) Branch dashboard
    await page.goto(`${WEB_BASE}/branch/${tenantId}/dashboard`, { waitUntil: "networkidle" });
    await page.getByRole("heading", { name: "Dashboard" }).waitFor();
    const errorVisible = await page.getByText("Error al cargar los datos del dashboard").isVisible().catch(() => false);
    if (errorVisible) {
      throw new Error("Dashboard branch mostró error de carga");
    }

    console.log("SMOKE_OK: subscriptions + branch settings + branch dashboard");
  } finally {
    if (browser) {
      await browser.close();
    }
    if (backend && !backend.killed) {
      backend.kill("SIGTERM");
    }
    if (frontend && !frontend.killed) {
      frontend.kill("SIGTERM");
    }
  }
}

run().catch((err) => {
  console.error(`SMOKE_FAIL: ${err.message}`);
  process.exit(1);
});
