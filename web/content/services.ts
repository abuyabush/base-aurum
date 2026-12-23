// The service catalogue: five connected business areas, in the order a
// visitor meets them. `type` matches an enquiry type in
// components/ContactForm.tsx, so each page opens the form with it chosen.
//
// Keep wording factual. Every "scope" line says whether it is something we do,
// something we coordinate with partners, or something we are developing.
// Never promise stock, prices, returns, payment terms or delivery.
//
// Plants: the two in Migori are ours and are rented to clients in turn. We do
// not leach full time as a company. Plants in Tanzania and Uganda belong to
// partners; we help clients find one. Availability is always confirmed.

export type Scope = "What we do" | "Our plants" | "With partners" | "In development" | "After approval";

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
  /** How this area supports another one. */
  feeds: { to: string; text: string };
  cta: string;
  links: { href: string; label: string }[];
};

export const SERVICES: Service[] = [
  {
    id: "operations",
    type: "processing",
    n: "01",
    name: "Gold Operations & Processing",
    line: "Leaching plants to rent, ore processing, recovery, assay and operational services.",
    title: "Gold operations, from ore to recovery.",
    summary:
      "This is where Base Aurum began. We own two leaching plants in Migori County, Kenya, and rent them to clients who have ore to process. When one client finishes, the plant becomes available to the next. If you need a plant somewhere else, we can look for one through our network.",
    img: "/media/field-crew.jpg",
    alt: "A site crew feeding ore through a crusher onto a washing channel",
    forWho: ["Ore owners who need a plant", "Mine owners and operators", "Plant owners who want more clients"],
    scope: [
      {
        title: "Leaching plants to rent",
        body: "Two plants in Migori County, Kenya, used by clients in turn. Tell us about your ore and timing, and we will confirm when a plant is free.",
        status: "Our plants",
      },
      {
        title: "Assay and operational services",
        body: "Sampling, testing and site support, on site or with a suitable laboratory or specialist.",
        status: "With partners",
      },
      {
        title: "Plants in Tanzania and Uganda",
        body: "We can help you find a suitable leaching plant through partners in our network. These plants belong to their owners.",
        status: "With partners",
      },
    ],
    topics: ["Renting a plant in Migori", "Finding a plant in Tanzania or Uganda", "Adding your own plant to our network"],
    feeds: { to: "trade", text: "Clients who recover gold can ask about buyers through our trade work." },
    cta: "Ask about a plant",
    links: [
      { href: "/about#sites", label: "See our plants" },
      { href: "/process", label: "How processing works" },
    ],
  },
  {
    id: "trade",
    type: "buyer",
    n: "02",
    name: "International Gold Trade",
    line: "Connecting African gold suppliers with international refiners, bullion dealers and institutional buyers.",
    title: "African supply, international buyers.",
    summary:
      "We connect legitimate African gold suppliers with international refiners, bullion dealers and institutional buyers, and coordinate each opportunity individually.",
    img: "/media/field-nuggets.jpg",
    alt: "Gold nuggets held in an open hand",
    forWho: ["Refiners and bullion dealers", "Institutional and trade buyers", "Gold suppliers and producers"],
    scope: [
      {
        title: "Supplier and buyer relationships",
        body: "Speaking directly with both sides, and learning what each one needs before any introduction.",
        status: "What we do",
      },
      {
        title: "Commercial coordination",
        body: "Bringing the right parties together and keeping communication clear from first contact to agreement.",
        status: "What we do",
      },
      {
        title: "Longer-term supply",
        body: "Building dependable, recurring supply relationships. Availability is always confirmed individually.",
        status: "In development",
      },
    ],
    topics: [
      "Buying gold, including longer-term supply",
      "Offering gold, ore or concentrates",
      "Specifications and availability, confirmed individually",
    ],
    feeds: { to: "supply-chain", text: "Each agreement is supported by testing, checks, documents and logistics." },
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
    name: "Mining & Site Network",
    line: "A private network of mines, ore owners, leaching facilities, processing sites and mining operators.",
    title: "A private network of mines and sites.",
    summary:
      "Base Aurum is developing a curated network of mineral producers, mine owners, gold suppliers, processing-site owners and operators. Plant owners are welcome to add their plants, so that together we can serve more clients in more places.",
    img: "/media/field-shaft.jpg",
    alt: "Miners working a shaft, with a ladder and water pump",
    forWho: ["Mine owners and mining groups", "Ore owners and gold holders", "Leaching and processing-site owners"],
    scope: [
      {
        title: "Assessing each applicant",
        body: "We speak with every prospective partner and review the information relevant to them.",
        status: "What we do",
      },
      {
        title: "More plants, more clients",
        body: "Owners can add a plant to our network. When a client needs one that fits, we get in touch. The plant stays yours.",
        status: "With partners",
      },
      {
        title: "Introductions",
        body: "Where there is a suitable match, we arrange introductions and commercial discussions.",
        status: "With partners",
      },
      {
        title: "Private member accounts",
        body: "Each approved partner has a private dashboard for their profile, documents and opportunities.",
        status: "After approval",
      },
    ],
    topics: ["Joining the network", "Adding your plant to our network", "Finding an operating or commercial partner"],
    feeds: { to: "operations", text: "Members bring the ore, and the plants that give clients more places to process it." },
    cta: "Choose your category",
    links: [{ href: "/about#sites", label: "Our plants and regions" }],
  },
  {
    id: "investment",
    type: "investor",
    n: "04",
    name: "Investment & Project Partnerships",
    line: "Connecting capital with carefully assessed gold projects, processing facilities and supply-chain opportunities.",
    title: "Connecting capital with carefully assessed projects.",
    summary:
      "We welcome discussions with investors and strategic partners interested in gold processing, mining operations, regional sourcing and the development of Africa's gold value chain.",
    img: "/media/field-nugget-hand.jpg",
    alt: "A large gold nugget held up to the light",
    forWho: ["Investors and finance partners", "Strategic and corporate partners", "Project owners seeking capital"],
    scope: [
      {
        title: "Direct conversations",
        body: "A first discussion about your interests, our operations and where they meet.",
        status: "What we do",
      },
      {
        title: "Project partnerships",
        body: "Processing plants, equipment, infrastructure and supply-chain financing, each assessed individually.",
        status: "With partners",
      },
      {
        title: "Growing the plant network",
        body: "Improving plants and adding new ones, so that more clients can be served.",
        status: "In development",
      },
    ],
    topics: ["Developing a processing plant", "Financing equipment or infrastructure", "Strategic or corporate investment"],
    feeds: { to: "network", text: "Capital helps sites and projects in the network to grow." },
    cta: "Start an investor conversation",
    links: [{ href: "/opportunity", label: "The opportunity" }],
  },
  {
    id: "supply-chain",
    type: "technical",
    n: "05",
    name: "Gold Supply Chain Services",
    line: "Assay coordination, due diligence, logistics coordination, export documentation and transaction management.",
    title: "The careful work behind every agreement.",
    summary:
      "Good relationships need good records. We coordinate the testing, checks, documents and logistics that support each engagement, together with laboratories, engineers, logistics companies and other specialists.",
    img: "/media/field-pan.jpg",
    alt: "Gold concentrate in a pan, ready for testing",
    forWho: ["Suppliers and buyers in an engagement", "Laboratories, engineers and equipment suppliers", "Logistics and documentation specialists"],
    scope: [
      {
        title: "Due diligence and coordination",
        body: "Organising the checks that suit the material, the parties and the countries involved, and keeping everyone informed.",
        status: "What we do",
      },
      {
        title: "Assay, logistics and export documents",
        body: "Arranged with suitable laboratories, carriers and licensed specialists.",
        status: "With partners",
      },
      {
        title: "A wider pool of specialists",
        body: "Building a group of dependable providers for our own work and for network members.",
        status: "In development",
      },
    ],
    topics: ["Assay and documentation support", "Equipment, engineering or laboratory services", "Logistics and supply-chain support"],
    feeds: { to: "investment", text: "Clear records give investors and partners a sounder basis for decisions." },
    cta: "Talk about services",
    links: [{ href: "/services/network#join", label: "Join as a service provider" }],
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
    body: "Owners of existing plants who want to add them to our network and receive more clients.",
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
