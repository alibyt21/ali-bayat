import { Vazirmatn } from "next/font/google";
import CompactResume from "@/components/CompactResume/CompactResume";

const vazir = Vazirmatn({ subsets: ["arabic", "latin"] });

export const metadata = { title: "علی بیات — رزومه یک‌صفحه‌ای" };

export default function Page() {
    return <CompactResume lang="fa" fontClassName={vazir.className} />;
}
