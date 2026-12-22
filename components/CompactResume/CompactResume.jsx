import Link from "next/link";
import Image from "next/image";
import { compact, LANGS } from "@/data/compact";
import PrintButton from "./PrintButton";
import DownloadButton from "./DownloadButton";
import "./compact.css";

// Heroicons (outline), used small and muted next to contact details.
const ICONS = {
    city: ["M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z", "M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"],
    birth: ["M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"],
    phone: ["M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z"],
    email: ["M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"],
};
const Icon = ({ paths }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
        {paths.map((d, i) => <path key={i} strokeLinecap="round" strokeLinejoin="round" d={d} />)}
    </svg>
);

// Mixed-direction text: isolate the "foreign" runs so they don't scramble the sentence.
// In RTL pages every Latin run (tech names, URLs) is isolated; in LTR pages every Persian run is.
const LATIN_RUN = /([A-Za-z0-9][A-Za-z0-9.+#/_&-]*(?:\s+[A-Za-z0-9][A-Za-z0-9.+#/_&-]*)*)/;
const PERSIAN_RUN = /([؀-ۿ][؀-ۿ\s]*[؀-ۿ])/;
function Bidi({ text, rtl }) {
    return text.split(rtl ? LATIN_RUN : PERSIAN_RUN).map((p, i) => (i % 2 ? <bdi key={i} dir={rtl ? "ltr" : "rtl"}>{p}</bdi> : p));
}

// Long URLs may only wrap after a slash (never mid-word).
const breakAtSlash = (s) => s.split("/").flatMap((p, i, a) => (i < a.length - 1 ? [p + "/", <wbr key={i} />] : [p]));

// "2024 - Present" -> "2024 – Present", "Founder - CEO" -> "Founder – CEO"
const dash = (s) => s.replace(/\s+-\s+|(?<=\d)-(?=\d)/g, " – ");


function Section({ title, children }) {
    return (
        <section className="cr-sec">
            <h2 className="cr-h2">{title}</h2>
            {children}
        </section>
    );
}

function Entry({ item, rtl }) {
    return (
        <div className="cr-entry">
            <div className="cr-entry__row">
                <h3>{dash(item.title)}</h3>
                <time>{dash(item.time)}</time>
            </div>
            <p className="cr-entry__meta">
                <Bidi text={item.place} rtl={rtl} />
                {item.url && <> <span aria-hidden>·</span> <a href={`https://${item.url}`} dir="ltr" target="_blank" rel="noopener noreferrer">{item.url}</a></>}
            </p>
            {item.detail?.length > 0 && <ul>{item.detail.map((d, i) => <li key={i}><Bidi text={d} rtl={rtl} /></li>)}</ul>}
        </div>
    );
}

export default function CompactResume({ lang = "en", fontClassName = "" }) {
    const t = compact[lang] || compact.en;
    const L = t.labels;
    const rtl = t.dir === "rtl";
    const sep = rtl ? "، " : ", ";
    const contacts = [
        { icon: ICONS.email, text: t.email, href: `mailto:${t.email}` },
        { icon: ICONS.phone, text: t.phone, href: `tel:${t.phone}` },
        { img: "/linkedin.png", text: t.linkedin, href: `https://www.${t.linkedin}/` },
        { img: "/github-mark.png", text: t.github, href: `https://${t.github}` },
        { icon: ICONS.city, text: t.city, native: true },
        { icon: ICONS.birth, text: t.birth },
    ];

    return (
        <div className={"cr " + fontClassName} lang={t.lang} dir={t.dir}>
            <nav className="cr-bar">
                <Link href={t.ui.fullHref} className="cr-link">← {t.ui.full}</Link>
                <div className="cr-bar__right">
                    <span className="cr-langs" dir="ltr">
                        {LANGS.map((l) => (
                            <Link key={l.code} href={l.href} className={"cr-link" + (l.code === t.lang ? " is-cur" : "")} aria-current={l.code === t.lang ? "page" : undefined} hrefLang={l.code}>{l.label}</Link>
                        ))}
                    </span>
                    <PrintButton label={t.ui.print} />
                    <DownloadButton href={t.pdf} label={t.ui.download} busyLabel={t.ui.preparing} filename={`Ali-Bayat-CV-${t.lang.toUpperCase()}.pdf`} />
                </div>
            </nav>

            {/* .cr-page is a real A4 sheet: 210 × 297 mm, sized in print units (mm / pt) */}
            <article className="cr-page">
                <header className="cr-head">
                    <div className="cr-id">
                        <div className="cr-photo"><Image src={t.photo} alt={t.name} fill priority sizes="100px" /></div>
                        <div>
                            <h1>{t.name}</h1>
                            <p>{t.role}</p>
                        </div>
                    </div>
                    <h2 className="cr-sr">{L.contact}</h2>
                    <ul className="cr-contact">
                            {contacts.map((c) => (
                                <li key={c.text}>
                                    {c.img ? <Image src={c.img} alt="" width={12} height={12} /> : <Icon paths={c.icon} />}
                                    {c.href ? <a href={c.href} dir="ltr" target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{breakAtSlash(c.text)}</a> : <span dir={c.native ? undefined : "ltr"}>{c.text}</span>}
                                </li>
                            ))}
                        </ul>
                </header>
                <main className="cr-main">
                    <Section title={L.experience}>
                        {t.jobs.map((j, i) => <Entry key={i} item={j} rtl={rtl} />)}
                    </Section>
                    <Section title={L.education}>
                        {t.education.map((e, i) => <Entry key={i} item={e} rtl={rtl} />)}
                    </Section>
                </main>

                <aside className="cr-side">
                    <Section title={L.skills}>
                        <dl className="cr-dl">
                            {t.skills.map((lv) => (
                                <div key={lv.level}>
                                    <dt>{t.levels[lv.level]}</dt>
                                    {lv.groups
                                        ? lv.groups.map(([key, items]) => <dd key={key}><span className="cr-sub"><Bidi text={t.groups[key]} rtl={rtl} />{t.colon || ":"}</span> <Bidi text={items.join(sep)} rtl={rtl} /></dd>)
                                        : <dd><Bidi text={lv.items.join(sep)} rtl={rtl} /></dd>}
                                </div>
                            ))}
                        </dl>
                    </Section>

                    <Section title={L.other}>
                        <dl className="cr-dl">
                            {t.other.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Bidi text={v} rtl={rtl} /></dd></div>)}
                        </dl>
                    </Section>

                    <Section title={L.languages}>
                        <ul className="cr-pairs">
                            {t.languages.map(([l, lvl]) => <li key={l}><span>{l}</span><bdi>{lvl}</bdi></li>)}
                        </ul>
                    </Section>

                    <Section title={L.hobbies}>
                        <p className="cr-text">{t.hobbies.join(sep)}</p>
                    </Section>

                    <Section title={L.personality}>
                        <p className="cr-text">{t.personality.join(sep)}</p>
                    </Section>
                </aside>
            </article>
        </div>
    );
}
