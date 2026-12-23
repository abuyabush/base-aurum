// The business vocabulary: member types, what each one tells us, which checks
// we record, what they can submit, and the stages of deals and jobs.
// Change wording or fields here; the forms and pages follow.

/** The public website, which also holds the full terms and policies. */
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100";
/** The version people agree to when they apply. Match LEGAL_VERSION in web/lib/legal.ts. */
export const TERMS_VERSION = "Draft 1, 23 December 2026";

export type Field = {
  key: string;
  label: string;
  hint?: string;
  long?: boolean;
  options?: string[];
  required?: boolean;
};

export type MemberType = "mine" | "supplier" | "site" | "buyer" | "investor" | "service";

type TypeInfo = {
  label: string;
  plural: string;
  line: string;
  /** The due-diligence profile, completed privately after signing in. */
  profile: Field[];
  checks: string[];
  documents: string[];
  /** What this member submits. */
  kind: Kind;
};

export type Kind = "project" | "supply" | "capacity" | "requirement" | "interest" | "service";

const COMPANY: Field[] = [
  { key: "reg", label: "Company registration number", hint: "Leave blank if you are applying as an individual." },
  { key: "address", label: "Registered address", long: true },
  { key: "owners", label: "Who ultimately owns or controls the business", long: true, required: true, hint: "Full names, and roughly what share each person holds." },
];

export const TYPES: Record<MemberType, TypeInfo> = {
  mine: {
    label: "Mine owner or mining company",
    plural: "Mines",
    line: "Holders of mining rights, operating mines, exploration projects and concessions.",
    profile: [
      ...COMPANY,
      { key: "licence", label: "Licence or mining right", required: true, hint: "Type, number, issuing authority and expiry." },
      { key: "minerals", label: "Minerals", required: true },
      { key: "region", label: "Region", required: true, hint: "Region or county only. We will ask for exact locations privately if needed." },
      { key: "status", label: "Operating status", options: ["Exploration", "In development", "Operating", "Paused"], required: true },
      { key: "capacity", label: "Approximate capacity", hint: "For example, tonnes of ore a month." },
    ],
    checks: ["identity", "ownership", "contact", "licence", "origin", "environment", "sanctions"],
    documents: ["Mining licence", "Company registration", "Ownership record", "Environmental approval", "Technical report", "Other"],
    kind: "project",
  },
  supplier: {
    label: "Gold supplier or ore owner",
    plural: "Suppliers",
    line: "People and businesses with gold-bearing ore, concentrates or legally tradable gold.",
    profile: [
      ...COMPANY,
      { key: "authority", label: "Your authority to sell", required: true, hint: "Licence, permit, agency agreement or ownership record.", long: true },
      { key: "origin", label: "Where the material comes from", required: true, hint: "Country and region." },
      { key: "materials", label: "Type of material", options: ["Gold-bearing ore", "Concentrate", "Doré", "Refined gold", "More than one"], required: true },
    ],
    checks: ["identity", "ownership", "contact", "authority", "origin", "sanctions"],
    documents: ["Licence or permit", "Identity or company registration", "Proof of origin", "Assay report", "Authority to sell", "Other"],
    kind: "supply",
  },
  site: {
    label: "Processing-site owner",
    plural: "Processing sites",
    line: "Owners of leaching or processing plants who want to add them to our network and receive more clients.",
    profile: [
      ...COMPANY,
      { key: "role", label: "Are you the owner or the operator?", options: ["Owner", "Operator", "Owner and operator"], required: true },
      { key: "permits", label: "Permits held", required: true, long: true },
      { key: "process", label: "Process used", required: true, hint: "For example CIL, heap leach or gravity." },
      { key: "throughput", label: "Usual throughput", hint: "For example, tonnes a day." },
      { key: "region", label: "Region", required: true, hint: "Region or county only." },
    ],
    checks: ["identity", "ownership", "contact", "licence", "environment", "sanctions"],
    documents: ["Processing permit", "Company registration", "Environmental approval", "Site report", "Insurance", "Other"],
    kind: "capacity",
  },
  buyer: {
    label: "International gold buyer",
    plural: "Buyers",
    line: "Refiners, bullion dealers and institutions seeking gold from Africa.",
    profile: [
      ...COMPANY,
      { key: "mandate", label: "Buying mandate", required: true, long: true, hint: "Are you buying for yourself or for someone else? Who authorises purchases?" },
      { key: "business", label: "Type of business", options: ["Refiner", "Bullion dealer", "Jeweller or manufacturer", "Institution", "Trading company", "Other"], required: true },
      { key: "compliance", label: "Compliance requirements you work to", long: true },
    ],
    checks: ["identity", "ownership", "contact", "mandate", "sanctions"],
    documents: ["Company registration", "Ownership record", "Dealer or import licence", "Letter of mandate", "Compliance policy", "Other"],
    kind: "requirement",
  },
  investor: {
    label: "Investor or strategic partner",
    plural: "Investors",
    line: "People and institutions interested in projects, facilities, equipment or supply chains.",
    profile: [
      ...COMPANY,
      { key: "mandate", label: "Investment mandate", required: true, long: true },
      { key: "jurisdiction", label: "Jurisdiction", required: true, hint: "Where your investment entity is based and regulated." },
      { key: "qualification", label: "Investor status", hint: "For example, institutional or professional investor." },
    ],
    checks: ["identity", "ownership", "contact", "mandate", "funds", "sanctions"],
    documents: ["Company registration", "Ownership record", "Investor qualification", "Letter of mandate", "Signed NDA", "Other"],
    kind: "interest",
  },
  service: {
    label: "Technical or service provider",
    plural: "Service partners",
    line: "Geologists, engineers, laboratories, equipment suppliers, logistics and documentation specialists.",
    profile: [
      ...COMPANY,
      { key: "credentials", label: "Credentials and licences", required: true, long: true },
      { key: "geography", label: "Where you work", required: true },
      { key: "insurance", label: "Insurance cover" },
      { key: "references", label: "References", long: true },
    ],
    checks: ["identity", "ownership", "contact", "licence", "references", "sanctions"],
    documents: ["Professional licence", "Company registration", "Insurance", "Accreditation", "Reference", "Other"],
    kind: "service",
  },
};
export const TYPE_KEYS = Object.keys(TYPES) as MemberType[];
export const isType = (t: string): t is MemberType => Object.hasOwn(TYPES, t);

export const CHECKS: Record<string, { label: string; help: string }> = {
  identity: { label: "Identity and registration", help: "Person or company confirmed against official documents." },
  ownership: { label: "Beneficial ownership", help: "Who ultimately owns or controls the business." },
  contact: { label: "Contact details", help: "We spoke with them using details we found independently." },
  licence: { label: "Licences and permits", help: "Valid, in the right name, and checked with the issuing authority." },
  authority: { label: "Authority to sell", help: "They own the material or are allowed to sell it." },
  mandate: { label: "Mandate", help: "They are authorised to act for the money or company they represent." },
  origin: { label: "Legal origin", help: "Source of the material and the records that follow it." },
  environment: { label: "Environmental approval", help: "Approvals that apply to the site." },
  funds: { label: "Source of funds", help: "Where the money comes from, to the level the law requires." },
  references: { label: "References", help: "Spoken to and noted." },
  sanctions: { label: "Sanctions and AML screening", help: "Company, owners and countries screened." },
};
export const CHECK_STATUS = { open: "To do", passed: "Passed", na: "Not applicable", failed: "Not passed" } as const;

const MATERIAL: Field = { key: "material", label: "Material", options: ["Gold-bearing ore", "Concentrate", "Doré", "Refined gold"], required: true };

export const KINDS: Record<Kind, { label: string; plural: string; add: string; empty: string; matches: Kind[]; fields: Field[] }> = {
  project: {
    label: "Project",
    plural: "My projects",
    add: "Add a project",
    empty: "Tell us about a mine or project you would like support with.",
    matches: ["capacity", "interest", "service"],
    fields: [
      { key: "mineral", label: "Mineral", required: true },
      { key: "region", label: "Region", required: true, hint: "Region only, not exact coordinates." },
      { key: "seeking", label: "What you are looking for", options: ["Processing partner", "Operating partner", "Investment", "Equipment or services", "More than one"], required: true },
      { key: "stage", label: "Stage", options: ["Exploration", "In development", "Operating", "Paused"], required: true },
      { key: "details", label: "Details", long: true },
    ],
  },
  supply: {
    label: "Material offer",
    plural: "My submissions",
    add: "Submit material",
    empty: "Tell us about gold, ore or concentrate you would like to sell or have processed.",
    matches: ["requirement", "capacity"],
    fields: [
      MATERIAL,
      { key: "region", label: "Origin", required: true, hint: "Country and region." },
      { key: "quantity", label: "Indicative quantity", required: true, hint: "An estimate. It is confirmed later by weighing and assay." },
      { key: "assay", label: "Assay available?", options: ["Yes", "No", "In progress"], required: true },
      { key: "seeking", label: "What you would like", options: ["Sell", "Have processed", "Either"], required: true },
      { key: "details", label: "Details", long: true },
    ],
  },
  capacity: {
    label: "Processing capacity",
    plural: "My facilities",
    add: "Add a facility",
    empty: "Tell us about a site with capacity to offer.",
    matches: ["supply", "project"],
    fields: [
      { key: "process", label: "Process", required: true },
      { key: "region", label: "Region", required: true },
      { key: "available", label: "Available capacity", required: true, hint: "For example, tonnes a week." },
      { key: "material", label: "Material accepted", required: true },
      { key: "terms", label: "Service terms", long: true, hint: "Only seen by Base Aurum." },
    ],
  },
  requirement: {
    label: "Buying requirement",
    plural: "My requirements",
    add: "Add a requirement",
    empty: "Tell us what you are looking to buy.",
    matches: ["supply"],
    fields: [
      MATERIAL,
      { key: "grade", label: "Purity or grade" },
      { key: "quantity", label: "Quantity", required: true },
      { key: "frequency", label: "How often", options: ["Once", "Monthly", "Quarterly", "To be agreed"], required: true },
      { key: "destination", label: "Destination country", required: true },
      { key: "details", label: "Compliance and other requirements", long: true },
    ],
  },
  interest: {
    label: "Investment interest",
    plural: "My interests",
    add: "Add an interest",
    empty: "Tell us which kinds of project you would like to discuss.",
    matches: ["project", "capacity"],
    fields: [
      { key: "seeking", label: "Area", options: ["Processing plants", "Mining operations", "Equipment and infrastructure", "Supply-chain finance", "Strategic investment"], required: true },
      { key: "region", label: "Countries or regions", required: true },
      { key: "range", label: "Usual size of investment" },
      { key: "details", label: "Details", long: true },
    ],
  },
  service: {
    label: "Service",
    plural: "My services",
    add: "Add a service",
    empty: "Tell us about a service you can provide.",
    matches: ["project", "capacity"],
    fields: [
      { key: "service", label: "Service", options: ["Geology", "Engineering", "Laboratory and assay", "Equipment", "Logistics", "Environmental", "Documentation", "Other"], required: true },
      { key: "region", label: "Where you can work", required: true },
      { key: "details", label: "Details", long: true, required: true },
    ],
  },
};

export const MEMBER_STATUS: Record<string, string> = {
  new: "New",
  review: "In review",
  approved: "Approved",
  declined: "Declined",
  suspended: "Suspended",
};
export const LISTING_STATUS: Record<string, string> = { submitted: "Being reviewed", open: "Active", closed: "Closed" };

export const DEAL_STATUS: Record<string, string> = {
  discussion: "In discussion",
  checks: "Checks in progress",
  terms: "Terms being agreed",
  active: "In progress",
  done: "Completed",
  stopped: "Stopped",
};
/** A starting point only. Every deal's steps can be changed. */
export const FIRST_STEPS = ["Introductory meeting", "Checks agreed", "Documents reviewed", "Terms agreed in writing"];

export const JOB_STAGES: Record<string, string> = {
  received: "Material received",
  sampling: "Sampling",
  processing: "Processing",
  assay: "Assay and report",
  closed: "Closed out",
};

/** Checks a submitted form against its fields. Returns the clean values or a message. */
export function readFields(fields: Field[], form: FormData, prefix = ""): { data: Record<string, string>; error?: string } {
  const data: Record<string, string> = {};
  for (const f of fields) {
    const v = String(form.get(prefix + f.key) ?? "").trim().slice(0, 3000);
    if (f.required && !v) return { data, error: `Please fill in “${f.label}”.` };
    if (v && f.options && !f.options.includes(v)) return { data, error: `Please choose an option for “${f.label}”.` };
    data[f.key] = v;
  }
  return { data };
}

export const DEAL_DOCS = ["Agreement", "Assay report", "Export document", "Logistics document", "Letter", "Other"];

/** What each member sees first on their own dashboard. */
export const HOME: Record<MemberType, { intro: string; tiles: ("submissions" | "opportunities" | "deals" | "jobs" | "documents")[] }> = {
  mine: { intro: "Your projects, operations and requests in one private place.", tiles: ["submissions", "jobs", "deals", "documents"] },
  supplier: { intro: "Your material, checks and deals in one private place.", tiles: ["submissions", "deals", "jobs", "documents"] },
  site: { intro: "Your facilities, capacity and assigned work in one private place.", tiles: ["submissions", "jobs", "deals", "documents"] },
  buyer: { intro: "Your requirements, matched opportunities and deals in one private place.", tiles: ["submissions", "opportunities", "deals", "documents"] },
  investor: { intro: "Your interests, project summaries and discussions in one private place.", tiles: ["submissions", "opportunities", "deals", "documents"] },
  service: { intro: "Your services and assigned work in one private place.", tiles: ["submissions", "opportunities", "deals", "documents"] },
};
