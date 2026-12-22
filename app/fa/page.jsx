import { Vazirmatn } from "next/font/google";
import BentoResume from "@/components/Bento/BentoResume";

const vazir = Vazirmatn({ subsets: ["arabic", "latin"] });

export const metadata = { title: "علی بیات — توسعه‌دهنده فول‌استک" };

export default function Page() {
    return <BentoResume lang="fa" fontClassName={vazir.className} />;
}
