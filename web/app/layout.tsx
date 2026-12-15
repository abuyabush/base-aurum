import type { Metadata } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import "./globals.css";
import "./v2.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { ConversationProvider } from "@/components/Conversation";
import {
  SITE_URL,
  SITE_NAME,
  SITE_TAGLINE,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  YOUTUBE_CHANNEL_URL,
} from "@/lib/site";

// Brand type: Bodoni Moda (a high-contrast Didone, with a large optical size
// for hairline serifs at display sizes) for headings, Manrope for the rest.
const serif = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Base Aurum | African Gold. Global Confidence.",
    template: "%s | Base Aurum",
  },
  description:
    "Base Aurum is an African gold company headquartered in Nairobi, Kenya: gold processing, gold trading and connecting East African mineral producers to verified international markets.",
  icons: { icon: "/brand/ba-favicon.svg", apple: "/brand/ba-favicon.png" },
  openGraph: {
    type: "website",
    siteName: "Base Aurum",
    title: "Base Aurum | African Gold. Global Confidence.",
    description:
      "Gold processing, gold trading and verified connections between East African mineral producers and international markets.",
    images: [{ url: "/media/pour-hero-hd.jpg" }],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  description: SITE_TAGLINE,
  url: SITE_URL,
  logo: `${SITE_URL}/brand/ba-monogram-gold.png`,
  contactPoint: {
    "@type": "ContactPoint",
    email: CONTACT_EMAIL,
    telephone: CONTACT_PHONE,
    contactType: "customer service",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Nairobi",
    addressCountry: "KE",
  },
  sameAs: [YOUTUBE_CHANNEL_URL],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body id="top">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <ConversationProvider>
        <Nav />
        {children}
        <Footer />
        </ConversationProvider>
      </body>
    </html>
  );
}
