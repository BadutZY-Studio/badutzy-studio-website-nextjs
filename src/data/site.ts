/**
 * All copy, links and structured content of the site lives here, so it can be edited
 * without touching any component. Icons are referenced by key and mapped in the components.
 */

export const studio = {
  name: "BadutZY Studio",
  tagline: "One vision. Every pixel, every line of code.",
  intro:
    "A one-person game development studio where concept, design, programming, art direction, and release are all handled by a single developer.",
  footerLine: "Built alone, made with dedication.",
};

export const navLinks = [
  { href: "#about", label: "About" },
  { href: "#vision", label: "Vision" },
  { href: "#games", label: "Games" },
  { href: "#process", label: "Process" },
  { href: "#stack", label: "Tech Stack" },
  { href: "#founder", label: "Founder" },
] as const;

/** What one developer handles, straight from the studio description. Used by the marquee. */
export const disciplines = ["Concept", "Design", "Programming", "Art direction", "Release"];

export const about = {
  title: "A studio run by one person, end to end",
  description:
    "Unlike a typical team-based studio, every part of the process is handled by a single developer from the first idea to the final release build.",
  points: [
    {
      title: "Built as a creative space",
      body: "BadutZY Studio exists to explore ideas freely, without being tied to a large team structure, while still holding the same standard of quality and dedication as any other studio.",
    },
    {
      title: "One clear vision",
      body: "Working solo has its challenges, but it means every decision, every mechanic, and every detail in a project reflects a single, consistent creative direction.",
    },
    {
      title: "Small scope, careful execution",
      body: "The focus is on games that are simple in scope but well thought out in execution, with room to grow as more projects and experience are added over time.",
    },
  ],
};

export const vision = {
  title: "Direction over speed, craft over volume",
  lead: "Every release is treated as a step forward, a chance to sharpen the craft rather than inflate a catalogue.",
  items: [
    {
      key: "vision",
      label: "Vision",
      body: "To grow into a personal creative space that can consistently produce original and polished games, one project at a time.",
    },
    {
      key: "mission",
      label: "Mission",
      body: "To build games independently with care and attention to detail, and to keep improving with every project released.",
    },
  ],
};

export const gamesIntro = {
  title: "Projects in the making",
  description: "These are some of the results of the games created so far.",
};

export const pipeline = {
  title: "A five-stage solo pipeline",
  description:
    "There is no traditional team pipeline here. Each project moves through these stages, all handled individually.",
  stages: [
    {
      key: "concept",
      name: "Concept",
      body: "Coming up with the core idea, theme, and scope of a project.",
    },
    { key: "design", name: "Design", body: "Planning mechanics, levels, and overall game feel." },
    {
      key: "development",
      name: "Development",
      body: "Programming the game using the chosen engine and tools.",
    },
    {
      key: "testing",
      name: "Testing",
      body: "Playtesting and refining the game before release.",
    },
    {
      key: "release",
      name: "Release",
      body: "Publishing the finished game to the intended platform.",
    },
  ],
};

export type ToolKey = "unity" | "csharp" | "java" | "gradle" | "godot" | "gdscript";

export const stack = {
  title: "Built entirely for game development",
  description:
    "Three focused toolchains, each purpose-built for shipping a specific kind of game, from Windows-first builds to cross-platform releases.",
  groups: [
    {
      id: "unity",
      title: "Unity Toolchain",
      subtitle: "Used for Unity-built titles like TwinParkour.",
      tools: [
        {
          key: "unity" as ToolKey,
          name: "Unity",
          category: "Game Engine",
          level: "Primary",
          body: "A cross-platform game engine used to build gameplay, physics, rendering, and scenes for Windows-based titles.",
        },
        {
          key: "csharp" as ToolKey,
          name: "C#",
          category: "Scripting Language",
          level: "Primary",
          body: "The primary scripting language for Unity, used to write gameplay logic, UI behavior, and custom editor tools.",
        },
      ],
    },
    {
      id: "java",
      title: "Java Toolchain",
      subtitle: "Used for custom Java-engine titles like TrashCollector.",
      tools: [
        {
          key: "java" as ToolKey,
          name: "Java",
          category: "Game Engine",
          level: "Primary",
          body: "A general-purpose programming language used to build a game's engine, logic, and rendering entirely from scratch, without Unity.",
        },
        {
          key: "gradle" as ToolKey,
          name: "Gradle",
          category: "Build System",
          level: "Automation",
          body: "A build automation tool that compiles code, manages dependencies, and packages everything into a finished Windows build.",
        },
      ],
    },
    {
      id: "godot",
      title: "Godot Toolchain",
      subtitle: "Used for Godot-built titles like Super Pixel Bros.",
      tools: [
        {
          key: "godot" as ToolKey,
          name: "Godot",
          category: "Game Engine",
          level: "Primary",
          body: "A free, open-source game engine with a lightweight scene-and-node architecture, used for 2D titles and exported to Windows, Linux, macOS, and Android.",
        },
        {
          key: "gdscript" as ToolKey,
          name: "GDScript",
          category: "Scripting Language",
          level: "Primary",
          body: "A Python-like scripting language built specifically for Godot, used to write gameplay logic, signals, and UI behavior with minimal boilerplate.",
        },
      ],
    },
  ],
  reasons: [
    {
      key: "zap",
      title: "Rapid Prototyping",
      body: "New ideas go from concept to playable build in days, not weeks.",
    },
    {
      key: "layers",
      title: "Full Creative Control",
      body: "One person owns every layer, design, code, and art direction.",
    },
    {
      key: "monitor",
      title: "Windows-First",
      body: "Every build targets Windows 10/11, with Godot titles also reaching Linux, macOS, and Android.",
    },
    {
      key: "rocket",
      title: "Lightweight Pipeline",
      body: "A lean toolchain, with zero unnecessary overhead between prototype and release.",
    },
  ],
};

export type SocialKey =
  | "website"
  | "github"
  | "x"
  | "instagram"
  | "youtube"
  | "modrinth"
  | "curseforge";

export type LinkItem = { key: SocialKey; label: string; href: string; hint: string };

export const founder = {
  name: "BadutZY",
  role: "Founder & Solo Developer",
  title: "BadutZY",
  description:
    "Founder, developer, designer, and everything else. BadutZY Studio is a one-person operation run entirely by BadutZY.",
  bio: "Handles concept, design, programming, art direction, and release for every project under the studio. Also builds web experiences and community tooling on the side.",
  links: [
    { key: "website", label: "Website", href: "https://rizkymp.my.id/", hint: "rizkymp.my.id" },
    { key: "github", label: "GitHub", href: "https://github.com/BadutZY", hint: "@BadutZY" },
    { key: "x", label: "X", href: "https://x.com/BadutZYY_", hint: "@BadutZYY_" },
    {
      key: "instagram",
      label: "Instagram",
      href: "https://instagram.com/rzky.mp_36/",
      hint: "@rzky.mp_36",
    },
    { key: "youtube", label: "YouTube", href: "https://youtube.com/@badutzy", hint: "@badutzy" },
    {
      key: "modrinth",
      label: "Modrinth",
      href: "https://modrinth.com/user/BadutZY",
      hint: "BadutZY",
    },
    {
      key: "curseforge",
      label: "CurseForge",
      href: "https://www.curseforge.com/members/badutzy/",
      hint: "badutzy",
    },
  ] as LinkItem[],
};

/** Links for the studio itself, shown in the footer. */
export const orgLinks: LinkItem[] = [
  {
    key: "website",
    label: "Website",
    href: "https://badutzy-studio.vercel.app",
    hint: "badutzy-studio.vercel.app",
  },
  {
    key: "github",
    label: "GitHub",
    href: "https://github.com/BadutZY-Studio",
    hint: "BadutZY-Studio",
  },
];
