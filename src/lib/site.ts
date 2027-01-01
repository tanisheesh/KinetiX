import type { Metadata } from "next";

/** Canonical origin without a trailing slash. Override with NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://kinetix.tanisheesh.in"
).replace(/\/$/, "");

export const SITE_TITLE = "KinetiX — Arduino Pick-and-Place Robot Simulator";

export const SITE_DESCRIPTION =
  "Drive a 3D digital twin of an Arduino pick-and-place robot. Watch its sonar, motors and state machine live, then download the matching firmware sketch.";

export const REPO_URL = "https://github.com/tanisheesh/KinetiX";
export const AUTHOR_URL = "https://tanisheesh.in";
export const CONTACT_EMAIL = "hi@tanisheesh.in";
export const SPONSOR_URL = "https://github.com/sponsors/tanisheesh";
export const COFFEE_URL = "https://buymeacoffee.com/tanisheesh";

interface SitePage {
  href: string;
  code: string;
  label: string;
  shortLabel: string;
  summary: string;
}

/** Main pages in menu order; the navbar, footer and /llms.txt all read this list. */
export const SITE_PAGES: SitePage[] = [
  {
    href: "/",
    code: "01",
    label: "SPECIFICATION",
    shortLabel: "SPEC",
    summary: "Overview of the robot, its five states and twelve mission steps.",
  },
  {
    href: "/playground",
    code: "02",
    label: "3D PLAYGROUND",
    shortLabel: "STAGE",
    summary: "Interactive 3D simulator with live sonar, motor and firmware panels.",
  },
  {
    href: "/hardware",
    code: "03",
    label: "HARDWARE & WIRING",
    shortLabel: "WIRING",
    summary: "Pin map, datasheet values, wiring diagram and the Arduino sketch.",
  },
  {
    href: "/how-it-works",
    code: "04",
    label: "KINEMATICS & MATH",
    shortLabel: "MATH",
    summary: "Sonar, servo, H-bridge and differential drive equations.",
  },
];

interface PageInfo {
  title: string;
  description: string;
  path: string;
}

/** Metadata for a sub page. The social title and URL follow the page, not the home page. */
export function pageMetadata({ title, description, path }: PageInfo): Metadata {
  const fullTitle = `${title} | KinetiX`;
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: "KinetiX" }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "KinetiX",
      url: path,
      title: fullTitle,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}
