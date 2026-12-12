export type FlavorId = "orange" | "blueberry" | "lime" | "guava";

export interface Flavor {
  id: FlavorId;
  index: string;
  name: string;
  lines: [string, string];
  short: string;
  tagline: string;
  notes: string[];
  description: string;
  bg: string;
  ink: string;
  accent: string; // readable on Ink backgrounds
  soft: string;
  mood: string;
  ingredients: string[];
  juice: number;
  sugar: number;
  kcal: number;
  acidity: number;
  fizz: number;
  sweetness: number;
  bestWith: string;
  serve: string;
  price: number;
  fruit: "orange" | "berry" | "lime" | "guava";
}

export const FLAVORS: Flavor[] = [
  {
    id: "orange",
    index: "01",
    name: "Blood Orange",
    lines: ["BLOOD", "ORANGE"],
    short: "Orange",
    tagline: "Bright. Bitter. Loud.",
    notes: ["Orange peel", "Bitter citrus", "Sea salt"],
    description:
      "Pressed blood oranges, a pinch of sea salt and a bitter peel edge. It walks into the room first and never apologises.",
    bg: "#FF5B1F",
    ink: "#141414",
    accent: "#FF5B1F",
    soft: "#FFD2BF",
    mood: "Bright, bitter, loud",
    ingredients: ["Sparkling water", "Blood orange juice", "Cane sugar", "Citric acid", "Natural flavor", "Sea salt"],
    juice: 12,
    sugar: 4,
    kcal: 45,
    acidity: 3,
    fizz: 4,
    sweetness: 2,
    bestWith: "Spicy food, grilled, late lunch",
    serve: "Very cold, with ice",
    price: 22000,
    fruit: "orange",
  },
  {
    id: "blueberry",
    index: "02",
    name: "Blueberry Cloud",
    lines: ["BLUEBERRY", "CLOUD"],
    short: "Blueberry",
    tagline: "Soft. Dreamy. Cold.",
    notes: ["Blueberry", "Vanilla", "Lemon zest"],
    description:
      "Wild blueberries whipped with a little vanilla and a flick of lemon zest. Like drinking a cold, fizzy cloud.",
    bg: "#3D5AFE",
    ink: "#F4EEE4",
    accent: "#9AABFF",
    soft: "#C9D1FF",
    mood: "Soft, dreamy, cold",
    ingredients: ["Sparkling water", "Blueberry juice", "Cane sugar", "Lemon juice", "Vanilla extract", "Lemon zest"],
    juice: 10,
    sugar: 4,
    kcal: 42,
    acidity: 2,
    fizz: 3,
    sweetness: 3,
    bestWith: "Pancakes, soft cheese, slow Sundays",
    serve: "Ice-cold, no ice needed",
    price: 22000,
    fruit: "berry",
  },
  {
    id: "lime",
    index: "03",
    name: "Lime Yuzu",
    lines: ["LIME", "YUZU"],
    short: "Lime",
    tagline: "Sharp. Clean. Electric.",
    notes: ["Lime", "Yuzu", "Mint"],
    description:
      "Two citrus fruits arguing politely, cooled down by a breath of mint. The most awake can in the lab.",
    bg: "#C6F135",
    ink: "#141414",
    accent: "#C6F135",
    soft: "#EAFBA8",
    mood: "Sharp, clean, electric",
    ingredients: ["Sparkling water", "Lime juice", "Yuzu juice", "Cane sugar", "Mint extract", "Citric acid"],
    juice: 11,
    sugar: 3,
    kcal: 38,
    acidity: 5,
    fizz: 5,
    sweetness: 1,
    bestWith: "Sushi, fried chicken, hot afternoons",
    serve: "Over ice, with a mint leaf",
    price: 22000,
    fruit: "lime",
  },
  {
    id: "guava",
    index: "04",
    name: "Pink Guava",
    lines: ["PINK", "GUAVA"],
    short: "Guava",
    tagline: "Sweet. Sunny. Sticky.",
    notes: ["Guava", "Rose", "White peach"],
    description:
      "Ripe pink guava with a drop of rose water and white peach. Sunset in a can, minus the sticky fingers.",
    bg: "#FF7EB6",
    ink: "#141414",
    accent: "#FF7EB6",
    soft: "#FFD3E6",
    mood: "Sweet, sunny, sticky",
    ingredients: ["Sparkling water", "Pink guava puree", "White peach juice", "Cane sugar", "Rose water", "Natural flavor"],
    juice: 14,
    sugar: 5,
    kcal: 48,
    acidity: 2,
    fizz: 3,
    sweetness: 4,
    bestWith: "Salty snacks, rujak, sunsets",
    serve: "Chilled, with a lime wedge",
    price: 22000,
    fruit: "guava",
  },
];

export const FLAVOR_MAP: Record<FlavorId, Flavor> = FLAVORS.reduce(
  (acc, f) => ({ ...acc, [f.id]: f }),
  {} as Record<FlavorId, Flavor>
);

export const INGREDIENT_ORIGINS: Record<string, string> = {
  "sparkling water": "Spring water from volcanic aquifers in West Java, carbonated cold.",
  "blood orange juice": "Cold-pressed Sicilian-style blood oranges, harvested at peak bitterness.",
  "blueberry juice": "Wild blueberries, pressed within 24h of picking.",
  "lime juice": "Fresh-squeezed Key limes — zest, pith and all the sharp bits.",
  "yuzu juice": "Japanese yuzu, grown in small orchards in Kochi.",
  "pink guava puree": "Sun-ripened pink guavas from Bogor, gently sieved.",
  "white peach juice": "Late-summer white peaches for a soft, juicy finish.",
  "cane sugar": "Raw cane sugar. Just 3–5 g a can — we keep it quiet.",
  "citric acid": "Fermented from plants. Adds the zing, keeps things fresh.",
  "lemon juice": "A squeeze of lemon to keep the berries awake.",
  "vanilla extract": "Madagascan vanilla, steeped slowly.",
  "lemon zest": "Fine-grated peel for aroma, not bitterness.",
  "mint extract": "Cooling spearmint, distilled in small batches.",
  "rose water": "Distilled from Damask roses. A whisper, not a perfume.",
  "natural flavor": "Plant-derived aromatics from our flavor lab. No artificial colors.",
  "sea salt": "Hand-harvested flakes — makes citrus taste more like itself.",
};

export interface Anatomy {
  id: string;
  title: string;
  line1: string;
  line2: string;
  note: string;
}

export const ANATOMY: Anatomy[] = [
  { id: "juice", title: "Juice", line1: "Real fruit", line2: "10–14% per can", note: "Pressed, never from concentrate. The reason it tastes like fruit." },
  { id: "fizz", title: "Fizz", line1: "3.8 volumes of CO₂", line2: "Extra-fine bubbles", note: "Carbonated cold and slow so bubbles stay tiny and last till the last sip." },
  { id: "acid", title: "Acid", line1: "Citric + natural", line2: "pH 3.2 snap", note: "A little acid is what makes fruit taste loud. It's the freshness dial." },
  { id: "sweet", title: "Sweetness", line1: "Cane sugar", line2: "3–5 g per can", note: "Just enough to round the edges. Loud on flavor, quiet on sugar." },
  { id: "botanical", title: "Botanical", line1: "Mint, rose, vanilla", line2: "Aroma layer", note: "Tiny botanical extracts give each flavor its smell before the first sip." },
  { id: "can", title: "Can", line1: "100% recycled aluminium", line2: "Infinitely recyclable", note: "Cold fast, light to carry, and it goes back around forever." },
];

export interface Pack {
  id: "single" | "six" | "twelve" | "club";
  name: string;
  lines: [string, string];
  contents: string;
  price: number;
  was?: number;
  badge?: string;
  cta: string;
  cans: number;
}

export const PACKS: Pack[] = [
  { id: "single", name: "Single Can", lines: ["SINGLE", "CAN"], contents: "1 can · your active flavor", price: 22000, cta: "Add to cart", cans: 1 },
  { id: "six", name: "6-Pack Custom", lines: ["6-PACK", "CUSTOM"], contents: "6 cans · pick your mix", price: 120000, was: 132000, badge: "SAVE 9%", cta: "Build it", cans: 6 },
  { id: "twelve", name: "12-Pack Mixed", lines: ["12-PACK", "MIXED"], contents: "3 cans × 4 flavors", price: 228000, was: 264000, badge: "BEST VALUE", cta: "Add to cart", cans: 12 },
  { id: "club", name: "Fizz Club", lines: ["FIZZ", "CLUB"], contents: "12-pack every month · skip anytime", price: 205000, was: 228000, badge: "SAVE 10%", cta: "Join the club", cans: 12 },
];

export const BUILD_PRICES = {
  6: { oneTime: 120000, subscribe: 108000 },
  12: { oneTime: 228000, subscribe: 205000 },
} as const;

export const FREE_SHIPPING = 200000;
export const SHIPPING_FEE = 15000;

export interface Review {
  name: string;
  city: string;
  flavor: FlavorId;
  quote: string;
  stars: number;
}

export const REVIEWS: Review[] = [
  { name: "Nadia R.", city: "Jakarta", flavor: "orange", quote: "Bitter in the best way. I drink it with mie goreng and zero regrets.", stars: 5 },
  { name: "Kevin S.", city: "Bandung", flavor: "blueberry", quote: "Tastes like the colour blue feels. Dangerously easy to finish.", stars: 5 },
  { name: "Putri A.", city: "Surabaya", flavor: "lime", quote: "Louder than my alarm clock and a lot more pleasant.", stars: 5 },
  { name: "Raka P.", city: "Yogyakarta", flavor: "guava", quote: "Finally a soda that isn't sticky sweet. Pink Guava is a sunset.", stars: 4 },
  { name: "Dewi L.", city: "Bali", flavor: "lime", quote: "Ice, mint leaf, done. My new sunday ritual.", stars: 5 },
  { name: "Arif M.", city: "Medan", flavor: "orange", quote: "The 12-pack lasted two days. Not sorry.", stars: 5 },
  { name: "Selin T.", city: "Semarang", flavor: "blueberry", quote: "Soft, dreamy, and the can looks unreal on my desk.", stars: 5 },
  { name: "Bimo H.", city: "Malang", flavor: "guava", quote: "Rose + peach + guava?? Somehow it works. Subscribed.", stars: 4 },
];

export const NAV = [
  { id: "flavors", label: "Flavors" },
  { id: "ingredients", label: "Ingredients" },
  { id: "packs", label: "Packs" },
  { id: "story", label: "Story" },
] as const;
