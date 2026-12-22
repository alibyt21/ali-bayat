// GET /api/cv-pdf/:lang  ->  the one-page résumé of that language as an A4 PDF.
// The PDF is printed from the live /cv page by a headless Chrome, so it always matches the
// latest online version. In production each language is cached until the next deploy/restart.
import fs from "node:fs";
import { LANGS } from "@/data/compact";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CHROME_CANDIDATES = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
].filter(Boolean);

const findChrome = () => CHROME_CANDIDATES.find((p) => fs.existsSync(p));

const cache = new Map(); // lang -> Promise<Buffer>

async function launchOptions() {
    // Serverless hosts have no browser installed, so use the bundled Chromium build there.
    if (process.env.VERCEL) {
        // tells the package to unpack the system libraries that match Vercel's Amazon Linux 2023 image
        process.env.AWS_LAMBDA_JS_RUNTIME ??= "nodejs22.x";
        const chromium = (await import("@sparticuz/chromium")).default;
        return { executablePath: await chromium.executablePath(), headless: "shell", args: chromium.args };
    }
    const executablePath = findChrome();
    if (!executablePath) throw new Error("No Chrome/Chromium found. Set CHROME_PATH on the server.");
    return { executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] };
}

async function render(url) {
    const puppeteer = (await import("puppeteer-core")).default;
    const browser = await puppeteer.launch(await launchOptions());
    try {
        const page = await browser.newPage();
        await page.goto(url, { waitUntil: "networkidle0", timeout: 30000 });
        if (!(await page.$(".cr-page"))) throw new Error("Résumé page did not load: " + url);
        await page.evaluate(() => document.fonts.ready);
        return Buffer.from(await page.pdf({ preferCSSPageSize: true, printBackground: true, pageRanges: "1" }));
    } finally {
        await browser.close();
    }
}

export async function GET(request, { params }) {
    const lang = LANGS.find((l) => l.code === params.lang);
    if (!lang) return new Response("Unknown language", { status: 404 });

    const origin = process.env.SITE_URL || new URL(request.url).origin;
    const useCache = process.env.NODE_ENV === "production";

    try {
        let job = useCache ? cache.get(lang.code) : null;
        if (!job) {
            job = render(origin + lang.href);
            if (useCache) cache.set(lang.code, job);
            job.catch(() => cache.delete(lang.code));
        }
        const pdf = await job;
        return new Response(pdf, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="Ali-Bayat-CV-${lang.code.toUpperCase()}.pdf"`,
                "Cache-Control": "no-store",
            },
        });
    } catch (err) {
        console.error("[cv-pdf]", err);
        return new Response("PDF generation is not available on this server.", { status: 503 });
    }
}
