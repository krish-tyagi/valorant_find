import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Crosshair,
  Globe,
  Lock,
  Radio,
  Shield,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';

const roleCards = [
  {
    role: 'DUELIST',
    tagline: 'Entry fraggers who create space and take first contact.',
    agents: ['Jett', 'Reyna', 'Raze', 'Neon'],
    icon: Crosshair,
    accent: 'text-[#FF4655]',
    badgeClass: 'border-[#FF4655]/40 bg-[#FF4655]/15 text-[#FF9CA5]',
    glowClass: 'group-hover:shadow-[#FF4655]/15',
  },
  {
    role: 'CONTROLLER',
    tagline: 'Map architects who smoke sightlines and control tempo.',
    agents: ['Omen', 'Clove', 'Viper', 'Astra'],
    icon: Cloud,
    accent: 'text-violet-300',
    badgeClass: 'border-violet-400/40 bg-violet-500/15 text-violet-200',
    glowClass: 'group-hover:shadow-violet-500/15',
  },
  {
    role: 'SENTINEL',
    tagline: 'Site anchors who lock down flanks and clutch post-plants.',
    agents: ['Cypher', 'Killjoy', 'Sage', 'Vyse'],
    icon: Shield,
    accent: 'text-[#ECE8E1]',
    badgeClass: 'border-white/25 bg-white/10 text-[#ECE8E1]',
    glowClass: 'group-hover:shadow-white/10',
  },
];

const steps = [
  {
    num: '01',
    title: 'Build your tactical profile',
    desc: 'Set your Riot ID, server region, current rank, primary/secondary roles, main agents, and mic preference.',
  },
  {
    num: '02',
    title: 'Post live or request to join',
    desc: 'Publish a live squad requirement in real time—or browse open stacks filtered by rank, server, and role.',
  },
  {
    num: '03',
    title: 'Review & share party code',
    desc: 'Leaders inspect every requester’s profile card. Accepting instantly sends the private VALORANT party code.',
  },
];

const features = [
  {
    icon: ShieldCheck,
    title: 'Verified Role Profiles',
    description: 'Clean player cards display rank, peak rank, server, agents, playstyle, and voice comms at a glance.',
  },
  {
    icon: Radio,
    title: 'Live LFG Board',
    description: 'Post teammate requirements that broadcast live via Socket.IO and auto-expire when stale.',
  },
  {
    icon: Lock,
    title: 'Private Party Codes',
    description: 'Your lobby code stays hidden from the public feed and is only delivered to teammates you accept.',
  },
  {
    icon: Zap,
    title: 'Instant Notifications',
    description: 'Get real-time alerts for incoming squad requests and accepted invites without refreshing.',
  },
];

const highlights = [
  { icon: Globe, label: '22 Global Servers' },
  { icon: Users, label: 'All 5 Roles & Flex' },
  { icon: Lock, label: 'Private Party Codes' },
  { icon: Radio, label: 'Live Socket.IO Feed' },
];

export function LandingPage() {
  return (
    <main className="overflow-x-clip bg-[#0F1923]">
      {/* ─── FULL-BLEED CINEMATIC HERO ─── */}
      <section className="relative min-h-[calc(100vh-64px)] border-b border-[#263646] lg:min-h-[680px]">
        <img
          src="/images/valorant-iso-wallpaper.png"
          alt="Official VALORANT Iso wallpaper"
          className="absolute inset-0 h-full w-full object-cover object-[72%_20%]"
        />

        {/* Dark scrims keep the wallpaper legible behind the headline. */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0F1923] via-[#0F1923]/85 to-[#0F1923]/20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F1923] via-transparent to-[#0F1923]/40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-violet-950/25" />

        <div className="relative mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col justify-center px-4 py-20 sm:px-6 lg:min-h-[680px]">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-sm border border-[#FF4655]/40 bg-[#0F1923]/75 px-3.5 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-violet-300" />
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#ECE8E1] uppercase">
                Live Squad Finder · Real-Time LFG
              </span>
            </div>

            <h1 className="font-display text-5xl font-bold leading-[0.96] tracking-wide text-white drop-shadow-sm sm:text-7xl">
              ASSEMBLE YOUR <span className="text-[#FF4655]">VALORANT</span> SQUAD
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#C5D2DE] sm:text-lg">
              Ditch unpredictable solo queue. Build your agent profile, post live teammate
              requirements, inspect applicants, and share your private party code the moment you
              accept.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/signup"
                className="val-chamfer inline-flex items-center gap-2.5 bg-[#FF4655] px-8 py-3.5 text-sm font-bold tracking-widest text-white uppercase shadow-lg shadow-[#FF4655]/25 transition hover:bg-[#FF5D6A]"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-sm border border-[#3D5268] bg-[#0F1923]/70 px-7 py-3.5 text-sm font-semibold tracking-widest text-[#ECE8E1] uppercase backdrop-blur-sm transition hover:border-[#FF4655] hover:bg-[#16212C] hover:text-white"
              >
                Sign In
              </Link>
            </div>
          </div>

          {/* Highlight Strip */}
          <div className="mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 rounded-sm border border-white/10 bg-[#0F1923]/70 px-3.5 py-2.5 backdrop-blur-sm"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#FF4655]" />
                  <span className="text-xs font-semibold text-[#ECE8E1]">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── ROLE SHOWCASE CARDS ─── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-[#FF4655] uppercase">
              Balanced Comps Win Games
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold tracking-wide text-white sm:text-5xl">
              BUILT FOR EVERY ROLE
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#8FA3B5]">
            Filter live squads by the exact role missing from your lobby—no more double-locked
            duelists or zero-smoke Ascent matches.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {roleCards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.role}
                className={`group relative overflow-hidden rounded-sm border border-[#263646] bg-[#16212C] shadow-xl transition duration-300 hover:border-[#FF4655]/50 ${card.glowClass}`}
              >
                <div className="relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#1A2633] via-[#16212C] to-[#0F1923] p-6">
                  <div className="pointer-events-none absolute inset-0 val-grid-bg opacity-40" />
                  <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full border border-white/5" />
                  <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full border border-white/5" />
                  <div className="relative flex flex-1 items-center justify-center">
                    <Icon
                      className={`h-24 w-24 transition duration-300 group-hover:scale-110 ${card.accent}`}
                      strokeWidth={1}
                    />
                  </div>
                  <div className="relative">
                    <span
                      className={`inline-block rounded-sm border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.2em] uppercase ${card.badgeClass}`}
                    >
                      {card.role}
                    </span>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#E2E8F0]">{card.tagline}</p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {card.agents.map((agent) => (
                        <span
                          key={agent}
                          className="rounded-sm border border-white/15 bg-[#0F1923]/75 px-2.5 py-0.5 text-xs font-medium text-[#ECE8E1] backdrop-blur-xs"
                        >
                          {agent}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ─── ARENA SHOWCASE + HOW IT WORKS ─── */}
      <section className="relative overflow-hidden border-y border-[#263646]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,rgba(139,92,246,0.2),transparent_45%),radial-gradient(ellipse_at_0%_100%,rgba(255,70,85,0.15),transparent_45%)]" />
        <div className="pointer-events-none val-grid-bg absolute inset-0 opacity-40" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-[0.22em] text-[#FF4655] uppercase">
              From LFG To Lobby In Seconds
            </p>
            <h2 className="font-display mt-1 text-3xl font-bold tracking-wide text-white sm:text-5xl">
              HOW VALFIND WORKS
            </h2>

            <ol className="mt-8 space-y-5">
              {steps.map((step) => (
                <li
                  key={step.num}
                  className="flex gap-4 rounded-sm border border-white/10 bg-[#0F1923]/75 p-4 backdrop-blur-sm"
                >
                  <span className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#FF4655]/15 text-lg font-bold text-[#FF4655]">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-wide text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#B5C4D2]">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Stylized Mock Card Preview */}
          <div className="flex justify-center lg:justify-end">
            <div className="w-full max-w-md overflow-hidden rounded-sm border border-[#3D5268] bg-[#16212C]/92 shadow-2xl backdrop-blur-md">
              <div className="h-1 w-full bg-gradient-to-r from-[#FF4655] via-violet-400 to-transparent" />
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-sm border border-violet-400/40 bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-violet-200 uppercase">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-300" />
                    Live Example
                  </span>
                  <span className="rounded-sm border border-[#FF4655]/40 bg-[#FF4655]/15 px-2.5 py-0.5 text-xs font-bold text-[#FF8C96]">
                    Need 1
                  </span>
                </div>

                <h3 className="font-display mt-3 text-2xl font-bold tracking-wide text-white">
                  LF1 Smoke · Mumbai Ascendant Comp
                </h3>
                <p className="mt-1 text-sm text-[#B5C4D2]">
                  Chill comms, no toxicity, running 3–4 games tonight. Discord optional.
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-sm border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 font-semibold text-violet-200">
                    Ascendant 1 – 3
                  </span>
                  <span className="rounded-sm border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 font-semibold text-violet-200">
                    Controller
                  </span>
                  <span className="rounded-sm border border-[#263646] bg-[#0F1923] px-2.5 py-1 text-[#ECE8E1]">
                    Mumbai · Mic Req
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 rounded-sm border border-violet-400/40 bg-violet-500/10 px-4 py-3">
                  <div>
                    <p className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider text-violet-200 uppercase">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Request Accepted · Party Code
                    </p>
                    <p className="mt-0.5 font-mono text-xl font-bold tracking-[0.22em] text-white">
                      VLF-842
                    </p>
                  </div>
                  <span className="rounded-sm bg-violet-600 px-3 py-1.5 text-[11px] font-bold tracking-wider text-white uppercase">
                    Ready
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FEATURES GRID ─── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-[#FF4655] uppercase">
            Everything Your Stack Needs
          </p>
          <h2 className="font-display mt-1 text-3xl font-bold tracking-wide text-white sm:text-5xl">
            DESIGNED FOR TEAM PLAY
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group relative overflow-hidden rounded-sm border border-[#263646] bg-[#16212C] p-6 transition hover:-translate-y-0.5 hover:border-[#FF4655]/60"
              >
                <div className="absolute top-0 left-0 h-0.5 w-0 bg-[#FF4655] transition-all duration-300 group-hover:w-full" />
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#FF4655]/30 bg-[#FF4655]/10 text-[#FF4655]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display mt-5 text-xl font-bold tracking-wide text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8FA3B5]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="relative overflow-hidden rounded-sm border border-[#FF4655]/40 bg-gradient-to-br from-[#FF4655]/20 via-[#16212C] to-[#0F1923] px-8 py-14 text-center sm:px-14">
          <div className="pointer-events-none val-grid-bg absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-4xl font-bold tracking-wide text-white sm:text-5xl">
              READY TO STOP <span className="text-[#FF4655]">SOLO-QUEUEING</span>?
            </h2>
            <p className="mt-3 text-base text-[#C5D2DE]">
              Create your account in under a minute and connect with teammates on your server.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/signup"
                className="val-chamfer inline-flex items-center gap-2 bg-[#FF4655] px-8 py-3.5 text-sm font-bold tracking-widest text-white uppercase shadow-lg shadow-[#FF4655]/25 transition hover:bg-[#FF5D6A]"
              >
                Join VALFIND
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-sm border border-[#3D5268] bg-[#0F1923]/70 px-7 py-3.5 text-sm font-semibold tracking-widest text-[#ECE8E1] uppercase transition hover:border-[#FF4655] hover:text-white"
              >
                I Have An Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-[#263646] bg-[#0B1219]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#6B8094] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-[#FF4655] text-white">
              <Crosshair className="h-3.5 w-3.5" />
            </span>
            <span className="font-display text-base font-bold tracking-wider text-white">
              VAL<span className="text-[#FF4655]">FIND</span>
            </span>
          </div>
          <p className="text-center">
            Fan-made teammate finder project. Not endorsed by or affiliated with Riot Games.
            {' '}Wallpaper artwork from the{' '}
            <a
              href="https://playvalorant.com/en-us/media/"
              target="_blank"
              rel="noreferrer"
              className="text-[#A78BFA] underline-offset-2 hover:underline"
            >
              official VALORANT media library
            </a>
            .
          </p>
        </div>
      </footer>
    </main>
  );
}
