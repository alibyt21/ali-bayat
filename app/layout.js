import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
    title: "Ali Bayat — Full-stack Developer",
    description: "Ali Bayat — full-stack developer based in Tehran. React, Next.js, Node.js, PostgreSQL.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className={inter.className}>{children}</body>
        </html>
    );
}
