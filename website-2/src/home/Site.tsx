import { useEffect, useRef } from "react";
import { contact, experiences } from "@/data/portfolio";
import { FlipHeading } from "@/components/FlipHeading";
import { SkillsMarquee } from "@/components/SkillsMarquee";
import { count } from "./projects";
import "./site.css";

const experienceOrder = [
  ["starsolutions-internship-2026", "star"],
  ["sonous-echo-development-2026", "echo"],
  ["ubc-solar-vehicle-dynamics-2026", "solar"],
  ["subc-drivetrain-team-2025-2026", "subc"],
] as const;

const Chevron = () => <span className="t-learn-chevron" aria-hidden="true"><svg viewBox="0 0 16 16"><path className="t-learn-arm t-learn-arm-top" d="M6 4L10 8" /><path className="t-learn-arm t-learn-arm-bot" d="M10 8L6 12" /></svg></span>;

/** The page's fixed structure, rendered once. opening.ts and work.ts look up these ids and run everything that moves. */
export function Site() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    import("./opening").catch(() => { if (root.current) root.current.style.visibility = "visible"; });
  }, []);

  return <div className="hd" id="site" ref={root} style={{ visibility: "hidden" }}>
    <a className="skip-link" href="#experience">Skip to experience</a>
    <div className="gl" id="gl" aria-hidden="true" />
    <header className="top">
      <a className="mark" href="#top">Chiune Honda</a>
      <nav aria-label="Main"><button type="button" id="tab" aria-expanded="false" aria-controls="drop">Projects</button><a href="#experience">Experience</a><a href="#contact">Contact</a></nav>
    </header>
    <div className="veil" id="veil" aria-hidden="true" />
    <nav className="drop" id="drop" aria-label="Projects"><div className="picks" id="picks" /><button type="button" id="pick-all">All {count} projects</button></nav>

    <main id="top">
      <section className="open" aria-labelledby="name"><div className="open-pin">
        <div className="ground" id="ground" aria-hidden="true" />
        <div className="ghost" id="ghost" aria-hidden="true"><b>Chiune</b><b>Honda</b><i className="spill" id="spill" /></div>
        <div className="scene" id="scene" aria-hidden="true"><div className="reel" id="reel" /></div>
        <p className="caption" id="caption" aria-hidden="true" />
        <div className="shade" aria-hidden="true" />
        <h1 id="name"><span className="w">Chiune</span> <span className="w">Honda</span></h1>
        <div className="foot">
          <div className="about rise">
            <div>
              <p className="seek"><span className="line">Seeking 4, 8, or 12 month co-op</span> <span className="line">opportunities starting May 2027</span></p>
              <p className="who"><span lang="ja">本多 千畝</span> UBC mechanical engineering student in mechanical design, testing, and mechatronics.</p>
            </div>
            <div className="acts"><button type="button" id="pause"><span className="t-text-swap">Pause</span></button><button type="button" className="solid t-learn" id="see"><span>View <span className="t-text-swap" id="see-name" /></span><Chevron /></button></div>
          </div>
          <nav className="contents" id="contents" aria-label="Main projects" />
        </div>
      </div></section>

      <section className="stage" id="subc" data-model="subc" data-stage="subc" aria-labelledby="subc-title"><div className="pin">
        <h2 id="subc-title" className="late">SUBC drivetrain</h2>
        <div className="panel t-stagger late">
          <p className="lead t-stagger-line">I worked on lighter gearbox plates and a frame backplate for the team&rsquo;s 2:1 contra-rotating drivetrain.</p>
          <div className="figure t-stagger-line"><b>2.35 <i>to</i> 1.45 lb</b><span>Modelled bottom-plate mass, uncut against pocketed. A 38% reduction in CAD, guided by SolidWorks FEA.</span></div>
          <p className="fine t-stagger-line">The stress plots document design iteration. They do not establish a tested plate.</p>
          <button type="button" className="solid" id="stage-read">Read the case study</button>
        </div>
        <label className="explode late"><span>Assembled</span><input type="range" min="0" max="100" defaultValue="0" aria-label="Take the SUBC drivetrain apart" /><span>Exploded</span></label>
        <span className="tag" data-part="8" aria-hidden="true">Bottom plate</span>
      </div></section>

      <section className="onward" id="more"><h2>{count} projects</h2><button type="button" className="solid" id="onward">See them all</button></section>

      <div className="close">
        <section className="exp" id="experience" aria-labelledby="experience-title">
          <h2 id="experience-title"><FlipHeading english="Experience" japanese="経験" /></h2>
          <ul>{experienceOrder.map(([id, project]) => {
            const item = experiences.find((entry) => entry.id === id);
            return item ? <li key={id}><img src={item.logo.src} alt="" loading="lazy" /><b>{item.role}</b><span><a href={item.website} target="_blank" rel="noreferrer">{item.company}</a></span><time>{item.timeframe}</time><a href={`#projects/${project}`} aria-label={`View ${item.company} work`}>View work</a></li> : null;
          })}</ul>
        </section>
        <SkillsMarquee />
        <section className="contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title"><FlipHeading english="Contact" japanese="連絡先" /></h2>
          <p>Seeking 4, 8, or 12 month co-op opportunities starting May 2027 in mechanical design, testing, and mechatronics.</p>
          <a className="mail" href="mailto:chonda@student.ubc.ca">chonda@student.ubc.ca</a>
          <div className="links">{contact.links.filter((link) => link.label !== "Email").map((link) => <a href={link.href} key={link.label} target="_blank" rel="noreferrer">{link.label}</a>)}</div>
          <footer><span>© {new Date().getFullYear()} Chiune Honda</span><span lang="ja">本多 千畝</span></footer>
        </section>
      </div>
    </main>

    <main className="work bare" id="work" hidden aria-label="Projects">
      <div className="show"><div className="stand">
        <div className="media" id="media" aria-hidden="true" />
        <h1 className="title" id="title" tabIndex={-1} />
        <div className="brief" id="brief" />
        <nav className="index" id="index" aria-label="Go to a project" />
        <button type="button" className="cue" id="down"><span>Next: <span id="down-to" /></span></button>
      </div><div className="track" id="track" /></div>
      <section className="all" id="all" aria-labelledby="all-title"><h2 id="all-title">All projects</h2><div className="cats" id="cats" role="group" aria-label="Show projects by skill" /><div className="tiles" id="tiles" /></section>
    </main>
    <button type="button" id="leave" aria-label="Back to projects" hidden>Back<span className="far"> to projects</span></button>
    <main className="full" id="full" hidden aria-labelledby="full-name"><div id="full-body" /></main>
  </div>;
}
