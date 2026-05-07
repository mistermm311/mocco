/* eslint-disable no-console */
import { PrismaClient, PlanCode, TitleType, TitleCategory, UserRole, Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const HLS_SAMPLE = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
const HLS_BIPBOP = 'https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8';

const GENRES = [
  { slug: 'action', name: 'Action' },
  { slug: 'drama', name: 'Drama' },
  { slug: 'thriller', name: 'Thriller' },
  { slug: 'sci-fi', name: 'Sci-Fi' },
  { slug: 'comedy', name: 'Comedy' },
  { slug: 'horror', name: 'Horror' },
  { slug: 'fantasy', name: 'Fantasy' },
  { slug: 'crime', name: 'Crime' },
  { slug: 'romance', name: 'Romance' },
  { slug: 'documentary', name: 'Documentary' },
  { slug: 'animation', name: 'Animation' },
  { slug: 'anime', name: 'Anime' },
  { slug: 'family', name: 'Family' },
  { slug: 'mystery', name: 'Mystery' },
  { slug: 'adventure', name: 'Adventure' },
];

const PLANS: Array<{
  code: PlanCode;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  maxDevices: number;
  supports4k: boolean;
  supportsOffline: boolean;
  includesMovies: boolean;
  includesSeries: boolean;
  sortOrder: number;
}> = [
  {
    code: 'MOVIES',
    name: 'Movies',
    description: 'Access to the full movie catalog. Perfect for film lovers.',
    monthlyPrice: 599,
    yearlyPrice: 5990,
    features: ['Full movies catalog', 'HD quality', '1 device', 'Cancel anytime'],
    maxDevices: 1,
    supports4k: false,
    supportsOffline: false,
    includesMovies: true,
    includesSeries: false,
    sortOrder: 1,
  },
  {
    code: 'SERIES',
    name: 'Series',
    description: 'All series and shows. Binge-watch the latest seasons.',
    monthlyPrice: 599,
    yearlyPrice: 5990,
    features: ['Full series catalog', 'HD quality', '1 device', 'Cancel anytime'],
    maxDevices: 1,
    supports4k: false,
    supportsOffline: false,
    includesMovies: false,
    includesSeries: true,
    sortOrder: 2,
  },
  {
    code: 'COMBO',
    name: 'Movies + Series',
    description: 'Everything: movies and series together at a discount.',
    monthlyPrice: 899,
    yearlyPrice: 8990,
    features: ['All movies & series', 'Full HD', '2 devices', 'Save 25% vs separate plans'],
    maxDevices: 2,
    supports4k: false,
    supportsOffline: false,
    includesMovies: true,
    includesSeries: true,
    sortOrder: 3,
  },
  {
    code: 'FAMILY',
    name: 'Premium Family',
    description: '4 devices, 4K Ultra HD, offline downloads.',
    monthlyPrice: 1499,
    yearlyPrice: 14990,
    features: [
      'Everything in Combo',
      '4K Ultra HD + HDR',
      '4 simultaneous devices',
      'Offline downloads',
      'Dolby Atmos',
    ],
    maxDevices: 4,
    supports4k: true,
    supportsOffline: true,
    includesMovies: true,
    includesSeries: true,
    sortOrder: 4,
  },
];

type SeedTitle = {
  type: TitleType;
  category: TitleCategory;
  slug: string;
  title: string;
  originalTitle?: string;
  description: string;
  posterUrl: string;
  backdropUrl: string;
  trailerUrl?: string;
  hlsUrl?: string;
  duration?: number;
  releaseYear: number;
  country: string;
  ageRating: string;
  rating: number;
  director?: string;
  cast: string[];
  genreSlugs: string[];
  isFeatured?: boolean;
  seasons?: Array<{
    number: number;
    name: string;
    description: string;
    releaseYear: number;
    episodes: Array<{
      number: number;
      name: string;
      description: string;
      duration: number;
      hlsUrl: string;
      introStart?: number;
      introEnd?: number;
    }>;
  }>;
};

const TITLES: SeedTitle[] = [
  {
    type: 'MOVIE',
    category: 'MOVIE',
    slug: 'crimson-horizon',
    title: 'Crimson Horizon',
    description:
      'A disgraced ex-pilot is recruited for one last mission across an unstable timeline that may rewrite history itself.',
    posterUrl: 'https://images.unsplash.com/photo-1518972559570-7cc1309f3229?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1920&q=80',
    trailerUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    hlsUrl: HLS_SAMPLE,
    duration: 7320,
    releaseYear: 2024,
    country: 'USA',
    ageRating: 'PG-13',
    rating: 8.4,
    director: 'Eva Hartman',
    cast: ['Liam North', 'Aria Vance', 'Marcus Reed', 'Jenna Park'],
    genreSlugs: ['action', 'sci-fi', 'thriller'],
    isFeatured: true,
  },
  {
    type: 'MOVIE',
    category: 'MOVIE',
    slug: 'silver-veil',
    title: 'Silver Veil',
    description:
      'In a quiet Alpine town, a forensic linguist uncovers a chain of disappearances spanning four decades.',
    posterUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=1920&q=80',
    hlsUrl: HLS_SAMPLE,
    duration: 6840,
    releaseYear: 2023,
    country: 'Germany',
    ageRating: 'R',
    rating: 7.9,
    director: 'Hannes Vogel',
    cast: ['Mira Becker', 'Tomas Kessler', 'Lina Roth'],
    genreSlugs: ['drama', 'mystery', 'thriller'],
  },
  {
    type: 'MOVIE',
    category: 'MOVIE',
    slug: 'midnight-cartographer',
    title: 'The Midnight Cartographer',
    description:
      'An obsessive mapmaker discovers that the streets she draws by night begin to alter the city by morning.',
    posterUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&q=80',
    hlsUrl: HLS_SAMPLE,
    duration: 6600,
    releaseYear: 2024,
    country: 'France',
    ageRating: 'PG-13',
    rating: 8.1,
    director: 'Camille Joubert',
    cast: ['Inès Auclair', 'Pierre Lavalle'],
    genreSlugs: ['fantasy', 'drama'],
  },
  {
    type: 'MOVIE',
    category: 'MOVIE',
    slug: 'last-light-protocol',
    title: 'Last Light Protocol',
    description:
      'A black-ops cyber team races against a rogue AI that has begun erasing entire identities from the grid.',
    posterUrl: 'https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&q=80',
    hlsUrl: HLS_SAMPLE,
    duration: 7560,
    releaseYear: 2025,
    country: 'USA',
    ageRating: 'R',
    rating: 8.6,
    director: 'David Holm',
    cast: ['Sara Chen', 'Andrei Volkov', 'Marcus Reed'],
    genreSlugs: ['action', 'sci-fi'],
    isFeatured: true,
  },
  {
    type: 'MOVIE',
    category: 'MOVIE',
    slug: 'porcelain-summer',
    title: 'Porcelain Summer',
    description: 'Two estranged sisters reunite at a coastal estate and discover the cost of what was kept unsaid.',
    posterUrl: 'https://images.unsplash.com/photo-1488554378835-f7acf46e6c98?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1493514789931-586cb221d7a7?w=1920&q=80',
    hlsUrl: HLS_SAMPLE,
    duration: 6300,
    releaseYear: 2022,
    country: 'UK',
    ageRating: 'PG',
    rating: 7.6,
    director: 'Olivia Pierce',
    cast: ['Eleanor Wright', 'Rebecca Ash'],
    genreSlugs: ['drama', 'romance'],
  },
  {
    type: 'MOVIE',
    category: 'ANIMATION',
    slug: 'firefly-orchard',
    title: 'The Firefly Orchard',
    description: 'A girl and her grandfather plant a luminescent grove that becomes a portal to a parallel season.',
    posterUrl: 'https://images.unsplash.com/photo-1509909756405-be0199881695?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1493514789931-586cb221d7a7?w=1920&q=80',
    hlsUrl: HLS_SAMPLE,
    duration: 5940,
    releaseYear: 2023,
    country: 'Japan',
    ageRating: 'PG',
    rating: 8.7,
    director: 'Kenji Saito',
    cast: ['Aoi Tanaka', 'Hiroshi Mori'],
    genreSlugs: ['animation', 'family', 'fantasy'],
  },
  {
    type: 'MOVIE',
    category: 'ANIME',
    slug: 'velocity-bloom',
    title: 'Velocity Bloom',
    description: 'A street racer in neo-Kyoto finds a rival who can bend time at the apex of every turn.',
    posterUrl: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=1920&q=80',
    hlsUrl: HLS_SAMPLE,
    duration: 6120,
    releaseYear: 2024,
    country: 'Japan',
    ageRating: 'PG-13',
    rating: 8.3,
    director: 'Rena Iwakura',
    cast: ['Yuki Saeki', 'Daichi Kuroda'],
    genreSlugs: ['anime', 'action', 'sci-fi'],
  },
  {
    type: 'MOVIE',
    category: 'DOCUMENTARY',
    slug: 'continental-drift',
    title: 'Continental Drift',
    description: 'A four-continent expedition tracking the silent shift of human migration in a warming world.',
    posterUrl: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=1920&q=80',
    hlsUrl: HLS_SAMPLE,
    duration: 5640,
    releaseYear: 2023,
    country: 'UK',
    ageRating: 'PG',
    rating: 8.0,
    director: 'Adaeze Okafor',
    cast: ['Adaeze Okafor'],
    genreSlugs: ['documentary'],
  },
  {
    type: 'SERIES',
    category: 'SERIES',
    slug: 'echo-protocol',
    title: 'Echo Protocol',
    description:
      'A counter-intelligence cell in Lisbon investigates a leak that may originate from one of their own.',
    posterUrl: 'https://images.unsplash.com/photo-1542204625-ca960ed316f7?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=1920&q=80',
    trailerUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    releaseYear: 2024,
    country: 'Portugal',
    ageRating: 'TV-MA',
    rating: 8.8,
    director: 'Ricardo Pinto',
    cast: ['Ines Costa', 'Bruno Alves', 'Joana Reis'],
    genreSlugs: ['thriller', 'crime', 'drama'],
    isFeatured: true,
    seasons: [
      {
        number: 1,
        name: 'Season 1',
        description: 'The cell forms.',
        releaseYear: 2024,
        episodes: [
          {
            number: 1,
            name: 'Cold Address',
            description: 'A coded message arrives at the embassy.',
            duration: 3120,
            hlsUrl: HLS_BIPBOP,
            introStart: 0,
            introEnd: 60,
          },
          {
            number: 2,
            name: 'Dead Drop',
            description: 'The team meets a defector at the docks.',
            duration: 3000,
            hlsUrl: HLS_BIPBOP,
            introStart: 0,
            introEnd: 60,
          },
          {
            number: 3,
            name: 'Glass House',
            description: 'A safehouse goes dark.',
            duration: 3180,
            hlsUrl: HLS_BIPBOP,
            introStart: 0,
            introEnd: 60,
          },
        ],
      },
      {
        number: 2,
        name: 'Season 2',
        description: 'The mole is closer than they thought.',
        releaseYear: 2025,
        episodes: [
          {
            number: 1,
            name: 'Tradecraft',
            description: 'Old loyalties resurface.',
            duration: 3060,
            hlsUrl: HLS_BIPBOP,
          },
          {
            number: 2,
            name: 'Burn Notice',
            description: 'A name is exposed.',
            duration: 3120,
            hlsUrl: HLS_BIPBOP,
          },
        ],
      },
    ],
  },
  {
    type: 'SERIES',
    category: 'SERIES',
    slug: 'paper-cities',
    title: 'Paper Cities',
    description: 'Architects in three cities draw plans that bleed into one another after a single shared dream.',
    posterUrl: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=1920&q=80',
    releaseYear: 2023,
    country: 'Italy',
    ageRating: 'TV-14',
    rating: 8.2,
    director: 'Giulia Marchetti',
    cast: ['Sofia Russo', 'Matteo Greco'],
    genreSlugs: ['drama', 'fantasy'],
    seasons: [
      {
        number: 1,
        name: 'Season 1',
        description: 'The dream begins.',
        releaseYear: 2023,
        episodes: [
          {
            number: 1,
            name: 'Floor Plan',
            description: 'Three architects, one dream.',
            duration: 2940,
            hlsUrl: HLS_BIPBOP,
          },
          {
            number: 2,
            name: 'Foundation',
            description: 'A mistake repeats across three cities.',
            duration: 2880,
            hlsUrl: HLS_BIPBOP,
          },
        ],
      },
    ],
  },
  {
    type: 'SERIES',
    category: 'ANIME',
    slug: 'lantern-of-the-abyss',
    title: 'Lantern of the Abyss',
    description: 'A young cartographer descends into a world-ending pit guided only by an heirloom lantern.',
    posterUrl: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=1920&q=80',
    releaseYear: 2024,
    country: 'Japan',
    ageRating: 'TV-14',
    rating: 9.1,
    director: 'Mai Hoshino',
    cast: ['Asuka Mori', 'Ren Tachibana'],
    genreSlugs: ['anime', 'adventure', 'fantasy'],
    isFeatured: true,
    seasons: [
      {
        number: 1,
        name: 'Descent',
        description: 'The first layers.',
        releaseYear: 2024,
        episodes: [
          {
            number: 1,
            name: 'The Mouth',
            description: 'A village stands at the rim.',
            duration: 1440,
            hlsUrl: HLS_BIPBOP,
            introStart: 0,
            introEnd: 90,
          },
          {
            number: 2,
            name: 'Lichen Hall',
            description: 'A garden that should not exist.',
            duration: 1380,
            hlsUrl: HLS_BIPBOP,
          },
          {
            number: 3,
            name: 'Black Salt',
            description: 'Something below answers.',
            duration: 1440,
            hlsUrl: HLS_BIPBOP,
          },
        ],
      },
    ],
  },
  {
    type: 'SERIES',
    category: 'ANIMATION',
    slug: 'paperboat-island',
    title: 'Paperboat Island',
    description: 'Two siblings build a boat that ferries them between miniature islands of their own making.',
    posterUrl: 'https://images.unsplash.com/photo-1517861159565-9c8a9bd7c2bd?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1493514789931-586cb221d7a7?w=1920&q=80',
    releaseYear: 2022,
    country: 'Canada',
    ageRating: 'TV-Y7',
    rating: 8.4,
    director: 'Noa Bergman',
    cast: ['Riley Ng', 'Sam Cooper'],
    genreSlugs: ['animation', 'family', 'adventure'],
    seasons: [
      {
        number: 1,
        name: 'First Voyages',
        description: 'A first sail.',
        releaseYear: 2022,
        episodes: [
          {
            number: 1,
            name: 'The Folding',
            description: 'Origami opens a door.',
            duration: 1320,
            hlsUrl: HLS_BIPBOP,
          },
          {
            number: 2,
            name: 'Salt Wind',
            description: 'A new island appears.',
            duration: 1320,
            hlsUrl: HLS_BIPBOP,
          },
        ],
      },
    ],
  },
  {
    type: 'SERIES',
    category: 'DOCUMENTARY',
    slug: 'machinists',
    title: 'Machinists',
    description: 'A crew of veteran fabricators rebuild lost industrial wonders, one weld at a time.',
    posterUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&q=80',
    releaseYear: 2023,
    country: 'USA',
    ageRating: 'TV-PG',
    rating: 7.8,
    director: 'Jack Pierce',
    cast: ['Jack Pierce', 'Maria Lopez'],
    genreSlugs: ['documentary'],
    seasons: [
      {
        number: 1,
        name: 'Season 1',
        description: 'Restorations.',
        releaseYear: 2023,
        episodes: [
          {
            number: 1,
            name: 'The Lathe',
            description: 'A century-old lathe is brought back to life.',
            duration: 2700,
            hlsUrl: HLS_BIPBOP,
          },
        ],
      },
    ],
  },
];

async function main() {
  console.log('🌱 Seeding MOCCO database...');

  // Plans
  for (const plan of PLANS) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      update: {
        name: plan.name,
        description: plan.description,
        monthlyPrice: plan.monthlyPrice,
        yearlyPrice: plan.yearlyPrice,
        features: plan.features,
        maxDevices: plan.maxDevices,
        supports4k: plan.supports4k,
        supportsOffline: plan.supportsOffline,
        includesMovies: plan.includesMovies,
        includesSeries: plan.includesSeries,
        sortOrder: plan.sortOrder,
        stripePriceMonthly: process.env[`STRIPE_PRICE_${plan.code}_MONTHLY`] ?? null,
        stripePriceYearly: process.env[`STRIPE_PRICE_${plan.code}_YEARLY`] ?? null,
      },
      create: {
        code: plan.code,
        name: plan.name,
        description: plan.description,
        monthlyPrice: plan.monthlyPrice,
        yearlyPrice: plan.yearlyPrice,
        features: plan.features,
        maxDevices: plan.maxDevices,
        supports4k: plan.supports4k,
        supportsOffline: plan.supportsOffline,
        includesMovies: plan.includesMovies,
        includesSeries: plan.includesSeries,
        sortOrder: plan.sortOrder,
        stripePriceMonthly: process.env[`STRIPE_PRICE_${plan.code}_MONTHLY`] ?? null,
        stripePriceYearly: process.env[`STRIPE_PRICE_${plan.code}_YEARLY`] ?? null,
      },
    });
  }
  console.log(`  ✓ ${PLANS.length} plans`);

  // Genres
  for (const genre of GENRES) {
    await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: { name: genre.name },
      create: { slug: genre.slug, name: genre.name },
    });
  }
  console.log(`  ✓ ${GENRES.length} genres`);

  // Titles
  for (const t of TITLES) {
    const existing = await prisma.title.findUnique({ where: { slug: t.slug } });
    if (existing) {
      await prisma.title.delete({ where: { id: existing.id } });
    }
    const created = await prisma.title.create({
      data: {
        type: t.type,
        category: t.category,
        slug: t.slug,
        title: t.title,
        originalTitle: t.originalTitle ?? null,
        description: t.description,
        posterUrl: t.posterUrl,
        backdropUrl: t.backdropUrl,
        trailerUrl: t.trailerUrl ?? null,
        hlsUrl: t.hlsUrl ?? null,
        duration: t.duration ?? null,
        releaseYear: t.releaseYear,
        country: t.country,
        ageRating: t.ageRating,
        rating: t.rating,
        ratingsCount: 0,
        director: t.director ?? null,
        cast: t.cast,
        isFeatured: !!t.isFeatured,
      },
    });

    for (const slug of t.genreSlugs) {
      const g = await prisma.genre.findUnique({ where: { slug } });
      if (g) {
        await prisma.genreOnTitle.create({
          data: { titleId: created.id, genreId: g.id },
        });
      }
    }

    if (t.seasons) {
      for (const s of t.seasons) {
        const season = await prisma.season.create({
          data: {
            titleId: created.id,
            number: s.number,
            name: s.name,
            description: s.description,
            releaseYear: s.releaseYear,
          },
        });
        for (const ep of s.episodes) {
          await prisma.episode.create({
            data: {
              seasonId: season.id,
              number: ep.number,
              name: ep.name,
              description: ep.description,
              duration: ep.duration,
              hlsUrl: ep.hlsUrl,
              introStart: ep.introStart ?? null,
              introEnd: ep.introEnd ?? null,
            },
          });
        }
      }
    }
  }
  console.log(`  ✓ ${TITLES.length} titles (with seasons/episodes)`);

  // Users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user1234', 10);

  await prisma.user.upsert({
    where: { email: 'admin@mocco.app' },
    update: {},
    create: {
      email: 'admin@mocco.app',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
      fullName: 'MOCCO Admin',
      emailVerifiedAt: new Date(),
      preferredLanguage: 'en',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@mocco.app' },
    update: {},
    create: {
      email: 'user@mocco.app',
      passwordHash: userPassword,
      role: UserRole.USER,
      fullName: 'Demo User',
      emailVerifiedAt: new Date(),
      preferredLanguage: 'en',
    },
  });
  console.log('  ✓ 2 users (admin@mocco.app / admin123, user@mocco.app / user1234)');

  console.log('✅ Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

// silence unused-import if not used
void Prisma;
