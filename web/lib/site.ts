export const SITE_URL = "https://www.baseaurum.com";
export const SITE_NAME = "Base Aurum";
export const SITE_TAGLINE = "African Gold. Global Confidence.";

export const CONTACT_EMAIL = "baseaurumafrica@gmail.com";
export const CONTACT_PHONE = "+254 743 635629";
export const CONTACT_PHONE_HREF = "+254743635629";

export const YOUTUBE_CHANNEL_URL =
  "https://www.youtube.com/channel/UCPk8S0aggV6odr-JOsJDTXg";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/process", label: "Process" },
  { href: "/opportunity", label: "Opportunity" },
  { href: "/insights", label: "Insights" },
];

export const WHATSAPP_URL = `https://wa.me/${CONTACT_PHONE_HREF.replace("+", "")}`;

/**
 * Live chat. Leave empty to use the built-in chat panel, which hands the
 * conversation to WhatsApp. To switch on a staffed live-chat service, create
 * a free Tawk.to account and paste its embed path here, for example
 * "64f0c0ffee1234567890abcd/1h9abcdef" (the part after embed.tawk.to/).
 */
export const TAWK_EMBED = "";

/**
 * Live-chat messages and contact-form enquiries are emailed to the inbox that owns this key. The site
 * has no server, so a free relay (Web3Forms) turns each one into an email.
 * Get a key at https://web3forms.com (enter the company email; the key
 * arrives there) and paste it here. It is safe to publish: it can only send
 * to that one inbox.
 */
export const WEB3FORMS_KEY = "3d934604-973c-427b-ae77-1cbab9258a73";
export const RELAY_ENDPOINT = "https://api.web3forms.com/submit";

/**
 * Address of the private network (the separate app in /portal). While it is
 * empty the site shows no sign-in, and applications go to the contact form.
 * Set NEXT_PUBLIC_PORTAL_URL when building, once the portal is online.
 */
export const PORTAL_URL =
  process.env.NEXT_PUBLIC_PORTAL_URL || (process.env.NODE_ENV === "development" ? "http://localhost:3101" : "");
export const applyUrl = (type: string) =>
  PORTAL_URL ? `${PORTAL_URL}/apply/${type === "technical" ? "service" : type}` : `/contact?type=${type}`;

/**
 * The legal pages are drafts for a lawyer to review. Until this is true they
 * show only on a development copy; the public site says they are on the way.
 */
export const LEGAL_READY = false;
export const SHOW_LEGAL = LEGAL_READY || process.env.NODE_ENV === "development";

export type MenuItem = { href: string; label: string; note?: string };
export type MenuGroup = { label: string; items: MenuItem[] };

// The site menu: used by the floating ribbon and the side menu.
export const MENU: MenuGroup[] = [
  {
    label: "Services",
    items: [
      { href: "/services/operations", label: "Gold Operations & Processing", note: "Plants to rent, processing, assay" },
      { href: "/services/trade", label: "International Gold Trade", note: "Suppliers, refiners and buyers" },
      { href: "/services/network", label: "Mining & Site Network", note: "Mines, ore owners, facilities" },
      { href: "/services/investment", label: "Investment & Project Partnerships", note: "Capital for assessed projects" },
      { href: "/services/supply-chain", label: "Gold Supply Chain Services", note: "Assay, checks, documents, logistics" },
    ],
  },
  {
    label: "Explore",
    items: [
      { href: "/process", label: "Process", note: "From ore to doré bar" },
      { href: "/process#how-we-work", label: "How we work", note: "Suitable checks, clear terms" },
      { href: "/services/network#join", label: "Join the network", note: "Six partner categories" },
      { href: "/about", label: "About us", note: "Who we are and what we stand for" },
      { href: "/about#sites", label: "Our plants", note: "Migori, and partners in the region" },
    ],
  },
  {
    label: "Insights",
    items: [
      { href: "/opportunity", label: "Opportunities", note: "The market and where we fit" },
      { href: "/insights", label: "Our blogs", note: "Articles and field notes" },
    ],
  },
];
