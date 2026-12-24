/** Static site identity and navigation. Editable values (contact, socials) live in site settings. */
export const site = {
  name: "Discover Malolos",
  tagline: "Explore our heritage. Discover our city. Experience Malolos.",
  description:
    "An independent guide to Malolos City, Bulacan — historic landmarks, festivals, food, local businesses, and stories from the cradle of the First Philippine Republic.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Shown in the footer. This site is not operated by any government office. */
  transparency:
    "Discover Malolos is an independent city guide. It is not operated by, affiliated with, or endorsed by the City Government of Malolos or any government agency.",
};

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string; description?: string }[];
};

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Explore",
    href: "/explore",
    children: [
      { label: "All destinations", href: "/explore", description: "Landmarks, museums and parks" },
      { label: "Heritage & History", href: "/heritage", description: "The story of the First Republic" },
      { label: "Food & Dining", href: "/food", description: "Kakanin, kitchens and cafés" },
      { label: "Photo Gallery", href: "/gallery", description: "Malolos through the lens" },
      { label: "City Stories", href: "/articles", description: "Articles and features" },
    ],
  },
  { label: "Things to Do", href: "/things-to-do" },
  { label: "Events", href: "/events" },
  { label: "Old Photographs", href: "/old-photographs" },
  { label: "About Malolos", href: "/about" },
  { label: "Directory", href: "/businesses" },
];

export const footerNav = [
  {
    title: "Explore",
    links: [
      { label: "Destinations", href: "/explore" },
      { label: "Heritage & History", href: "/heritage" },
      { label: "Things to Do", href: "/things-to-do" },
      { label: "Food & Dining", href: "/food" },
      { label: "Interactive Map", href: "/map" },
    ],
  },
  {
    title: "City Life",
    links: [
      { label: "Events & Festivals", href: "/events" },
      { label: "Business Directory", href: "/businesses" },
      { label: "Photo Gallery", href: "/gallery" },
      { label: "Old Photographs", href: "/old-photographs" },
      { label: "City Stories", href: "/articles" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "About Malolos", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Photo Credits", href: "/photo-credits" },
    ],
  },
];
