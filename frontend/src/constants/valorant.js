export const SERVER_GROUPS = [
  {
    region: 'Asia Pacific',
    servers: ['Mumbai', 'Singapore', 'Tokyo', 'Hong Kong', 'Sydney'],
  },
  {
    region: 'Europe',
    servers: ['Frankfurt', 'London', 'Paris', 'Madrid', 'Warsaw', 'Stockholm', 'Istanbul', 'Bahrain'],
  },
  {
    region: 'North America',
    servers: ['Virginia', 'Texas', 'Illinois', 'Georgia', 'California', 'Oregon'],
  },
  {
    region: 'LATAM & Brazil',
    servers: ['Sao Paulo', 'Santiago', 'Mexico City'],
  },
];

export const RANKS = [
  'Iron 1',
  'Iron 2',
  'Iron 3',
  'Bronze 1',
  'Bronze 2',
  'Bronze 3',
  'Silver 1',
  'Silver 2',
  'Silver 3',
  'Gold 1',
  'Gold 2',
  'Gold 3',
  'Platinum 1',
  'Platinum 2',
  'Platinum 3',
  'Diamond 1',
  'Diamond 2',
  'Diamond 3',
  'Ascendant 1',
  'Ascendant 2',
  'Ascendant 3',
  'Immortal 1',
  'Immortal 2',
  'Immortal 3',
  'Radiant',
];

export const ROLES = ['Duelist', 'Initiator', 'Controller', 'Sentinel', 'Flex'];

export const ROLE_STYLES = {
  Duelist: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  Initiator: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  Controller: 'border-violet-500/40 bg-violet-500/15 text-violet-300',
  Sentinel: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Flex: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
};

export const AGENTS_BY_ROLE = {
  Duelist: ['Jett', 'Reyna', 'Phoenix', 'Raze', 'Yoru', 'Neon', 'Iso', 'Waylay'],
  Initiator: ['Sova', 'Breach', 'Skye', 'KAY/O', 'Fade', 'Gekko', 'Tejo'],
  Controller: ['Brimstone', 'Viper', 'Omen', 'Astra', 'Harbor', 'Clove'],
  Sentinel: ['Sage', 'Cypher', 'Killjoy', 'Chamber', 'Deadlock', 'Vyse'],
};

export const AGENTS = Object.entries(AGENTS_BY_ROLE).flatMap(([role, names]) =>
  names.map((name) => ({ name, role }))
);

export const AGENT_ROLE_MAP = Object.fromEntries(AGENTS.map((a) => [a.name, a.role]));

export const PLAYSTYLES = ['Competitive', 'Chill', 'Aggressive', 'Strategic', 'Grinding'];

export const GAME_MODES = [
  'Competitive',
  'Unrated',
  'Swiftplay',
  'Premier',
  'Deathmatch',
  'Spike Rush',
];

export const AVAILABILITY = ['Morning', 'Afternoon', 'Evening', 'Late Night', 'Weekends'];

export const LANGUAGES = [
  'English',
  'Hindi',
  'Spanish',
  'French',
  'German',
  'Portuguese',
  'Japanese',
  'Korean',
  'Mandarin',
  'Turkish',
  'Arabic',
  'Tagalog',
];

export function getRankBadgeStyle(rank = '') {
  if (rank.startsWith('Radiant')) return 'border-yellow-300/60 bg-yellow-300/15 text-yellow-200';
  if (rank.startsWith('Immortal')) return 'border-rose-400/60 bg-rose-500/20 text-rose-200';
  if (rank.startsWith('Ascendant')) return 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200';
  if (rank.startsWith('Diamond')) return 'border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-200';
  if (rank.startsWith('Platinum')) return 'border-cyan-400/60 bg-cyan-500/20 text-cyan-200';
  if (rank.startsWith('Gold')) return 'border-amber-400/60 bg-amber-500/20 text-amber-200';
  if (rank.startsWith('Silver')) return 'border-slate-300/50 bg-slate-400/15 text-slate-200';
  if (rank.startsWith('Bronze')) return 'border-orange-500/50 bg-orange-600/20 text-orange-200';
  return 'border-zinc-400/40 bg-zinc-500/15 text-zinc-200';
}

export function isSafeTrackerUrl(value = '') {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    const host = parsed.hostname.toLowerCase();
    return (
      parsed.protocol === 'https:' &&
      (host === 'tracker.gg' || host === 'www.tracker.gg') &&
      parsed.pathname.toLowerCase().startsWith('/valorant/profile/')
    );
  } catch {
    return false;
  }
}

export function buildTrackerUrl(riotId = '') {
  const trimmed = riotId.trim();
  if (!trimmed.includes('#')) return '';
  return `https://tracker.gg/valorant/profile/riot/${encodeURIComponent(trimmed)}/overview`;
}
