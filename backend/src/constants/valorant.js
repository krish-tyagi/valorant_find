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

export const SERVERS = SERVER_GROUPS.flatMap((group) => group.servers);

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

export const AGENTS = [
  // Duelists
  'Jett',
  'Reyna',
  'Phoenix',
  'Raze',
  'Yoru',
  'Neon',
  'Iso',
  'Waylay',
  // Initiators
  'Sova',
  'Breach',
  'Skye',
  'KAY/O',
  'Fade',
  'Gekko',
  'Tejo',
  // Controllers
  'Brimstone',
  'Viper',
  'Omen',
  'Astra',
  'Harbor',
  'Clove',
  // Sentinels
  'Sage',
  'Cypher',
  'Killjoy',
  'Chamber',
  'Deadlock',
  'Vyse',
];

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

export function getRankTier(rank) {
  return RANKS.indexOf(rank);
}
