"use client";
import { useState } from "react";

// Downloads the freshly generated PDF of the current résumé.
// If the server cannot generate it, falls back to the browser's print dialog ("Save as PDF").
export default function DownloadButton({ href, label, busyLabel, filename }) {
    const [busy, setBusy] = useState(false);

    async function onClick(e) {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
            const res = await fetch(href);
            if (!res.ok || !res.headers.get("content-type")?.includes("pdf")) throw new Error(String(res.status));
            const url = URL.createObjectURL(await res.blob());
            const a = Object.assign(document.createElement("a"), { href: url, download: filename });
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
        } catch {
            window.print();
        } finally {
            setBusy(false);
        }
    }

    return (
        <a href={href} onClick={onClick} className="cr-btn" aria-busy={busy}>
            {busy ? busyLabel : label}
        </a>
    );
}
