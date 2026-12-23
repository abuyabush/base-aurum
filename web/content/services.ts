// The service catalogue: five connected business areas, in the order a
// visitor meets them. `type` matches an enquiry type in
// components/ContactForm.tsx, so each page opens the form with it chosen.
//
// Keep wording factual. Every "scope" line says whether it is something we do,
// something we coordinate with partners, or something we are developing.
// Never promise stock, prices, returns, payment terms or delivery.

export type Scope = "What we do" | "With partners" | "In development";

export type Service = {
  id: string;
  type: string;
  n: string;
  name: string;
  /** One line for lists. */
  line: string;
  /** Page heading and opening paragraph. */
  title: string;
  summary: string;
  img: string;
  alt: string;
  forWho: string[];
  scope: { title: string; body: string; status: Scope }[];
  /** What a visitor can contact us about. */
  topics: string[];
  cta: string;
  links: { href: string; label: string }[];
};

export const SERVICES: Service[] = [
  {
    id: "processing",
    type: "processing",
    n: "01",
    name: "Gold processing & operations",
    line: "Ore processing, leaching and operational collaboration for mine owners, ore suppliers and operators.",
    title: "Turning gold-bearing ore into lasting value.",
    summary:
      "We develop and take part in ore processing and leaching operations, and work with mine owners, ore suppliers and operators who need a capable processing partner.",
    img: "/media/field-crew.jpg",
    alt: "A site crew feeding ore through a crusher onto a washing channel",
    forWho: ["Mine owners and operators", "Ore suppliers", "Processing-site operators"],
    scope: [
      {
        title: "Ore processing and leaching",
        body: "Recovering gold from ore through leaching, starting from our base in Migori County, Kenya.",
        status: "What we do",
      },
      {
        title: "Shared operations",
        body: "Working alongside suitable site owners, operators and technical specialists.",
        status: "With partners",
      },
      {
        title: "New processing sites",
        body: "Planning and coordinating further sites in the region. These are not yet operating.",
        status: "In development",
      },
    ],
    topics: [
      "Having ore processed",
      "Operating a site together",
      "Developing a new processing site",
    ],
    cta: "Discuss processing",
    links: [{ href: "/process", label: "How processing works" }],
  },
  {
    id: "sourcing",
    type: "buyer",
    n: "02",
    name: "Gold sourcing & trade",
    line: "Commercial relationships between legitimate producers, suppliers and international buyers.",
    title: "Bringing legitimate supply and serious buyers together.",
    summary:
      "We build commercial relationships with gold producers, suppliers, trading companies and international buyers, and coordinate each opportunity individually.",
    img: "/media/field-nuggets.jpg",
    alt: "Gold nuggets held in an open hand",
    forWho: ["Gold and ore suppliers", "Mineral trading companies", "International gold buyers"],
    scope: [
      {
        title: "Sourcing relationships",
        body: "Speaking directly with producers and suppliers of gold, ore and concentrates.",
        status: "What we do",
      },
      {
        title: "Commercial coordination",
        body: "Bringing the right parties together and keeping communication clear on both sides.",
        status: "What we do",
      },
      {
        title: "Testing, documents and logistics",
        body: "Arranged with suitable specialists, according to the material, the parties and the countries involved.",
        status: "With partners",
      },
    ],
    topics: [
      "Buying gold, including longer-term supply",
      "Offering gold, ore or concentrates",
      "Availability and specifications, confirmed individually",
    ],
    cta: "Start a buyer enquiry",
    links: [
      { href: "/contact?type=supplier", label: "I am a supplier" },
      { href: "/process#how-we-work", label: "How we work" },
    ],
  },
  {
    id: "network",
    type: "mine",
    n: "03",
    name: "Mine & processing-site network",
    line: "A curated network of mine owners, gold suppliers, processing-site owners and operators.",
    title: "One trusted network across the gold value chain.",
    summary:
      "Base Aurum is developing a curated network of mineral producers, mine owners, gold suppliers, processing-site owners and operators. We welcome enquiries from suitable parties interested in working together.",
    img: "/media/field-shaft.jpg",
    alt: "Miners working a shaft, with a ladder and water pump",
    forWho: ["Mine owners and mining groups", "Gold holders and suppliers", "Processing-site owners with spare capacity"],
    scope: [
      {
        title: "Assessing each applicant",
        body: "We speak with every prospective partner and review the information relevant to them.",
        status: "What we do",
      },
      {
        title: "Introductions",
        body: "Where there is a suitable match, we arrange introductions and commercial discussions.",
        status: "With partners",
      },
      {
        title: "A private partner platform",
        body: "A members-only space for approved partners is a long-term goal. It is not available yet.",
        status: "In development",
      },
    ],
    topics: [
      "Joining the network",
      "Offering spare processing capacity",
      "Finding an operating or commercial partner",
    ],
    cta: "Choose your category",
    links: [{ href: "/about#sites", label: "Our sites and regions" }],
  },
  {
    id: "investors",
    type: "investor",
    n: "04",
    name: "Investors & project partnerships",
    line: "Conversations with investors and strategic partners about operations and regional projects.",
    title: "Building the regional gold value chain together.",
    summary:
      "We welcome discussions with investors and strategic partners interested in gold processing, mining operations, regional sourcing and the development of Africa's gold value chain.",
    img: "/media/field-nugget-hand.jpg",
    alt: "A large gold nugget held up to the light",
    forWho: ["Investors and finance partners", "Strategic and corporate partners", "Project developers"],
    scope: [
      {
        title: "Direct conversations",
        body: "An open first discussion about your interests, our operations and where they meet.",
        status: "What we do",
      },
      {
        title: "Project partnerships",
        body: "Processing plants, equipment, infrastructure and supply-chain financing, each assessed individually.",
        status: "With partners",
      },
      {
        title: "Regional projects",
        body: "Projects being developed beyond our completed sites in Kenya.",
        status: "In development",
      },
    ],
    topics: [
      "Developing a processing plant",
      "Financing equipment or infrastructure",
      "Strategic or corporate investment",
    ],
    cta: "Start an investor conversation",
    links: [{ href: "/opportunity", label: "The opportunity" }],
  },
  {
    id: "technical",
    type: "technical",
    n: "05",
    name: "Technical & supply-chain partnerships",
    line: "Working with equipment suppliers, laboratories, engineers, logistics and other specialists.",
    title: "The specialists behind every good operation.",
    summary:
      "Gold operations depend on good engineering, reliable testing and careful logistics. We welcome companies and professionals who can bring these skills to our work and our network.",
    img: "/media/field-pan.jpg",
    alt: "Gold concentrate in a pan, ready for testing",
    forWho: ["Geologists and engineers", "Laboratories and equipment suppliers", "Logistics and environmental specialists"],
    scope: [
      {
        title: "Identifying what is needed",
        body: "We define the technical and supply needs of our own operations and projects.",
        status: "What we do",
      },
      {
        title: "Specialist services",
        body: "Engineering, equipment, assay, environmental and logistics work is carried out with suitable partners.",
        status: "With partners",
      },
      {
        title: "A wider pool of specialists",
        body: "Building a group of trusted providers that network partners can also be introduced to.",
        status: "In development",
      },
    ],
    topics: [
      "Supplying equipment or machinery",
      "Laboratory, engineering or environmental services",
      "Logistics and supply-chain support",
    ],
    cta: "Offer your services",
    links: [{ href: "/services/network#join", label: "The partner network" }],
  },
];

/** The six kinds of partner who can apply to the network. */
export const MEMBERS: { type: string; name: string; body: string; img: string; alt: string }[] = [
  {
    type: "mine",
    name: "Mine owners and mining companies",
    body: "Holders of mining rights, operating mines, exploration projects and concessions.",
    img: "/assets/miners-belt.jpg",
    alt: "Miners at work in the gold belt",
  },
  {
    type: "supplier",
    name: "Gold and ore suppliers",
    body: "People and businesses with gold-bearing ore, concentrates or legally tradable gold.",
    img: "/media/field-sluice.jpg",
    alt: "Gold caught in the riffles of a washing table",
  },
  {
    type: "site",
    name: "Leaching and processing-site owners",
    body: "Owners of existing plants who want to receive clients or offer spare capacity.",
    img: "/assets/ore-handling.jpg",
    alt: "Ore being handled at a processing site",
  },
  {
    type: "technical",
    name: "Technical and service providers",
    body: "Geologists, engineers, laboratories, equipment suppliers, logistics operators and contractors.",
    img: "/media/field-pan.jpg",
    alt: "Gold concentrate in a pan",
  },
  {
    type: "buyer",
    name: "International gold buyers",
    body: "Established businesses seeking gold from Africa, including longer-term supply.",
    img: "/media/field-flakes.jpg",
    alt: "Fine gold recovered on a dark mat",
  },
  {
    type: "investor",
    name: "Investors and strategic partners",
    body: "People and institutions interested in projects, facilities, equipment or supply chains.",
    img: "/media/field-vein.jpg",
    alt: "Native gold in rock",
  },
];

/** Approved wording for anything about payment, pricing or delivery. */
export const TERMS_LONG =
  "Base Aurum prioritises safety, transparency and accountability throughout each engagement. Commercial terms and transaction procedures — including pricing, payment, settlement, logistics and delivery — are discussed and agreed on a case-by-case basis with the relevant parties, and documented before a transaction proceeds.";
export const TERMS_SHORT =
  "A transparent, carefully coordinated approach to every engagement, with commercial arrangements agreed individually.";
