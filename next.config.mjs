/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        // used by /api/cv-pdf to print the résumé with a headless Chrome; must not be bundled
        serverComponentsExternalPackages: ["puppeteer-core", "@sparticuz/chromium"],
        // the compressed Chromium binary is read from disk at runtime, so it must ship with the function
        outputFileTracingIncludes: { "/api/cv-pdf/*": ["./node_modules/@sparticuz/chromium/bin/**"] },
    },
    async redirects() {
        // old static PDF links now always return the latest version of the résumé
        return [
            { source: "/alibayat-en.pdf", destination: "/api/cv-pdf/en", permanent: false },
            { source: "/alibayat-de.pdf", destination: "/api/cv-pdf/de", permanent: false },
        ];
    },
};

export default nextConfig;
