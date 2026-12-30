'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FormEvent, ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import emailjs from '@emailjs/browser';
import {
  ArrowDown, ArrowRight, Award, Braces, Check, Code2, Database, Download, ExternalLink, GraduationCap, Layers3,
  MapPin, Menu, Phone, Send, Server, Sparkles, Target, Terminal, Users, X,
} from 'lucide-react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import { MdEmail } from 'react-icons/md';
import type { PortfolioData, PublicProject } from '@/lib/content';
import { ProjectDetails, ProjectGraphic } from './ProjectParts';

function SectionIntro({ eyebrow, title, accent, description }: { eyebrow: string; title: string; accent: string; description: string }) {
  return (
    <div className="section-intro">
      <span className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</span>
      <h2>{title} <span>{accent}</span></h2>
      <p>{description}</p>
    </div>
  );
}

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

const brand = (name: string) => name.split(' ')[0];

type NavItem = readonly [string, string];

function Navbar({ navItems, name, hasResume }: { navItems: NavItem[]; name: string; hasResume: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const marker = window.scrollY + window.innerHeight * 0.35;
      let current = 'home';
      navItems.forEach(([, id]) => {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= marker) current = id;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [navItems]);

  const navigate = () => setOpen(false);

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="nav-inner">
        <a className="brand" href="#home" onClick={navigate} aria-label={`${name}, home`}>
          <span className="brand-mark"><Terminal size={17} /></span>
          <span>{brand(name)}<span>.dev</span></span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(([label, id]) => <a key={id} className={active === id ? 'active' : ''} href={`#${id}`}>{label}</a>)}
        </nav>
        {hasResume ? <a className="resume-nav" href="/resume"><Download size={15} /> Resume</a> : <span className="resume-spacer" />}
        <button className="menu-button" type="button" onClick={() => setOpen((value) => !value)} aria-label="Toggle navigation" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav className="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            {navItems.map(([label, id]) => <a key={id} className={active === id ? 'active' : ''} href={`#${id}`} onClick={navigate}>{label}</a>)}
            {hasResume && <a href="/resume" onClick={navigate}><Download size={16} /> Download résumé</a>}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function StackVisual({ data }: { data: PortfolioData }) {
  const icons = [Code2, Server, Database, Braces];
  const slots = ['node-api', 'node-db', 'node-queue', 'node-cloud'];
  const groups = data.categories.slice(0, 4);
  return (
    <div className="system-visual" role="img" aria-label={`Technology map: ${groups.map((g) => g.name).join(', ')}`}>
      <div className="system-toolbar"><span /><span /><span /><code>developer.stack</code></div>
      <div className="system-canvas">
        <div className="grid-lines" />
        <div className="system-node node-server"><Terminal /><small>DEVELOPER</small><strong>{brand(data.profile.fullName)}</strong><span>{data.profile.location.split(',')[0]}</span></div>
        {groups.map((group, i) => {
          const Icon = icons[i];
          return (
            <div key={group.id} className={`system-node ${slots[i]}`}>
              <Icon /><small>{group.name.split(' ')[0].toUpperCase()}</small>
              <strong>{group.skills[0]?.name}</strong><span>{group.skills.slice(1, 3).map((s) => s.name).join(' · ')}</span>
            </div>
          );
        })}
        <svg className="connectors" viewBox="0 0 600 430" preserveAspectRatio="none" aria-hidden="true">
          <path d="M165 105 C220 105 220 196 270 196" /><path d="M378 195 C440 195 425 105 470 105" />
          <path d="M326 245 C326 280 174 280 174 325" /><path d="M326 245 C326 280 465 280 465 325" />
        </svg>
        <span className="data-pulse pulse-one" /><span className="data-pulse pulse-two" /><span className="data-pulse pulse-three" />
      </div>
      {data.profile.currentlyLearning.length > 0 && (
        <div className="system-status"><span><i /> Currently learning</span><code>{data.profile.currentlyLearning.map((s) => s.split(' (')[0]).join(' · ')}</code></div>
      )}
    </div>
  );
}

function Hero({ data }: { data: PortfolioData }) {
  const { profile, settings } = data;
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay } });
  return (
    <section id="home" className="hero section-shell">
      <div className="hero-glow" />
      <div className="hero-copy">
        {profile.availability && <motion.div {...rise(0)}><span className="availability"><span /> {profile.availability}</span></motion.div>}
        <motion.h1 {...rise(0.08)}>{profile.fullName.split(' ').slice(0, -1).join(' ')} <span>{profile.fullName.split(' ').at(-1)}</span></motion.h1>
        <motion.p className="hero-title" {...rise(0.12)}>{profile.title}</motion.p>
        <motion.p className="hero-lead" {...rise(0.16)}>{profile.shortIntro}</motion.p>
        <motion.div className="hero-actions" {...rise(0.24)}>
          <a className="button button-primary" href="#projects">View projects <ArrowRight size={17} /></a>
          {settings.resumeUrl && <a className="button button-secondary" href="/resume">Download resume <Download size={15} /></a>}
          <a className="button button-secondary" href="#contact">Contact me</a>
        </motion.div>
        <div className="hero-socials">
          {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noreferrer"><FaGithub /> GitHub</a>}
          {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer"><FaLinkedinIn /> LinkedIn</a>}
          {profile.location && <a href="#contact"><MapPin size={14} /> {profile.location}</a>}
        </div>
      </div>
      <motion.div className="hero-visual-wrap" initial={{ opacity: 0, scale: 0.96, x: 20 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}>
        <StackVisual data={data} />
      </motion.div>
      <a className="scroll-cue" href="#about"><span>Scroll to discover</span><ArrowDown size={16} /></a>
    </section>
  );
}

function About({ data }: { data: PortfolioData }) {
  const { profile, education } = data;
  const cards = [
    { icon: Target, title: 'Career interests', items: profile.careerInterests },
    { icon: Sparkles, title: 'Currently learning', items: profile.currentlyLearning },
    { icon: Layers3, title: 'Development goals', items: profile.goals ? [profile.goals] : [] },
    { icon: Users, title: 'Soft skills', items: profile.softSkills },
    { icon: Braces, title: 'Languages', items: profile.languages },
  ].filter((card) => card.items.length);
  return (
    <section id="about" className="content-section section-shell">
      <Reveal><SectionIntro eyebrow="About me" title="Background, interests" accent="and direction." description={profile.title} /></Reveal>
      <div className="about-grid">
        <Reveal className="about-story">
          <div className="terminal-heading"><span /><span /><span /><code>about_me.md</code></div>
          <div className="story-body">
            {profile.imageUrl && <Image className="profile-photo" src={profile.imageUrl} alt={profile.fullName} width={92} height={92} unoptimized />}
            {profile.about.split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            {education[0] && <div className="education"><GraduationCap /><span><small>EDUCATION</small>{education[0].degree} · {education[0].institution}</span></div>}
          </div>
        </Reveal>
        <div className="principles">
          {cards.map((card, index) => (
            <Reveal key={card.title} delay={index * 0.06} className="principle-card">
              <card.icon /><h3>{card.title}</h3><ul>{card.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Skills({ data }: { data: PortfolioData }) {
  const icons = [Code2, Layers3, Database, Braces, Server, Sparkles];
  return (
    <section id="skills" className="content-section skills-section">
      <div className="section-shell">
        <Reveal><SectionIntro eyebrow="Technical toolkit" title="Skills and" accent="tools." description="Languages, web technologies, databases and tools I work with, and what I am learning next." /></Reveal>
        <div className="skill-grid">
          {data.categories.map((group, index) => {
            const Icon = icons[index % icons.length];
            return (
              <Reveal className="skill-card" key={group.id} delay={index * 0.05}>
                <div className="skill-card-title"><span><Icon /></span><h3>{group.name}</h3><code>{String(index + 1).padStart(2, '0')}</code></div>
                <div className="skill-list">{group.skills.map((skill) => <span key={skill.id}>{skill.icon && `${skill.icon} `}{skill.name}</span>)}</div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProjectDialog({ project, index, onClose }: { project: PublicProject; index: number; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button, a[href], input, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', handleKey); };
  }, [onClose]);
  return (
    <motion.div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div ref={dialogRef} className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }} transition={{ duration: 0.25 }}>
        <button ref={closeRef} className="dialog-close" type="button" onClick={onClose} aria-label="Close project details"><X /></button>
        <ProjectGraphic project={project} index={index} />
        <div className="dialog-body">
          <span className="eyebrow"><span className="eyebrow-dot" />{project.category}</span>
          <h2 id="project-dialog-title">{project.title}</h2>
          <ProjectDetails project={project} />
          <p><Link href={`/projects/${project.slug}`}>Open the full project page →</Link></p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Projects({ projects, featuredRepos }: { projects: PublicProject[]; featuredRepos: ReactNode }) {
  const [selected, setSelected] = useState<number | null>(null);
  const sorted = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
  return (
    <section id="projects" className="content-section section-shell">
      <Reveal><SectionIntro eyebrow="Selected work" title="Projects I have" accent="helped build." description="Academic and personal projects, with the features and technologies behind each one." /></Reveal>
      {!sorted.length && <p className="info-card">Projects will appear here soon.</p>}
      <div className="projects-grid">
        {sorted.map((project, index) => (
          <Reveal key={project.id} delay={index * 0.05}>
            <article className="project-card">
              <ProjectGraphic project={project} index={index} />
              <div className="project-card-body">
                <span className="project-index">{project.category}</span><h3>{project.title}</h3><p>{project.summary}</p>
                <div className="project-tech">{project.featured && <span className="badge-featured">Featured</span>}{project.technologies.slice(0, 4).map((t) => <span key={t}>{t}</span>)}</div>
                <button type="button" onClick={() => setSelected(index)}>View details <ArrowRight size={16} /></button>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      {featuredRepos}
      <AnimatePresence>{selected !== null && sorted[selected] && <ProjectDialog project={sorted[selected]} index={selected} onClose={() => setSelected(null)} />}</AnimatePresence>
    </section>
  );
}

function Education({ items }: { items: PortfolioData['education'] }) {
  return (
    <section id="education" className="content-section section-shell">
      <Reveal><SectionIntro eyebrow="Education" title="Academic" accent="journey." description="Degree, specialisation and progress so far." /></Reveal>
      <div className="education-grid">
        {items.map((item) => (
          <Reveal key={item.id}><article className="info-card">
            <h3>{item.degree}</h3><p>{item.institution}</p>
            <dl>{[['Major', item.major], ['CGPA', item.cgpa], ['Completed credits', item.credits], ['Timeline', item.period]].filter(([, v]) => v).map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            {item.description && <p>{item.description}</p>}
          </article></Reveal>
        ))}
      </div>
    </section>
  );
}

function ExperienceSection({ items }: { items: PortfolioData['experience'] }) {
  return (
    <section id="experience" className="content-section section-shell">
      <Reveal><SectionIntro eyebrow="Experience" title="Experience and" accent="activities." description="Work, volunteering and activities outside the classroom." /></Reveal>
      <div className="education-grid">
        {items.map((item) => (
          <Reveal key={item.id}><article className="info-card">
            <h3>{item.title}</h3><p>{[item.organization, item.type, item.period].filter(Boolean).join(' · ')}</p>
            {item.description && <p>{item.description}</p>}
          </article></Reveal>
        ))}
      </div>
    </section>
  );
}

function Achievements({ items }: { items: PortfolioData['certificates'] }) {
  return (
    <section id="achievements" className="content-section credentials-section">
      <div className="section-shell">
        <Reveal><SectionIntro eyebrow="Achievements" title="Certificates and" accent="recognition." description="Credentials earned along the way." /></Reveal>
        <div className="credentials-grid">
          {items.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.05} className="credential-card">
              {item.imageUrl && <div className="credential-image"><Image src={item.imageUrl} alt={`${item.name} from ${item.issuer}`} fill unoptimized /></div>}
              <div className="credential-body">
                <span className="credential-kind"><Award />Certificate</span>
                <h3>{item.name}</h3>
                <p>{item.issuer}{item.issueDate && ` · ${new Date(item.issueDate).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })}`}</p>
                {item.description && <small>{item.description}</small>}
                {item.credentialUrl && <p><a href={item.credentialUrl} target="_blank" rel="noreferrer">Verify credential <ExternalLink size={11} style={{ display: 'inline' }} /></a></p>}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

function Contact({ data: { profile, settings, socials } }: { data: PortfolioData }) {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [error, setError] = useState('');
  const [lastSentAt, setLastSentAt] = useState(0);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('company')) return;
    const fromName = String(data.get('from_name') || '').trim();
    const fromEmail = String(data.get('from_email') || '').trim();
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();
    if (fromName.length < 2 || subject.length < 3 || message.length < 10 || !/^\S+@\S+\.\S+$/.test(fromEmail)) {
      setStatus('error'); setError('Please complete every field with valid information.'); return;
    }
    if (Date.now() - lastSentAt < 30_000) {
      setStatus('error'); setError('Your message was already sent. Please wait before sending another.'); return;
    }
    setStatus('sending'); setError('');
    // The message is stored for the admin inbox; EmailJS, when configured, also emails it.
    let stored = false;
    let serverError = '';
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fromName, email: fromEmail, subject, message, company: '' }),
      });
      stored = response.ok;
      if (!stored) serverError = (await response.json().catch(() => ({}))).error ?? '';
      if (response.status === 429 || response.status === 400) { setStatus('error'); setError(serverError); return; }
    } catch { /* fall through to EmailJS */ }
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
    let emailed = false;
    if (serviceId && templateId && publicKey) {
      try {
        await emailjs.send(serviceId, templateId, {
          from_name: fromName, from_email: fromEmail, reply_to: fromEmail, subject, message,
          to_name: profile.fullName, to_email: settings.contactEmail,
          sent_at: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka' }),
        }, { publicKey });
        emailed = true;
      } catch { /* the stored copy still counts */ }
    }
    if (stored || emailed) {
      form.reset(); setLastSentAt(Date.now()); setStatus('success');
      window.setTimeout(() => setStatus('idle'), 5000);
    } else {
      setStatus('error'); setError(serverError || 'Your message could not be sent. Please try again or use the email link.');
    }
  };
  return (
    <section id="contact" className="content-section section-shell contact-section">
      <Reveal><SectionIntro eyebrow="Contact" title="Get in" accent="touch." description="Questions, internships or collaboration: send a message or reach me directly." /></Reveal>
      <div className="contact-grid">
        <Reveal className="contact-details">
          <div className="contact-list">
            <a className="email-link" href={`mailto:${settings.contactEmail}`}><span><MdEmail /></span><small>EMAIL</small><strong>{settings.contactEmail}</strong><ArrowRight /></a>
            {profile.phones.map((phone) => <a key={phone} className="email-link" href={`tel:${phone.replace(/[^+\d]/g, '')}`}><span><Phone size={17} /></span><small>PHONE</small><strong>{phone}</strong><ArrowRight /></a>)}
          </div>
          <div className="social-row">
            {[{ label: 'GitHub', url: profile.githubUrl }, { label: 'LinkedIn', url: profile.linkedinUrl }, ...socials].filter((s) => s.url).map((social) => {
              const Icon = social.label === 'GitHub' ? FaGithub : social.label === 'LinkedIn' ? FaLinkedinIn : ExternalLink;
              return <a key={social.label + social.url} href={social.url} target="_blank" rel="noreferrer"><Icon />{social.label}</a>;
            })}
          </div>
        </Reveal>
        <Reveal className="contact-form-wrap" delay={0.08}>
          <div className="terminal-heading"><span /><span /><span /><code>new_message.sh</code></div>
          <form method="post" onSubmit={handleSubmit}>
            <div className="form-row">
              <label><span>Name</span><input name="from_name" type="text" required minLength={2} placeholder="Your name" autoComplete="name" /></label>
              <label><span>Email</span><input name="from_email" type="email" required placeholder="you@example.com" autoComplete="email" /></label>
            </div>
            <label><span>Subject</span><input name="subject" type="text" required minLength={3} placeholder="What would you like to discuss?" /></label>
            <label><span>Message</span><textarea name="message" required minLength={10} rows={5} placeholder="A few details about your idea, opportunity, or question..." /></label>
            <label className="honeypot" aria-hidden="true">Company<input name="company" type="text" tabIndex={-1} autoComplete="off" /></label>
            <button className="button button-primary submit-button" type="submit" disabled={!ready || status === 'sending'}>
              {status === 'sending' ? 'Sending…' : <><Send size={16} /> Send message</>}
            </button>
            <div className="form-message" aria-live="polite">
              {status === 'success' && <span className="success"><Check /> Message sent. I&apos;ll get back to you soon.</span>}
              {status === 'error' && <span className="error">{error} <a href={`mailto:${settings.contactEmail}`}>Email me directly</a>.</span>}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

export default function Portfolio({ data, github, featuredRepos }: { data: PortfolioData; github: ReactNode; featuredRepos: ReactNode }) {
  const { profile, settings } = data;
  const [navItems] = useState(() => [
    ['Home', 'home'], ['About', 'about'], ['Skills', 'skills'], ['Projects', 'projects'], ['GitHub', 'github'], ['Education', 'education'],
    ...(data.experience.length ? [['Experience', 'experience']] : []),
    ...(data.certificates.length ? [['Achievements', 'achievements']] : []),
    ['Contact', 'contact'],
  ] as [string, string][]);
  return (
    <MotionConfig reducedMotion="user">
      <Navbar navItems={navItems} name={profile.fullName} hasResume={!!settings.resumeUrl} />
      <main>
        <Hero data={data} />
        <About data={data} />
        {data.categories.length > 0 && <Skills data={data} />}
        <Projects projects={data.projects} featuredRepos={featuredRepos} />
        <section id="github" className="content-section section-shell">
          <Reveal><SectionIntro eyebrow="Open source" title="Code on" accent="GitHub." description="Public repositories, synced from my GitHub account." /></Reveal>
          {github}
        </section>
        {data.education.length > 0 && <Education items={data.education} />}
        {data.experience.length > 0 && <ExperienceSection items={data.experience} />}
        {data.certificates.length > 0 && <Achievements items={data.certificates} />}
        <Contact data={data} />
      </main>
      <footer><div className="section-shell footer-inner">
        <a className="brand" href="#home"><span className="brand-mark"><Terminal size={17} /></span><span>{brand(profile.fullName)}<span>.dev</span></span></a>
        <p>{settings.footerText}</p>
        <span>© {new Date().getFullYear()} {profile.fullName}</span>
      </div></footer>
    </MotionConfig>
  );
}
