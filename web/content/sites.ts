// Base Aurum's footprint: leaching sites, HQ and the sourcing network.
// Used by the home page's 3D East Africa map and its accessible list.
// Coordinates are approximate (town / district centres), good enough for a
// stylised map, not for navigation.

export type SiteStatus = "hq" | "completed" | "development" | "sourcing";

export type Site = {
  id: string;
  name: string;
  country: string;
  status: SiteStatus;
  line: string;
  lon: number;
  lat: number;
};

export const SITES: Site[] = [
  {
    id: "nairobi",
    name: "Nairobi",
    country: "Kenya",
    status: "hq",
    line: "Headquarters: trading desk, compliance and investor relations.",
    lon: 36.82,
    lat: -1.29,
  },
  {
    id: "nyatike",
    name: "Nyatike (Osiri)",
    country: "Kenya",
    status: "completed",
    line: "Our first carbon-in-leach site, in Migori County's richest informal gold zone.",
    lon: 34.1,
    lat: -0.95,
  },
  {
    id: "rakwaro",
    name: "Rakwaro, Rongo",
    country: "Kenya",
    status: "completed",
    line: "Second completed leaching site, Rongo Constituency, Migori County.",
    lon: 34.6,
    lat: -0.77,
  },
  {
    id: "geita",
    name: "Geita",
    country: "Tanzania",
    status: "development",
    line: "Leaching project in the Lake Victoria Goldfields.",
    lon: 32.2,
    lat: -2.87,
  },
  {
    id: "karamoja",
    name: "Karamoja",
    country: "Uganda",
    status: "development",
    line: "Leaching project in north-eastern Uganda's gold belt.",
    lon: 34.6,
    lat: 2.6,
  },
  // Sourcing network: every counterparty is subject to KYC and OECD due diligence.
  { id: "kakamega", name: "Kakamega", country: "Kenya", status: "sourcing", line: "Sourcing region, subject to KYC and OECD due diligence.", lon: 34.75, lat: 0.28 },
  { id: "kahama", name: "Kahama · Tarime · Chunya", country: "Tanzania", status: "sourcing", line: "Lake Victoria Goldfields and southern belt sourcing, subject to KYC and OECD due diligence.", lon: 32.6, lat: -3.8 },
  { id: "mubende", name: "Mubende · Busia", country: "Uganda", status: "sourcing", line: "Sourcing region, subject to KYC and OECD due diligence.", lon: 31.4, lat: 0.56 },
  { id: "ituri", name: "Ituri", country: "DR Congo", status: "sourcing", line: "High-risk area: sourcing only under OECD due diligence for conflict-affected regions.", lon: 30.25, lat: 1.56 },
  { id: "kivu", name: "South Kivu", country: "DR Congo", status: "sourcing", line: "High-risk area: sourcing only under OECD due diligence for conflict-affected regions.", lon: 28.86, lat: -2.5 },
  { id: "nile", name: "Nile State · Nubian Desert", country: "Sudan", status: "sourcing", line: "High-risk area: sourcing only under OECD due diligence for conflict-affected regions.", lon: 33.9, lat: 17.7 },
];

export const STATUS_LABEL: Record<SiteStatus, string> = {
  hq: "Headquarters",
  completed: "Completed",
  development: "In development",
  sourcing: "Sourcing network",
};

// Simplified country outlines [lon, lat], hand-drawn at low resolution for a
// stylised map. DR Congo and Sudan are clipped to the part that matters here.
export const COUNTRIES: { name: string; labelAt: [number, number]; ring: [number, number][] }[] = [
  {
    name: "Kenya",
    labelAt: [38.2, 0.6],
    ring: [
      [33.9, 0.1], [34.1, 1.2], [34.6, 1.9], [35.0, 3.5], [35.9, 4.6], [36.9, 4.4], [38.1, 3.6],
      [39.6, 3.4], [40.0, 4.0], [41.0, 4.0], [41.9, 3.9], [41.0, 2.8], [41.0, -0.9], [41.6, -1.7],
      [40.9, -2.3], [40.1, -3.3], [39.2, -4.7], [37.7, -3.7], [37.6, -3.0], [33.9, -1.0],
    ],
  },
  {
    name: "Uganda",
    labelAt: [32.4, 1.7],
    ring: [
      [29.6, -1.4], [30.8, -1.0], [33.9, -1.0], [33.9, 0.1], [34.1, 1.2], [34.6, 1.9], [35.0, 3.5],
      [34.0, 4.2], [33.0, 3.9], [31.9, 3.6], [30.8, 3.5], [30.9, 2.4], [30.0, 1.3], [29.6, 0.0],
    ],
  },
  {
    name: "Tanzania",
    labelAt: [34.8, -6.2],
    ring: [
      [30.8, -1.0], [33.9, -1.0], [37.6, -3.0], [37.7, -3.7], [39.2, -4.7], [38.8, -6.5], [39.5, -7.1],
      [39.4, -8.5], [40.4, -10.4], [39.5, -10.9], [38.4, -11.3], [36.7, -11.6], [35.3, -11.4],
      [34.6, -11.5], [34.0, -10.0], [33.9, -9.4], [32.9, -9.4], [31.1, -8.6], [30.6, -7.6],
      [29.6, -6.2], [29.4, -4.4], [30.7, -3.4], [30.5, -2.4],
    ],
  },
  {
    name: "DR Congo",
    labelAt: [26.6, -3.0],
    ring: [
      [24.0, 5.0], [27.4, 5.1], [29.0, 4.5], [30.8, 3.5], [30.9, 2.4], [30.0, 1.3], [29.6, -1.4],
      [29.0, -2.8], [29.2, -4.5], [29.6, -6.2], [30.6, -8.3], [28.9, -8.5], [28.4, -11.0], [24.0, -11.0],
    ],
  },
  {
    name: "Sudan",
    labelAt: [30.0, 15.0],
    ring: [
      [25.0, 22.0], [36.9, 22.0], [37.3, 21.0], [38.6, 18.0], [36.5, 14.3], [36.1, 12.7], [35.2, 10.3],
      [34.0, 9.5], [32.9, 12.2], [32.1, 12.0], [30.0, 10.3], [27.0, 9.6], [24.6, 8.7], [23.5, 8.7],
      [23.9, 10.6], [22.9, 11.4], [22.4, 12.6], [21.9, 15.6], [23.9, 15.7], [24.0, 19.5], [25.0, 20.0],
    ],
  },
];
