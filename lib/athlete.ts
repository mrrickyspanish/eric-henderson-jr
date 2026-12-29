// Everything on the site that changes lives here. Update this file, push, done.

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://erichendersonjr.com";

export const athlete = {
  name: "Eric Henderson II",
  position: "Running back",
  classYear: 2028,
  school: "Bulls College Prep",
  city: "Chicago",
  jersey: "5",
  height: "5'10\"",
  weight: "167 lbs",
  // His high school coach, as RJ gave it (2026-12-29).
  coach: "Coach Mike",
};

// Drop a file in /public and put its path here, e.g. "/eric-hero.jpg".
// The hero switches to the photo layout by itself.
export const heroPhoto: string | null = null;

// Portrait in the About section. Replace the file in /public to swap it.
export const portrait = {
  src: "/eric-helmet-up.jpg",
  width: 1440,
  height: 1860,
  alt: "Eric Henderson II on the sideline in his red number 5 Bulls jersey, helmet pushed up",
};

// Transparent cutout that stands behind the season reel.
export const cutout = {
  src: "/eric-smile-cutout.webp",
  width: 608,
  height: 1281,
  alt: "Eric Henderson II smiling under his helmet in his black number 5 Bulls jersey",
};

// Full-width photo after the season chart. Captain role confirmed by his mom.
export const captain = {
  src: "/eric-captain.jpg",
  width: 1156,
  height: 1541,
  title: "Team captain",
  alt: "Eric Henderson II, number 5, walking onto the field arm in arm with two Bulls teammates",
};

// Photos from his family, shown after the bio. The first one is the big one.
export const offField = [
  { src: "/eric-helicopter.jpg", width: 1080, height: 1300, caption: "",
    alt: "Eric Henderson II in full red uniform and helmet, flexing in the open door of a red helicopter" },
  { src: "/eric-carnell-tate.jpg", width: 850, height: 780, caption: "With NFL receiver Carnell Tate",
    alt: "Eric Henderson II in a Bulls Prep shirt standing next to Carnell Tate" },
  { src: "/eric-backpack.jpg", width: 570, height: 523, caption: "",
    alt: "Eric Henderson II smiling outside with his backpack on" },
];

// Silent background loop in the hero. Set to null to go back to the number 5.
export const heroVideo: { src: string; poster: string } | null = {
  src: "/hero.mp4",
  poster: "/hero-poster.jpg",
};

export const hudlUrl = "https://www.hudl.com/profile/24342440/Eric-Henderson";
// Featured reel. To swap it, paste the last part of the new Hudl video link into `id`.
export const film = {
  id: "6aee5a78cb03741bc9b585b3",
  title: "2026 season highlights",
  posted: "2026-11-08",
};
export const hudlEmbed = (id: string) => `https://www.hudl.com/embed/video/3/24342440/${id}`;
export const maxprepsUrl =
  "https://www.maxpreps.com/il/chicago/bulls-college-prep-bulls/athletes/eric-henderson/?careerid=60tptpil8soh1";

// Source: MaxPreps, entered by the coach, updated Nov 11, 2026.
export const season = {
  label: "2026 junior season",
  touchdowns: 12,
  receivingYards: 75,
};

export type Game = {
  date: string;
  opponent: string;
  result?: string;
  carries: number;
  yards: number;
  // Last part of the Hudl video link. Add it and the game becomes playable.
  film?: string;
};

export const games: Game[] = [
  { date: "Aug 20", opponent: "Chicago Hope", carries: 12, yards: 102, film: "6a8b7caadd16380e190f98d7" },
  { date: "Aug 28", opponent: "Shepard", result: "Lost 7-6", carries: 9, yards: 156, film: "6a941f8ee945d1cb43e14539" },
  { date: "Sep 4", opponent: "Roxana", result: "Won 34-29", carries: 17, yards: 141, film: "6a9d168e347e12181b85872d" },
  { date: "Sep 10", opponent: "Amundsen", result: "Won 48-20", carries: 12, yards: 126, film: "6aa3d81bab57619b82e67199" },
  { date: "Sep 19", opponent: "Lane Tech", result: "Lost 28-22", carries: 8, yards: 114, film: "6ac251d2253121dce2ce6f2e" },
  { date: "Sep 24", opponent: "Lincoln Park", result: "Won 30-10", carries: 19, yards: 100 },
  { date: "Oct 1", opponent: "Whitney Young", result: "Lost 13-12", carries: 21, yards: 234 },
  { date: "Oct 10", opponent: "Kenwood", result: "Lost 38-6", carries: 13, yards: 76 },
  { date: "Oct 16", opponent: "Taft", result: "Won 28-14", carries: 21, yards: 220 },
];

// Totals are computed so they can never disagree with the game log.
export const totals = {
  yards: games.reduce((n, g) => n + g.yards, 0),
  carries: games.reduce((n, g) => n + g.carries, 0),
  hundredGames: games.filter((g) => g.yards >= 100).length,
  games: games.length,
};

export const offers = [
  { school: "Dartmouth", detail: "Ivy League" },
  { school: "Memphis", detail: "American Conference" },
  { school: "Western Kentucky", detail: "Conference USA" },
];

// Quick facts beside the bio. Add a line here (GPA, 40 time, bench) once Eric confirms it.
export const facts = [
  { label: "Position", value: athlete.position },
  { label: "Class", value: String(athlete.classYear) },
  { label: "Height", value: athlete.height },
  { label: "Weight", value: athlete.weight },
];

export const press = [
  {
    outlet: "Chicago Sun-Times",
    date: "September 25, 2026",
    quote:
      "Even if the first defender is there, I\u00a0have to break a tackle and make more yards.",
    // Words in the quote shown in red. Must match the end of the quote exactly.
    pop: "more yards.",
    link: "https://chicago.suntimes.com/high-school-football/2026/09/24/bulls-prep-football-chicago-lincoln-park",
    linkText: "Read the Lincoln Park story",
  },
];
