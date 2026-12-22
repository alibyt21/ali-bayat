"use client";

export default function PrintButton({ label }) {
    return (
        <button type="button" className="cr-link" onClick={() => window.print()}>
            {label}
        </button>
    );
}
