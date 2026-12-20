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
 * Where live-chat messages are emailed. The site has no server, so a free
 * relay (FormSubmit) turns each chat into an email to CONTACT_EMAIL. The very
 * first message triggers a one-time "Activate" email from FormSubmit to that
 * inbox: click it once and every later chat arrives as a normal email.
 */
export const CHAT_EMAIL_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

export type MenuItem = { href: string; label: string; note?: string };
export type MenuGroup = { label: string; items: MenuItem[] };

// The site menu: used by the floating ribbon and the side menu.
export const MENU: MenuGroup[] = [
  {
    label: "Services",
    items: [
      { href: "/services/buyers", label: "International gold buyers", note: "Sourcing, verification, enquiries" },
      { href: "/services/suppliers", label: "Miners and suppliers", note: "Sell gold or ore, processing" },
      { href: "/services/investors", label: "Investors and partners", note: "Profile, opportunity, partnerships" },
      { href: "/services/trading", label: "Mineral trading clients", note: "Specifications and quotations" },
    ],
  },
  {
    label: "Explore",
    items: [
      { href: "/process", label: "Process", note: "From ore to verified gold" },
      { href: "/process#how-we-work", label: "How we work", note: "Six checkpoints, no advance fees" },
      { href: "/about", label: "About us", note: "Who we are and what we stand for" },
      { href: "/about#sites", label: "Our sites", note: "Completed and in development" },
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
