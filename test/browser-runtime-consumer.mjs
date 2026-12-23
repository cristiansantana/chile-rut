import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const consumerDirectory = process.argv[2];
const testDirectory = fileURLToPath(new URL(".", import.meta.url));

if (!consumerDirectory) {
    throw new Error("Usage: node test/browser-runtime-consumer.mjs <consumer-directory>");
}

const packagePath = "node_modules/@cristiansantana/chile-rut/dist";
const packageDirectory = resolve(consumerDirectory, packagePath);
const assets = new Map([
    ["/", { path: resolve(testDirectory, "browser-runtime-consumer.html"), contentType: "text/html; charset=utf-8" }],
    [
        `/${packagePath}/index.js`,
        { path: resolve(packageDirectory, "index.js"), contentType: "text/javascript; charset=utf-8" },
    ],
    [
        `/${packagePath}/index.js.map`,
        { path: resolve(packageDirectory, "index.js.map"), contentType: "application/json; charset=utf-8" },
    ],
]);

const browserCandidates = [
    process.env.CHROME_BIN,
    "google-chrome",
    "google-chrome-stable",
    "chromium",
    "chromium-browser",
].filter(Boolean);
const browser = browserCandidates.find((candidate) => spawnSync(candidate, ["--version"], { stdio: "ignore" }).status === 0);

if (!browser) {
    throw new Error(`No supported Chrome or Chromium executable found (${browserCandidates.join(", ")})`);
}

const runBrowser = (url) =>
    new Promise((resolveBrowser, rejectBrowser) => {
        const browserProcess = spawn(browser, [
            "--headless=new",
            "--disable-gpu",
            "--virtual-time-budget=1000",
            "--dump-dom",
            url,
        ]);
        let stdout = "";
        let stderr = "";
        const timeout = setTimeout(() => {
            browserProcess.kill();
            rejectBrowser(new Error("Browser did not finish within 60 seconds"));
        }, 60_000);

        browserProcess.stdout.on("data", (chunk) => {
            stdout += chunk;
        });
        browserProcess.stderr.on("data", (chunk) => {
            stderr += chunk;
        });
        browserProcess.on("error", (error) => {
            clearTimeout(timeout);
            rejectBrowser(error);
        });
        browserProcess.on("close", (status) => {
            clearTimeout(timeout);
            resolveBrowser({ status, stdout, stderr });
        });
    });

const server = createServer(async (request, response) => {
    const asset = assets.get(request.url?.split("?", 1)[0]);
    if (!asset) {
        response.writeHead(404).end();
        return;
    }

    try {
        const content = await readFile(asset.path);
        response.writeHead(200, { "content-type": asset.contentType }).end(content);
    } catch (error) {
        response.writeHead(error.code === "ENOENT" ? 404 : 500).end();
    }
});

await once(server.listen(0, "127.0.0.1"), "listening");

try {
    const { port } = server.address();
    const result = await runBrowser(`http://127.0.0.1:${port}/`);

    if (result.status !== 0) {
        throw new Error(`Browser exited with status ${result.status}: ${result.stderr}`);
    }
    if (!result.stdout.includes('data-browser-test="passed"')) {
        throw new Error(`Browser consumer failed:\n${result.stdout}\n${result.stderr}`);
    }

    console.log("Installed artifact verified in a browser runtime");
} finally {
    await new Promise((resolveServer, rejectServer) =>
        server.close((error) => (error ? rejectServer(error) : resolveServer())),
    );
}
