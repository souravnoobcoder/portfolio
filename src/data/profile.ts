/**
 * Single source of truth for all portfolio content.
 *
 * Privacy: client brand names are intentionally generalized (e.g. "tier-1 US
 * sports & entertainment streaming platforms" instead of naming the partners).
 * Employer names and measurable impact are kept. Update freely — every section
 * renders from this file.
 */

export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
  icon: "linkedin" | "github";
}

export interface SkillGroup {
  title: string;
  skills: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location?: string;
  employment?: string;
  current?: boolean;
  bullets: string[];
}

export interface Project {
  title: string;
  blurb: string;
  platforms: Platform[];
  /** Subset of `platforms` whose builds are in store review, not yet live. */
  inReview?: Platform[];
  highlights: string[];
  tags: string[];
  /** Cover art in /public/img, one hue per title. */
  cover: string;
}

export interface OpenSourceItem {
  name: string;
  repo: string;
  description: string;
  tags: string[];
  href: string;
  license?: string;
  /** optional live demo / showcase URL */
  demo?: string;
  cover: string;
}

export interface Education {
  degree: string;
  school: string;
  period: string;
  detail?: string;
}

export const profile = {
  name: "Sourav Rawat",
  role: "Senior Android Developer",
  location: "Noida, India",
  experience: "4+ years",
  available: "Open to senior Android & multiplatform roles",
  heroTagline:
    "I build Android apps and SDKs in Kotlin and Compose. My panel SDK runs inside two tier-1 US streaming apps with millions of viewers, on Android TV, Fire TV, and phones.",
  summary:
    "Senior Android Developer with 4+ years building mobile apps, Android TV and Fire TV apps, and SDKs in Kotlin, Jetpack Compose, and Clean Architecture. Lately that means a Compose panel SDK that partners embed in their video player, and a streaming app I moved to Compose Multiplatform. I also wrote the shared Kotlin Multiplatform business layer that the iOS, tvOS, and web teams use.",
  summaryMore:
    "Most of my work is playback, TV focus, and subscriptions: Media3 / ExoPlayer with HLS, Widevine DRM, and ad insertion; D-pad navigation; and billing on Google Play, Amazon, and the App Store with server-side verification. I'd rather ship one well-tested implementation than four that drift apart, and I write SDK docs and sample apps for the people who integrate them.",
  email: "souravrawat77777777@gmail.com",
  resumeUrl: "/resume.pdf",
} as const;

/** Target platforms: the columns of the platform matrix under the screen. */
export const platforms = ["Android", "Android TV", "Fire TV", "iOS", "tvOS"] as const;

export type Platform = (typeof platforms)[number];

export const navLinks: NavLink[] = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Toolkit", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

export const socials: SocialLink[] = [
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/sourav-rawat-android-dev",
    handle: "sourav-rawat-android-dev",
    icon: "linkedin",
  },
  {
    label: "GitHub",
    href: "https://github.com/souravnoobcoder",
    handle: "souravnoobcoder",
    icon: "github",
  },
];

export const skillGroups: SkillGroup[] = [
  { title: "Languages", skills: ["Kotlin", "Java"] },
  {
    title: "Multiplatform",
    skills: [
      "Kotlin Multiplatform (KMP)",
      "Compose Multiplatform on Android, iOS and tvOS",
      "Shared KMP data layers",
    ],
  },
  {
    title: "UI",
    skills: ["Jetpack Compose", "XML Layouts", "Material Design", "D-pad / TV UI", "Adaptive layouts"],
  },
  {
    title: "TV Platforms",
    skills: ["Android TV", "Amazon Fire TV", "Apple TV / tvOS", "Leanback", "Custom launchers", "AOSP"],
  },
  {
    title: "Media & Playback",
    skills: ["Media3 / ExoPlayer", "HLS", "Widevine DRM", "Subtitles (WebVTT)", "Ad insertion", "AVPlayer (iOS)"],
  },
  {
    title: "Billing",
    skills: [
      "StoreKit 2",
      "Google Play Billing",
      "Amazon IAP",
      "Subscriptions & free trials",
      "Proration & grace periods",
      "Entitlement gating",
      "Server-side verification (Play Developer API + RTDN, Amazon RTN / RVS)",
    ],
  },
  {
    title: "Architecture",
    skills: ["Clean Architecture", "MVVM", "Multi-module", "SDK / public API design"],
  },
  {
    title: "Async",
    skills: ["Coroutines", "Flow / StateFlow", "RxJava / RxAndroid"],
  },
  {
    title: "Networking",
    skills: ["Ktor Client", "REST APIs", "WebSockets", "WiFi NSD", "WiFi P2P"],
  },
  {
    title: "Data & DI",
    skills: ["Room", "Realm", "SQLite", "Firebase", "Hilt", "Koin"],
  },
  {
    title: "Testing & Quality",
    skills: ["Unit testing (JUnit)", "Compose UI testing", "Screenshot testing", "Code reviews"],
  },
  {
    title: "Release & CI",
    skills: ["Fastlane", "GitHub Actions", "Automated Play / Appstore publishing", "Staged rollout"],
  },
  {
    title: "Performance",
    skills: ["Startup and render profiling", "Crash triage", "Memory and battery optimization"],
  },
  {
    title: "Tooling",
    skills: ["Android Studio", "Gradle", "Git", "Play Console", "Amazon Developer Console", "Firebase Console"],
  },
];

export const experience: ExperienceItem[] = [
  {
    role: "Senior Android Developer",
    company: "TVID Services",
    period: "Jun 2024 – Present",
    location: "Noida, India",
    current: true,
    bullets: [
      "Architected one Jetpack Compose panel SDK for Android TV, Fire TV, and mobile. Partners embed it in their production apps, including two tier-1 US streaming apps with millions of viewers; a third is in progress.",
      "Wrote the SDK's data and business-logic layer in Kotlin Multiplatform, adopted by the iOS, tvOS, and web teams instead of four separate rewrites.",
      "Led a streaming app's move to Compose Multiplatform: one codebase for Android, Android TV, Fire TV, iOS, and tvOS, all live in their stores.",
      "Shipped subscriptions on iOS, tvOS, Android mobile, Android TV, and Fire TV with StoreKit 2, Google Play Billing, and Amazon IAP, verified server-side. On Play and Amazon: trials, proration, grace periods, and restore. Amazon IAP also ships in several Fire TV apps.",
      "Shipped rent and buy (one-time purchases) on Android mobile and Android TV, with offers the team creates and edits in an admin panel, and on Fire TV with a fixed catalogue.",
      "Fixed a black-screen playback failure on Samsung TV by tuning player buffers, unblocking a team that had been stuck on it for two months.",
      "Automated Play and Amazon Appstore releases with Fastlane and GitHub Actions, turning a multi-hour manual release into one command.",
    ],
  },
  {
    role: "Android Developer",
    company: "Hitech Global",
    period: "Jun 2023 – Apr 2024",
    location: "New Delhi, India",
    employment: "Full-time, hybrid",
    bullets: [
      "Built device-to-device pairing and TV remote-control features (navigation, app launching) using WiFi NSD, sockets, and Android sensors, including service discovery, socket lifecycle, and reconnection handling.",
      "Engineered a news app and an Android TV news platform with curated YouTube and live HLS streams via ExoPlayer and the YouTube Player API, auto-played by category.",
      "Redesigned a launcher UI/UX with deep linking, increasing user engagement by 35%.",
      "Resolved critical stability issues to reach a 97% crash-free rate and improved API data handling.",
    ],
  },
  {
    role: "Android Developer",
    company: "Hitech Global",
    period: "Apr 2022 – May 2023",
    employment: "Part-time, remote",
    bullets: [
      "Contributed to Android TV launcher development (Leanback) and AOSP platform tasks.",
      "Implemented Android cryptography features for secure on-device data handling.",
      "Developed WebView modules integrating HTML / CSS / JavaScript with native bridges.",
      "Built a mobile companion news app with HLS streaming via ExoPlayer and the YouTube Player API.",
    ],
  },
  {
    role: "Android Intern",
    company: "Hitech Global",
    period: "Dec 2021 – Apr 2022",
    bullets: [
      "Built video-streaming proof-of-concept apps and a Leanback-based Android TV launcher; contributed to AOSP tasks.",
    ],
  },
];

export const projects: Project[] = [
  {
    title: "Cross-Platform Panel SDK",
    blurb:
      "A Jetpack Compose panel SDK that partners embed inside their video player. It runs in two tier-1 US sports and entertainment streaming apps, serving millions of viewers.",
    platforms: ["Android", "Android TV", "Fire TV"],
    highlights: [
      "Platform-adaptive UI for TV and mobile from a single Compose SDK",
      "Shared KMP data layer, reused by the iOS, tvOS, and web teams",
      "Public API is versioned and backwards-compatible, with unit, Compose UI, and screenshot tests",
    ],
    tags: ["Jetpack Compose", "KMP", "SDK design"],
    cover: "cover-panel-sdk",
  },
  {
    title: "Streaming App on Compose Multiplatform",
    blurb:
      "Moved a streaming app from Jetpack Compose to Compose Multiplatform, so one codebase now ships to Android mobile, Android TV, Fire TV, iOS, and tvOS.",
    platforms: ["Android", "Android TV", "Fire TV", "iOS", "tvOS"],
    highlights: [
      "Compose Multiplatform replaced parallel platform builds",
      "Adaptive layouts for phones, tablets, and large screens",
      "Siri Remote swipes drive the same fixed-focus model as Android TV",
      "Live on Google Play, the Amazon Appstore, and the App Store for iOS and tvOS",
    ],
    tags: ["Compose Multiplatform", "Kotlin", "tvOS"],
    cover: "cover-cmp",
  },
  {
    title: "Subscriptions on Three Stores",
    blurb:
      "Auto-renewing subscriptions live on Google Play, Amazon, and the App Store, with access gated on entitlements the server has verified.",
    platforms: ["Android", "Android TV", "Fire TV", "iOS", "tvOS"],
    highlights: [
      "StoreKit 2, Google Play Billing, and Amazon IAP behind one interface, live on iOS, tvOS, Android mobile, Android TV, and Fire TV",
      "Rent and buy (one-time purchases) live on Android mobile and Android TV, with offers created and edited in an admin panel; on Fire TV with a fixed catalogue",
      "On Play and Amazon: free trials, proration on upgrade and downgrade, grace periods, and restore",
      "Server-side verification with Play RTDN and Amazon RTN / RVS",
      "D-pad-friendly paywall; Amazon IAP shipped in multiple Fire TV apps",
    ],
    tags: ["StoreKit 2", "Google Play Billing", "Amazon IAP"],
    cover: "cover-billing",
  },
  {
    title: "Live-Streaming SDK",
    blurb:
      "A Leanback and mobile-compatible Kotlin SDK that powers a partner's live streaming on Android TV, Fire TV, and mobile.",
    platforms: ["Android", "Android TV", "Fire TV"],
    highlights: [
      "Kotlin SDK that works with both Leanback TV and mobile apps",
      "Also integrated by partners on mobile and connected platforms",
    ],
    tags: ["Kotlin SDK", "Leanback", "Android TV"],
    cover: "cover-live",
  },
  {
    title: "Streaming Media App",
    blurb:
      "UI, Media3 / ExoPlayer playback, and D-pad navigation for a streaming app's phone, Android TV, and Fire TV builds, live on Google Play and the Amazon Appstore.",
    platforms: ["Android", "Android TV", "Fire TV"],
    highlights: [
      "Media3 / ExoPlayer playback on phone and TV",
      "D-pad navigation on Android TV and Fire TV",
    ],
    tags: ["Media3", "Android TV", "Fire TV"],
    cover: "cover-media",
  },
];

export const openSource: OpenSourceItem[] = [
  {
    name: "RokuFocus",
    repo: "roku-focus-list",
    description:
      "A Jetpack Compose library for Roku-style fixed-focus D-pad navigation on Android TV and Fire TV: grid layouts, wrap-around, key-repeat, and predictable focus traversal. Extended to Apple TV through Compose Multiplatform with Siri Remote swipe handling.",
    tags: ["Jetpack Compose", "Compose Multiplatform", "Android TV", "tvOS", "JitPack"],
    href: "https://github.com/souravnoobcoder/roku-focus-list",
    license: "Apache-2.0",
    demo: "/rokufocus.html",
    cover: "cover-rokufocus",
  },
  {
    name: "adb-dashboard",
    repo: "adb-dashboard",
    description:
      "A local web dashboard (Python / FastAPI + JS) for managing Android devices over ADB: wireless pairing, screen recording, APK install, and an interactive shell.",
    tags: ["Python", "FastAPI", "JavaScript", "ADB"],
    href: "https://github.com/souravnoobcoder/adb-dashboard",
    cover: "cover-adb",
  },
];

export const education: Education = {
  degree: "Bachelor of Computer Applications (BCA)",
  school: "Shri Guru Ram Rai University (SGRRU)",
  period: "2020 – 2023",
  detail: "8.43 GPA",
};
