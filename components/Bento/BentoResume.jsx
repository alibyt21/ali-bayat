"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { cv, LANGS } from "@/data/cv";
import "./bento.css";

// Scatter offsets for the hero cards (they fly from here into the grid while scrolling).
const SCATTER = {
    name: { x: "-7.7vw", y: "-5.5vh", r: "-9deg" },
    photo: { x: "3.3vw", y: "-14.3vh", r: "12deg" },
    s1: { x: "12.1vw", y: "-4.4vh", r: "16deg" },
    s2: { x: "14.3vw", y: "7.7vh", r: "-14deg" },
    stack: { x: "-12.1vw", y: "13.2vh", r: "7deg" },
    loc: { x: "-2.2vw", y: "16.5vh", r: "-18deg" },
    hi: { x: "9.9vw", y: "17.6vh", r: "10deg" },
};
const scatter = (k) => ({ "--x": SCATTER[k].x, "--y0": SCATTER[k].y, "--r": SCATTER[k].r });

const JOB_COLORS = ["#ffd84d", "#ff7ab6", "#18c08f", "#ffffff", "#ff6a2b"];
const STICKERS = [
    { c: "#ff7ab6", x: 8, y: 14, r: -6, spin: 40, fy: -60 },
    { c: "#18c08f", x: 78, y: 12, r: 7, spin: -30, fy: -40 },
    { c: "#ffffff", x: 86, y: 78, r: -8, spin: 50, fy: -90 },
    { c: "#ff6a2b", x: 6, y: 80, r: 9, spin: -40, fy: -80 },
    { c: "#3d5afe", x: 46, y: 88, r: -4, spin: 30, fy: -50, light: true },
    { c: "#ffffff", x: 30, y: 6, r: 5, spin: -20, fy: -30 },
];
const SECTIONS = [
    { id: "hello", bg: "#fbfaf6" },
    { id: "work", bg: "#3d5afe" },
    { id: "skills", bg: "#ffd84d" },
    { id: "more", bg: "#fbfaf6" },
    { id: "contact", bg: "#111111" },
];

function useScrollEngine(rootRef, jobCount) {
    useEffect(() => {
        const root = rootRef.current;
        const html = document.documentElement;
        const tracks = [...root.querySelectorAll("[data-track]")];
        const reveals = [...root.querySelectorAll("[data-reveal]")];
        const jobs = [...root.querySelectorAll(".bp-job")];
        const stack = root.querySelector("#work");
        const hero = root.querySelector("#hello");
        const counter = root.querySelector("[data-count]");
        const navItems = [...root.querySelectorAll("[data-nav]")];
        const sections = SECTIONS.map((s) => ({ ...s, el: root.querySelector("#" + s.id) }));
        const mobile = window.matchMedia("(max-width: 900px)");
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        let lastY = window.scrollY, vel = 0, raf = 0, settle = 0;
        const clamp = (v) => Math.min(1, Math.max(0, v));

        function update() {
            raf = 0;
            const vh = window.innerHeight, y = window.scrollY;
            vel = vel * 0.8 + (y - lastY) * 0.2;
            lastY = y;
            html.style.setProperty("--bp-vel", reduced.matches ? 0 : Math.max(-40, Math.min(40, vel)).toFixed(2));

            for (const t of tracks) {
                const r = t.getBoundingClientRect();
                const p = clamp(-r.top / Math.max(1, r.height - vh));
                t.style.setProperty("--p", p.toFixed(4));
                t._p = p;
            }
            for (const el of reveals) {
                if (el.getBoundingClientRect().top < vh * 0.9) el.classList.add("is-in");
            }

            // hero: count up "10+" while the cards assemble
            if (counter) {
                const e = mobile.matches || reduced.matches ? 1 : Math.min(1, (hero._p || 0) * 1.3);
                counter.textContent = Math.round(10 * e) + "+";
            }

            // work: cards slide up and tuck under each other
            const sp = (stack._p || 0) * (jobCount - 0.2);
            jobs.forEach((el, i) => {
                const d = i - sp;
                const ty = d > 0 ? d * vh * 0.9 : d * 22;
                const s = d < 0 ? Math.max(0.82, 1 + d * 0.05) : 1;
                el.style.transform = `translateY(${ty}px) scale(${s})`;
                el.style.filter = d < -0.3 ? `brightness(${Math.max(0.75, 1 + d * 0.08)})` : "";
            });

            // background colour + active nav item follow the section in the middle of the screen
            let cur = sections[0];
            for (const s of sections) if (s.el && s.el.getBoundingClientRect().top < vh * 0.5) cur = s;
            document.body.style.backgroundColor = cur.bg;
            navItems.forEach((n) => n.classList.toggle("is-on", n.dataset.nav === cur.id));

            // let the velocity skew ease back to zero after scrolling stops
            clearTimeout(settle);
            if (Math.abs(vel) > 0.05) settle = setTimeout(() => request(), 16);
        }
        function request() { if (!raf) raf = requestAnimationFrame(update); }

        window.addEventListener("scroll", request, { passive: true });
        window.addEventListener("resize", request);
        update();
        return () => {
            window.removeEventListener("scroll", request);
            window.removeEventListener("resize", request);
            cancelAnimationFrame(raf);
            clearTimeout(settle);
            document.body.style.backgroundColor = "";
            html.style.removeProperty("--bp-vel");
        };
    }, [rootRef, jobCount]);
}

export default function BentoResume({ lang = "en", fontClassName = "" }) {
    const t = cv[lang] || cv.en;
    const rootRef = useRef(null);
    useScrollEngine(rootRef, t.jobs.length);

    const half = Math.ceil(t.skills.length / 2);
    const rowA = t.skills.slice(0, half);
    const rowB = t.skills.slice(half).concat(t.skills.slice(0, 3));
    const pill = ([name, score], i, keyPrefix) => (
        <div key={keyPrefix + name + i} className={"bp-pill" + (i % 4 === 1 ? " bp-pill--dark" : "")}>
            {name}
            <span className="bp-meter" aria-label={`${score}%`}><i style={{ width: `${score}%` }} /></span>
        </div>
    );

    return (
        <div className={"bp" + (fontClassName ? " " + fontClassName : "")} ref={rootRef} lang={t.lang} dir={t.dir || "ltr"}>
            <nav className="bp-nav" aria-label="Main">
                {["hello", "work", "skills", "more", "contact"].map((id) => (
                    <a key={id} href={`#${id}`} data-nav={id} className={id === "hello" ? "is-on" : ""}>{t.nav[id]}</a>
                ))}
                <span className="bp-nav__lang">
                    {LANGS.map((l) => (
                        <Link key={l.code} href={l.href} lang={l.code} className={t.lang === l.code ? "is-cur" : ""} aria-current={t.lang === l.code ? "page" : undefined}>{l.label}</Link>
                    ))}
                </span>
                <Link href={t.compact.href} className="bp-nav__cv">{t.compact.label}</Link>
            </nav>

            {/* HERO — scattered cards assemble into a bento grid */}
            <section id="hello" className="bp-hero" data-track>
                <div className="bp-pin">
                    <div className="bp-bento">
                        <div className="bp-c bp-c--name" style={scatter("name")} data-reveal>
                            <h1>
                                {t.hero.hi} <span className="bp-nw"><span className="bp-hl">{t.hero.first || "Ali"}</span> <span className="bp-wave" aria-hidden>👋</span></span>
                                <br />{t.hero.line2}<br />{t.hero.line3}
                            </h1>
                            <p>{t.hero.tagline}</p>
                        </div>
                        <div className="bp-c bp-c--photo" style={scatter("photo")} data-reveal>
                            <Image src={t.photo} alt={t.name} fill priority sizes="(max-width: 900px) 92vw, 300px" />
                            <div className="bp-badge"><i />{t.hero.badge}</div>
                        </div>
                        <div className="bp-c bp-c--stat bp-c--s1" style={scatter("s1")} data-reveal>
                            <b><bdi dir="ltr" data-count>10+</bdi></b><span>{t.hero.years}</span>
                        </div>
                        <div className="bp-c bp-c--stat bp-c--s2" style={scatter("s2")} data-reveal>
                            <b><bdi dir="ltr">3×</bdi></b><span>{t.hero.lead}</span>
                        </div>
                        <div className="bp-c bp-c--stack" style={scatter("stack")} data-reveal>
                            <small>{t.hero.stack}</small>
                            <div className="bp-chips">{t.dailyStack.map((s) => <span key={s}>{s}</span>)}</div>
                        </div>
                        <div className="bp-c bp-c--loc" style={scatter("loc")} data-reveal>
                            <span>{t.hero.basedIn}</span><b>{t.hero.city}</b><span>{t.hero.tz}</span>
                        </div>
                        <a className="bp-c bp-c--hi" href="#contact" style={scatter("hi")} data-reveal>
                            {t.hero.sayHi}<i aria-hidden>↗</i>
                        </a>
                    </div>
                    <div className="bp-peek">{t.hero.peek}</div>
                </div>
            </section>

            {/* WORK — stacked cards */}
            <section id="work" className="bp-work" data-track style={{ height: `${(t.jobs.length + 1) * 100}vh` }}>
                <div className="bp-pin">
                    <div className="bp-work__title">
                        <h2>{t.work.title[0]}<br />{t.work.title[1]}</h2>
                        <p>{t.work.sub}</p>
                    </div>
                    {t.jobs.map((j, i) => (
                        <article key={i} className="bp-job" style={{ background: JOB_COLORS[i % JOB_COLORS.length], zIndex: i }}>
                            <div className="bp-job__n">0{i + 1}</div>
                            <div className="bp-job__head">
                                <small>{j.time}</small>
                                <h3>{j.title}</h3>
                                <div className="bp-job__co">
                                    {j.company}
                                    {j.url && <a dir="ltr" href={`https://${j.url}`} target="_blank" rel="noopener noreferrer">↗ {j.url}</a>}
                                </div>
                                <div className="bp-chips bp-chips--dark">{j.stack.map((s) => <span key={s}>{s}</span>)}</div>
                            </div>
                            <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
                        </article>
                    ))}
                </div>
            </section>

            {/* SKILLS — velocity-skewed marquee + floating stickers */}
            <section id="skills" className="bp-skills" data-track>
                <div className="bp-pin">
                    <div className="bp-stickers" aria-hidden>
                        {t.traits.map((trait, i) => {
                            const s = STICKERS[i % STICKERS.length];
                            return (
                                <div key={trait} className="bp-stk" style={{ left: `${s.x}%`, top: `${s.y}%`, background: s.c, color: s.light ? "#fff" : undefined, "--r": `${s.r}deg`, "--spin": `${s.spin}deg`, "--fy": `${s.fy}px` }}>{trait}</div>
                            );
                        })}
                    </div>
                    <h2 className="bp-skills__title">{t.skillsTitle[0].replace("{n}", t.skills.length.toLocaleString(t.lang))}<br /><em>{t.skillsTitle[1]}</em> {t.skillsTitle[2]}</h2>
                    <div className="bp-row bp-row--a">{rowA.map((s, i) => pill(s, i, "a"))}</div>
                    <div className="bp-row bp-row--b">{rowB.map((s, i) => pill(s, i, "b"))}</div>
                </div>
            </section>

            {/* MORE — education, languages, hobbies, other capabilities */}
            <section id="more" className="bp-more">
                <h2 className="bp-more__title" data-reveal>{t.more.title[0]} <span>{t.more.title[1]}</span></h2>
                <div className="bp-more__grid">
                    {t.more.degrees.map((d, i) => (
                        <div key={d.title} className={"bp-card bp-card--edu" + (i ? " bp-card--edu2" : "")} data-reveal style={{ "--r": i ? "4deg" : "-5deg", transitionDelay: `${i * 80}ms` }}>
                            <small>{t.more.education} · {d.time}</small>
                            <h3>{d.title}</h3>
                            <p>{d.place}</p>
                        </div>
                    ))}
                    <div className="bp-card bp-card--lang" data-reveal style={{ "--r": "6deg", transitionDelay: "160ms" }}>
                        <small>{t.more.languages}</small>
                        {t.more.langs.map(([l, lvl]) => <div key={l} className="bp-lang"><b>{l}</b><span>{lvl}</span></div>)}
                    </div>
                    <div className="bp-card bp-card--hob" data-reveal style={{ "--r": "-7deg", transitionDelay: "240ms" }}>
                        <small>{t.more.hobbies}</small>
                        <div className="bp-chips bp-chips--dark">{t.more.hobbyList.map((h) => <span key={h}>{h}</span>)}</div>
                    </div>
                    <div className="bp-card bp-card--other" data-reveal style={{ "--r": "3deg", transitionDelay: "320ms" }}>
                        {t.more.other.map(([k, v]) => <div key={k} className="bp-other"><b>{k}</b><span>{v}</span></div>)}
                    </div>
                </div>
            </section>

            {/* CONTACT */}
            <footer id="contact" className="bp-footer">
                <h2 data-reveal>{t.footer.title[0]}<br /><span>{t.footer.title[1]}</span></h2>
                <div className="bp-links" data-reveal>
                    <a className="is-primary" dir="ltr" href={`mailto:${t.email}`}>{t.email}</a>
                    <a dir="ltr" href={`tel:${t.phone}`}>{t.phone}</a>
                    <a href={`https://${t.github}`} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                    <a href={`https://www.${t.linkedin}/`} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                    <a href={t.pdf} download>{t.footer.download}</a>
                    <Link href={t.compact.href}>{t.compact.footer}</Link>
                </div>
                <div className="bp-footer__bottom">© {new Date().getFullYear()} {t.name}</div>
            </footer>
        </div>
    );
}
