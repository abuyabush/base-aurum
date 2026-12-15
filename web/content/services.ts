// The service catalogue: one enquiry journey per audience.
// `type` matches an enquiry type in components/ContactForm.tsx, so each
// journey opens the contact form with the right type already chosen.
// Keep wording factual: nothing here may promise stock, prices or results.

export type Journey = {
  id: string;
  type: string;
  n: string;
  audience: string;
  title: string;
  summary: string;
  img: string;
  alt: string;
  offers: { title: string; body: string }[];
  steps: string[];
  send: string[];
  cta: string;
  links: { href: string; label: string }[];
};

export const JOURNEYS: Journey[] = [
  {
    id: "buyers",
    type: "buyer",
    n: "01",
    audience: "International gold buyers",
    title: "Verified gold supply from East Africa.",
    summary:
      "For refiners, jewellers, traders and institutions that need gold they can trace and check before they pay.",
    img: "/media/field-nuggets.jpg",
    alt: "Gold nuggets held in an open hand",
    offers: [
      {
        title: "Sourcing information",
        body: "Where our gold comes from, which regions we buy in, and how each lot is recorded from site to sale.",
      },
      {
        title: "Verification procedures",
        body: "Identity and licence checks on both sides, assay testing, chain-of-custody records and export papers.",
      },
      {
        title: "Direct commercial enquiries",
        body: "Speak to our team about volumes, form, delivery terms and timing.",
      },
    ],
    steps: [
      "Send a buyer enquiry",
      "We verify your company (KYC/KYB)",
      "We share sourcing and lot information",
      "Assay and documents are reviewed",
      "Terms agreed in writing",
      "Settlement against verified delivery",
    ],
    send: [
      "Company name and country of registration",
      "Volume you are looking for, and how often",
      "Preferred form and delivery location",
      "Any compliance requirements you work to",
    ],
    cta: "Start a buyer enquiry",
    links: [
      { href: "/process#how-we-work", label: "How verification works" },
      { href: "/about#sites", label: "Our sites and network" },
    ],
  },
  {
    id: "suppliers",
    type: "supplier",
    n: "02",
    audience: "Miners and suppliers",
    title: "A fair, transparent buyer for your gold and ore.",
    summary:
      "For licensed and artisanal miners, cooperatives and mineral suppliers who want to sell or process through a documented channel.",
    img: "/media/field-crew.jpg",
    alt: "A site crew feeding ore through a crusher onto a washing channel",
    offers: [
      {
        title: "Gold supply enquiries",
        body: "Sell gold to Base Aurum at transparent prices linked to the international gold price.",
      },
      {
        title: "Mineral sourcing",
        body: "Offer ore or concentrate for purchase, or bring it to us for processing.",
      },
      {
        title: "Testing before you sell",
        body: "Your material is weighed and assayed, so you know what it is worth.",
      },
    ],
    steps: [
      "Send a supply enquiry",
      "We check identity and licences",
      "Your material is sampled and assayed",
      "You receive a written offer",
      "Payment on the agreed terms",
    ],
    send: [
      "Your name or cooperative, and location",
      "Mining licence or permit details",
      "Type of material: gold, ore or concentrate",
      "Approximate quantity available",
    ],
    cta: "Start a supply enquiry",
    links: [
      { href: "/process", label: "Our processing method" },
      { href: "/contact?type=processing", label: "Processing enquiries" },
    ],
  },
  {
    id: "investors",
    type: "investor",
    n: "03",
    audience: "Investors and partners",
    title: "Build long-term value in African gold.",
    summary:
      "For investors, finance partners, technical providers and strategic partners who want to work with us.",
    img: "/media/field-nugget-hand.jpg",
    alt: "A large gold nugget held up to the light",
    offers: [
      {
        title: "Corporate profile",
        body: "Who we are, where we operate, and which projects are completed or in development.",
      },
      {
        title: "Business opportunity information",
        body: "Our model, our markets and where we are growing. Detailed information is shared under NDA.",
      },
      {
        title: "Partnership enquiries",
        body: "Investment, finance, technical, equipment and commercial partnerships.",
      },
    ],
    steps: [
      "Send an investor or partner enquiry",
      "Introductory call",
      "NDA signed where needed",
      "Detailed information shared",
      "Next steps agreed together",
    ],
    send: [
      "Your organisation and role",
      "The kind of partnership you have in mind",
      "Your area of interest or expertise",
      "Any timing we should know about",
    ],
    cta: "Start a partner enquiry",
    links: [
      { href: "/about", label: "Corporate profile" },
      { href: "/opportunity", label: "The opportunity" },
    ],
  },
  {
    id: "trading",
    type: "trading",
    n: "04",
    audience: "Mineral trading clients",
    title: "Commodity information and quotations.",
    summary:
      "For trading clients who need product details, specifications, availability and a price before they commit.",
    img: "/media/field-flakes.jpg",
    alt: "Fine gold recovered on a dark mat",
    offers: [
      {
        title: "Commodity information",
        body: "What we can supply, and how it is processed, tested and documented.",
      },
      {
        title: "Specifications",
        body: "Purity and weight are confirmed by assay for each lot, and shared before any agreement.",
      },
      {
        title: "Availability and quotations",
        body: "Availability is confirmed per enquiry. Ask for a quotation for the quantity and terms you need.",
      },
    ],
    steps: [
      "Send a quotation request",
      "We confirm availability",
      "Specifications and assay shared",
      "Written quotation issued",
      "Terms agreed in writing",
    ],
    send: [
      "Product and specification you need",
      "Quantity and delivery schedule",
      "Delivery location and terms",
      "Your company details",
    ],
    cta: "Request a quotation",
    links: [{ href: "/process#how-we-work", label: "How a transaction works" }],
  },
];
