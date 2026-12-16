import type {
  ArchGroup,
  ArchNodeId,
  Availability,
  BudgetId,
  FeatureId,
  InquiryProjectType,
  ProductType,
  ProjectCopy,
  ProjectSlug,
  ServiceId,
  SituationId,
  TechGroup,
  TechId,
  TimelineId,
} from "../types";
import type { InquiryErrorCode, InquiryField } from "@/lib/inquiry";

/**
 * English copy. This object is the source of truth for the dictionary shape:
 * `ru.ts` must provide exactly the same keys (TypeScript enforces it).
 * `{placeholders}` are filled at render time.
 */
export const en = {
  meta: {
    role: "Creative & full-stack developer",
    description:
      "Creative full-stack developer designing and building fast, accessible websites, web apps and MVPs for startups, founders and teams worldwide.",
    ogHeadline: "Turning ambitious ideas into digital experiences.",
  },

  common: {
    skip: "Skip to content",
    languageLabel: "Change language",
    languageName: "English",
    otherLanguageName: "Русский",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Couldn't copy. Select the text and copy it manually.",
    opensInNewTab: "opens in a new tab",
    sample: "Sample entry",
    sampleHint: "A placeholder that shows the layout until real client work is added.",
    live: "Live",
    backToTop: "Back to top",
    email: "Email",
  },

  nav: {
    label: "Main",
    menuLabel: "Site menu",
    work: "Work",
    about: "About",
    services: "Services",
    stack: "Stack",
    process: "Process",
    blueprint: "Blueprint",
    contact: "Contact",
    cta: "Let's talk",
    menu: "Menu",
    close: "Close",
    home: "Home",
  },

  hero: {
    headline: ["Turning ambitious", "ideas into digital", "experiences."],
    role: "Creative & full-stack developer",
    statement:
      "I design and build fast, accessible websites and web products for startups, founders and teams who need more than a template.",
    primaryCta: "Explore my work",
    secondaryCta: "Let's work together",
    localTime: "Local time",
    fieldHint: "Move your cursor. Structure follows your attention.",
    fieldHintTouch: "Touch the field. Structure follows your finger.",
    scroll: "Scroll",
  },

  availability: {
    available: "Available for new projects",
    limited: "Limited availability",
    booked: "Fully booked, happy to plan ahead",
  } satisfies Record<Availability, string>,

  manifesto:
    "I don't just build websites. I create digital experiences and products that solve real problems.",

  work: {
    title: "Selected work",
    intro:
      "Each project is told the way it was built: the problem first, then the decisions, then what came out of it.",
    sheet: "Sheet",
    openCase: "Read the case study",
    openCaseCursor: "Open case",
    visitLive: "Visit the live site",
    tryLive: "Try it on this page",
    viewSource: "View source",
    linksPending: "Links will be added when the project is published.",
    year: "Year",
    role: "Role",
    stack: "Stack",
    status: "Status",
    featured: "Featured case study",
    chaptersLabel: "Inside the case study",
  },

  projects: {
    "project-blueprint": {
      title: "Project Blueprint",
      category: "Interactive product tool",
      summary:
        "A guided brief builder that turns a rough idea into a structured project brief in five short steps.",
      role: "Product design, UX writing, front-end development",
      challenge:
        "First messages from potential clients are often a single line: “I need a website, how much?” Each missing detail costs another email, and every extra email is a chance for a good project to stall.",
      solution:
        "A five-step flow that asks only what shapes the scope: the kind of product, the idea in plain words, the features it needs and a preferred timeline. Feature suggestions adapt to the product type, and every answer can be edited from the summary.",
      outcome:
        "Live on this site. It produces a brief with open questions for the first call and hands it straight to the contact form — with no price guesses, by design.",
    },
    "portfolio-system": {
      title: "Portfolio system",
      category: "Website and design system",
      summary:
        "The site you're on: an editorial portfolio with a type-led design system, two languages and motion that respects accessibility settings.",
      role: "Art direction, design, full-stack development",
      challenge:
        "Stand out without becoming slow or hard to use — and keep every project, service and sentence editable without touching a component.",
      solution:
        "A typed content layer for English and Russian, a compact token-based design system, statically rendered pages and motion that switches off when a visitor asks for reduced motion.",
      outcome:
        "Statically generated pages in two languages, a contact pipeline with server-side validation, and all content edited from a handful of typed files.",
    },
    "orbit-analytics": {
      title: "Orbit Analytics",
      category: "SaaS dashboard",
      summary:
        "A sample entry: an analytics dashboard concept that leads with the few numbers a subscription business checks every morning.",
      role: "Design and front-end development",
      challenge:
        "Dashboards often show everything and explain nothing, so the one change that matters gets lost among dozens of charts.",
      solution:
        "One overview screen with plain-language summaries, drill-down views and instant filtering, built as typed React components on top of a REST API.",
      outcome: "Placeholder. Replace this entry with a real project and an outcome you can measure.",
    },
    "atelier-store": {
      title: "Atelier Store",
      category: "E-commerce storefront",
      summary:
        "A sample entry: a storefront concept for an independent brand, with fast product pages and a calm, step-by-step checkout.",
      role: "Design and full-stack development",
      challenge:
        "Small brands compete with marketplaces on speed and trust, and a slow or confusing checkout loses the sale.",
      solution:
        "Pre-rendered product pages, instant search and a checkout that shows every step and the delivery details before payment.",
      outcome: "Placeholder. Replace this entry with a real project and an outcome you can measure.",
    },
  } satisfies Record<ProjectSlug, ProjectCopy>,

  caseStudy: {
    back: "All work",
    overview: "Overview",
    challenge: "Challenge",
    solution: "Solution",
    outcome: "Outcome",
    next: "Next project",
    contents: "Contents",
    progress: "Reading progress",
    tryIt: "Try the tool",
    sampleBanner:
      "This is a sample entry. It shows how a case study is laid out and will be replaced with real client work.",
    role: "Role",
    year: "Year",
    stack: "Stack",
    links: "Links",
    status: "Status",
    copyCode: "Copy code",
    codeCopied: "Code copied",
    prevScreen: "Previous screen",
    nextScreen: "Next screen",
    screensLabel: "Screenshots of the tool",
    chapters: {
      overview: "Overview",
      problem: "Problem",
      research: "Research",
      decisions: "Design decisions",
      architecture: "Technical architecture",
      implementation: "Implementation",
      screens: "Screens",
      results: "Results",
    },
  },

  featuredCase: {
    lead: "How a five-step brief builder replaces the first three emails of a project.",
    overview:
      "Project Blueprint is a small product inside this portfolio. It walks a potential client from a vague idea to a structured brief — product type, idea, features, timeline — and hands that brief to the contact form, ready to send.",
    problem:
      "A first message like “I need a website, how much?” tells a developer almost nothing. Each missing detail costs a round of emails, and every round is a chance for the conversation to stop. Clients aren't vague on purpose: they just can't know which details matter.",
    research: {
      text: "The brief is built from the questions that change a project's scope the most. Each one became a step:",
      points: [
        "What kind of product is it? It sets the shape of everything else.",
        "What should it do, and for whom? It turns an idea into a goal.",
        "Which features does it need? It defines the scope.",
        "When should it exist? It sets the priorities.",
      ],
      note: "Budget is deliberately left to the conversation itself. Asked up front, it turns a planning tool into a price calculator.",
    },
    decisions: [
      {
        title: "Five short steps instead of one long form",
        text: "Each step asks one thing, so the flow never looks like paperwork. Progress stays visible, and any answer can be changed from the summary.",
      },
      {
        title: "Suggestions that adapt",
        text: "Choosing a product type highlights the features that type usually needs. It's a nudge, not a rule: anything can be selected.",
      },
      {
        title: "No estimates, on purpose",
        text: "Cost and timing depend on details a form can't capture. The summary lists open questions instead, so the first call starts in the right place.",
      },
      {
        title: "Drafts that survive a refresh",
        text: "Answers are saved in the browser as you go. Nothing leaves the device until the client chooses to send the brief.",
      },
    ],
    architecture: {
      intro:
        "The tool is a small, predictable system: views send actions to a reducer, the reducer owns the state, and everything the client sees is derived from that state.",
      hint: "Select a part to see what it does.",
      connects: "Connected to",
      groups: {
        interface: "Interface",
        state: "State",
        output: "Output",
      } satisfies Record<ArchGroup, string>,
      nodes: {
        steps: {
          label: "Step views",
          note: "Five forms that only render state and dispatch actions. Each step is a native form, so Enter moves forward and validation messages are announced.",
        },
        summary: {
          label: "Brief view",
          note: "Renders the finished brief as a title-blocked sheet with copy, download and send actions.",
        },
        reducer: {
          label: "Reducer",
          note: "A pure function that owns the state and enforces the step order: the brief can't be reached with an invalid step.",
        },
        validation: {
          label: "Validation",
          note: "One function per step returns an error code or nothing. The same rules gate navigation and drive the inline messages.",
        },
        draft: {
          label: "Local draft",
          note: "State is saved to localStorage as you type and restored when you come back. Storage failures are caught and ignored.",
        },
        builder: {
          label: "Brief builder",
          note: "A pure function from state to brief: chosen features, features worth discussing and questions for the first call.",
        },
        export: {
          label: "Text export",
          note: "The same brief rendered as Markdown, for copying or downloading as a file.",
        },
        handoff: {
          label: "Contact handoff",
          note: "Prefills the contact form with the product type and the brief, then moves focus to the first empty field.",
        },
      } satisfies Record<ArchNodeId, { label: string; note: string }>,
    },
    implementation: {
      intro:
        "Because the brief is a pure function of the state, it's easy to test and to render in several formats — on screen, as Markdown and inside the contact form. This reducer holds it all together:",
      caption: "Excerpt from components/blueprint/logic.ts",
    },
    screens: {
      intro: "Real captures of the tool on this site.",
      captions: [
        "Step one: choosing the kind of product.",
        "Step three: features, with suggestions for the chosen product type.",
        "The finished brief, ready to copy, download or send.",
      ],
    },
    results: {
      intro: "What the tool does today:",
      points: [
        "It's live on this site, and anyone can use it without signing up.",
        "It works with a keyboard and screen readers: native form controls, focus moves with each step, errors are announced.",
        "It exports the brief as Markdown and hands it to the contact form in one click.",
        "It never shows a price or a deadline it can't stand behind.",
      ],
      note: "Usage figures will be added here once there is real data to report.",
    },
  },

  about: {
    title: "About",
    heading: "Product, design and code in one pair of hands.",
    lead: "I'm {name}, a creative full-stack developer. I take products from a rough idea to a fast, accessible, carefully finished release, and I care as much about why something is built as how.",
    blocks: [
      {
        title: "What I build",
        text: "Marketing sites, landing pages, web apps and MVPs. Interfaces that feel considered, on top of code that stays easy to maintain and extend.",
      },
      {
        title: "How I approach problems",
        text: "Problem first, stack second. I clarify what success looks like, find the simplest version that could work, prototype it in the browser early and refine it with real content.",
      },
      {
        title: "What I work with",
        text: "TypeScript, React and Next.js on the front end; Node.js, APIs and databases behind it; Git, GitHub, Figma and VS Code every day.",
      },
      {
        title: "What interests me",
        text: "Products with a clear purpose, tools that save people time, and teams that care about the details their users notice.",
      },
    ],
    stackLink: "See how the stack fits together",
    principlesTitle: "Principles",
    principles: [
      { title: "Clarity before code", text: "A clear brief is the cheapest optimization there is." },
      { title: "Performance is a feature", text: "Speed shapes how trustworthy a product feels." },
      {
        title: "Accessible by default",
        text: "Keyboard, screen readers and reduced motion are part of the build, not a later fix.",
      },
      { title: "Ship, then improve", text: "Small releases, real feedback, steady iteration." },
    ],
    facts: {
      based: "Based in",
      languages: "Languages",
      timeZone: "Time zone",
      collaboration: "Works with",
      collaborationValue: "Clients worldwide, remotely",
    },
  },

  services: {
    title: "Services",
    heading: "Where I can help",
    intro: "Start from the situation closest to yours.",
    includes: "What you get",
    cta: "Discuss your project",
    situations: {
      idea: { title: "You have an idea", lead: "and need it in front of real users." },
      designs: { title: "You have designs", lead: "and need them built exactly as intended." },
      launch: { title: "You're launching something", lead: "and need a page people remember." },
      website: { title: "You have a website", lead: "that's slow, dated or hard to update." },
    } satisfies Record<SituationId, { title: string; lead: string }>,
    items: {
      website: {
        title: "Website development",
        value:
          "A fast, search-friendly website that explains what you do and makes it easy to get in touch.",
        includes: ["Responsive build", "Editable content structure", "SEO and analytics setup", "Launch and handover"],
      },
      landing: {
        title: "Landing page development",
        value:
          "One focused page built around a single action — a launch, a waitlist, a campaign — that loads instantly.",
        includes: ["Conversion-focused structure", "Motion and interaction", "Forms and analytics", "Variants ready for testing"],
      },
      frontend: {
        title: "Frontend development",
        value:
          "Your designs turned into accessible, maintainable React that matches the mockups on every screen size.",
        includes: ["Component architecture", "Design tokens", "Accessibility pass", "Documentation"],
      },
      fullstack: {
        title: "Full-stack development",
        value:
          "One person who owns a feature end to end — interface, API, data and deployment — so nothing gets lost between handoffs.",
        includes: ["Interface, API and database", "Authentication and roles", "Deployment pipeline", "Error handling and logging"],
      },
      ui: {
        title: "UI implementation",
        value:
          "Complex interfaces — dashboards, editors, multi-step flows — that feel simple and behave predictably.",
        includes: ["State management", "Empty, loading and error states", "Keyboard support", "Responsive behavior"],
      },
      mvp: {
        title: "MVP development",
        value:
          "The smallest version of your idea that real users can try: scoped tightly, built properly, ready to grow.",
        includes: ["Scoping workshop", "Core user flow", "Admin basics", "Production deployment"],
      },
      interactive: {
        title: "Interactive web experiences",
        value:
          "Motion, scroll storytelling and interactive visuals that make a brand memorable without making the site slow.",
        includes: ["Motion system", "Interactive visuals", "Performance budget", "Reduced-motion support"],
      },
      optimization: {
        title: "Website optimization",
        value:
          "A faster, more accessible and easier-to-find version of the site you already have, measured before and after.",
        includes: ["Performance audit", "Core Web Vitals fixes", "Accessibility fixes", "Technical SEO"],
      },
    } satisfies Record<ServiceId, { title: string; value: string; includes: string[] }>,
  },

  stack: {
    title: "Stack",
    heading: "Tools I build with, and how they connect",
    intro: "Select a technology to see how I use it and what it connects to.",
    all: "All",
    filterLabel: "Filter by category",
    connects: "Connects to",
    graphLabel: "Technology map",
    groups: {
      frontend: "Frontend",
      backend: "Backend",
      tools: "Tools",
    } satisfies Record<TechGroup, string>,
    notes: {
      html: "Semantic, accessible structure first — it's what browsers, search engines and screen readers actually read.",
      css: "Modern layout, fluid type and motion, organized around design tokens so the system stays consistent.",
      javascript: "The language under everything, written with the main thread and real devices in mind.",
      typescript: "Types across the interface, API and data, for fewer surprises in production and safer refactors.",
      react: "Component architecture, state and accessible interaction patterns.",
      nextjs: "App Router, server components, static and dynamic rendering, metadata and route handlers.",
      nodejs: "Server-side logic, scripts and tooling — the runtime behind APIs and builds.",
      apis: "Designing and integrating REST APIs with validation, error handling and third-party services.",
      databases: "Modeling data and choosing the right store for the job, with queries that stay fast as data grows.",
      git: "Small, readable commits and branches that make review easy.",
      github: "Pull requests, reviews, issues and CI — and the starting point for deployments.",
      figma: "Reading and building from design files, and sketching interface ideas before code.",
      vscode: "Daily editor, set up with linting, formatting and debugging.",
    } satisfies Record<TechId, string>,
  },

  process: {
    title: "Process",
    heading: "How a project moves",
    intro: "Six stages, each ending with something concrete you can review.",
    labels: {
      activities: "What happens",
      outcome: "You get",
      stage: "Stage",
      jumpTo: "Go to stage {n}: {title}",
    },
    steps: [
      {
        title: "Discovery",
        summary: "We agree on the problem, the audience and what success looks like.",
        activities: ["A kickoff call", "Goals, constraints and risks", "A review of existing material"],
        outcome: "A short written brief we both agree on.",
      },
      {
        title: "Planning",
        summary: "Scope, structure and priorities: what ships first and what can wait.",
        activities: ["Sitemap or user flows", "Feature priorities", "Technical decisions"],
        outcome: "A plan with clear milestones.",
      },
      {
        title: "Design",
        summary: "Interfaces shaped around real content and reviewed early, in the browser where possible.",
        activities: ["Wireframes to interface", "Interaction and motion notes", "Responsive behavior"],
        outcome: "Approved designs or a clickable prototype.",
      },
      {
        title: "Development",
        summary: "Built in small increments on a staging link you can open at any time.",
        activities: ["Component system", "Integrations and data", "Regular progress updates"],
        outcome: "A working product on staging.",
      },
      {
        title: "Testing",
        summary: "Real devices and browsers, keyboard and screen-reader checks, performance budgets.",
        activities: ["Cross-browser testing", "Accessibility review", "Performance tuning"],
        outcome: "A release candidate that holds up.",
      },
      {
        title: "Launch",
        summary: "Deployment, monitoring and handover, plus a plan for what comes next.",
        activities: ["Domain and deployment", "Analytics and SEO checks", "Documentation and handover"],
        outcome: "A live product you fully own.",
      },
    ],
  },

  blueprint: {
    title: "Project Blueprint",
    heading: "Turn your idea into a brief",
    intro:
      "Five short steps. You'll get a structured brief you can send, copy or keep — no sign-up, no price guesses.",
    sheet: "Sheet",
    of: "of",
    stepNames: ["Product", "Idea", "Features", "Timeline", "Brief"],
    stepAnnouncement: "Step {n} of {total}: {name}",
    restored: "Your draft from last time has been restored.",
    titleBlock: {
      project: "Project",
      sheet: "Sheet",
      date: "Date",
      revision: "Revision",
      untitled: "Untitled project",
      draft: "Draft",
    },
    type: {
      question: "What are you building?",
      options: {
        website: { label: "Website", hint: "A company or personal site with several pages." },
        landing: { label: "Landing page", hint: "One page for a launch, product or campaign." },
        webapp: { label: "Web app or SaaS", hint: "Accounts, dashboards and data." },
        ecommerce: { label: "Online store", hint: "Catalog, cart and checkout." },
        mvp: { label: "MVP", hint: "The first testable version of a new product." },
        experience: { label: "Interactive experience", hint: "Storytelling, motion or a campaign microsite." },
      } satisfies Record<ProductType, { label: string; hint: string }>,
    },
    idea: {
      question: "Describe the idea",
      nameLabel: "Project name",
      namePlaceholder: "e.g. Harbor",
      summaryLabel: "What should it do, and for whom?",
      summaryPlaceholder: "A platform that helps independent cafés take pre-orders without paying commission.",
      audienceLabel: "Who is it for?",
      audiencePlaceholder: "e.g. owners of small cafés",
      optional: "Optional",
      starters: "Need a starting point?",
      starterList: [
        "A platform that helps … to … without …",
        "A website for … that makes it easy to …",
        "A tool that replaces … with …",
      ],
      counter: "{count} characters",
      minHint: "At least {min} characters",
    },
    features: {
      question: "What must it do?",
      suggested: "Usually needed for {type}",
      other: "Other features",
      selected: "{count} selected",
      options: {
        accounts: "User accounts",
        payments: "Payments",
        content: "Editable content",
        catalog: "Product catalog",
        dashboard: "Dashboard and analytics",
        booking: "Booking and scheduling",
        search: "Search and filters",
        languages: "Several languages",
        integrations: "Third-party integrations",
        admin: "Admin panel",
        notifications: "Email and notifications",
        uploads: "File uploads",
        motion: "Motion and interactivity",
        seo: "SEO foundations",
      } satisfies Record<FeatureId, string>,
    },
    timeline: {
      question: "When would you like to launch?",
      note: "This is your preference, not a quote. Timelines are agreed together after a short call.",
      options: {
        asap: { label: "As soon as possible", hint: "Speed matters most." },
        "1-2-months": { label: "In 1–2 months", hint: "There's a target date." },
        "2-4-months": { label: "In 2–4 months", hint: "There's time for discovery and iteration." },
        flexible: { label: "Flexible", hint: "Still exploring, no fixed date." },
      } satisfies Record<TimelineId, { label: string; hint: string }>,
    },
    actions: {
      back: "Back",
      next: "Continue",
      generate: "Create the brief",
      edit: "Edit answers",
      restart: "Start over",
      send: "Send this brief",
      copy: "Copy as text",
      download: "Download .md",
      copied: "Brief copied",
      sent: "Brief added to the contact form",
    },
    errors: {
      productType: "Choose a product type to continue.",
      summary: "Describe the idea in at least {min} characters.",
      features: "Select at least one feature.",
      timeline: "Choose a timeline.",
    },
    brief: {
      title: "Project brief",
      id: "Brief",
      date: "Date",
      product: "Product",
      idea: "Idea",
      audience: "Audience",
      features: "Features",
      worth: "Worth discussing",
      timeline: "Preferred timeline",
      questions: "Questions for our first call",
      next: "Before we talk",
      noEstimate: "No estimate included: cost and timeline are agreed together once we've talked.",
      generatedBy: "Generated with Project Blueprint",
    },
    questions: {
      accounts: "Which sign-in methods do people need: email, Google, magic links?",
      payments: "One-off payments, subscriptions or both? In which currencies?",
      content: "Who will edit the content, and how often?",
      catalog: "Roughly how many products, and where does product data live today?",
      dashboard: "Which numbers matter most to the people using it?",
      booking: "Do bookings need payment or confirmation by staff?",
      search: "What should people be able to search and filter by?",
      languages: "Which languages are needed at launch?",
      integrations: "Which services must it connect to: CRM, email, analytics, payments?",
      admin: "What should admins be able to manage on their own?",
      notifications: "Which events should trigger an email or notification?",
      uploads: "What kinds of files will people upload, and how large are they?",
      motion: "Is there an existing brand or motion style to follow?",
      seo: "Are there existing pages or search rankings to preserve?",
    } satisfies Record<FeatureId, string>,
    nextSteps: {
      website: "Gather your current content and two or three sites you like.",
      landing: "Decide the single action you want visitors to take.",
      webapp: "Sketch the path from sign-up to the first useful result.",
      ecommerce: "List your catalog size and how orders are fulfilled today.",
      mvp: "Pick the one flow that proves the idea; the rest can wait.",
      experience: "Collect references for the mood and interactions you have in mind.",
    } satisfies Record<ProductType, string>,
  },

  contact: {
    title: "Contact",
    heading: "Have an idea? Let's make it real.",
    intro:
      "Tell me what you're building. You'll get an honest reply with next steps — and questions, if I have any.",
    direct: "Write directly",
    copyEmail: "Copy email address",
    elsewhere: "Elsewhere",
    form: {
      title: "Project inquiry",
      name: "Your name",
      email: "Email",
      emailPlaceholder: "you@company.com",
      projectType: "Project type",
      budget: "Estimated budget",
      description: "Project description",
      descriptionHint: "What are you building, who is it for, and what does success look like?",
      descriptionPlaceholder: "A few sentences are plenty.",
      select: "Select…",
      required: "Required",
      submit: "Send inquiry",
      sending: "Sending…",
      counter: "{count} / {max}",
      mailSubject: "Project inquiry from {name}",
    },
    projectTypes: {
      website: "Website",
      landing: "Landing page",
      webapp: "Web app or SaaS",
      ecommerce: "Online store",
      mvp: "MVP",
      experience: "Interactive experience",
      optimization: "Optimizing an existing site",
      other: "Something else",
    } satisfies Record<InquiryProjectType, string>,
    budgets: {
      "under-2k": "Under $2,000",
      "2k-5k": "$2,000–5,000",
      "5k-10k": "$5,000–10,000",
      "10k-25k": "$10,000–25,000",
      "25k-plus": "$25,000+",
      unsure: "Not sure yet",
    } satisfies Record<BudgetId, string>,
    errors: {
      name: {
        required: "Enter your name.",
        tooShort: "Use at least 2 characters.",
        tooLong: "Use 80 characters or fewer.",
      },
      email: {
        required: "Enter your email address.",
        invalid: "Enter an email address like name@example.com.",
      },
      projectType: {
        required: "Choose a project type.",
        invalid: "Choose a project type from the list.",
      },
      budget: {
        required: "Choose a budget range. “Not sure yet” is fine.",
        invalid: "Choose a budget range from the list.",
      },
      description: {
        required: "Describe the project.",
        tooShort: "Add a little more detail: at least 20 characters.",
        tooLong: "Keep it under 4,000 characters.",
      },
      summary: "Check the highlighted fields.",
    } satisfies Record<InquiryField, Partial<Record<InquiryErrorCode, string>>> & { summary: string },
    status: {
      successTitle: "Message sent",
      successText: "Thanks, {name}. I'll reply to {email} with next steps.",
      sendAnother: "Send another message",
      notConfigured:
        "The form isn't connected to email yet, so nothing was sent. Please write to {email} directly.",
      network:
        "The message couldn't be sent. Check your connection and try again, or write to {email}.",
      server:
        "Something went wrong on the server and nothing was sent. Try again in a moment, or write to {email}.",
      rateLimited: "Too many attempts in a short time. Wait a few minutes and try again.",
      staticTitle: "Your message is ready",
      staticText:
        "This version of the site has no server, so nothing was sent automatically. Copy the message or open it in your email app — it goes to {email}.",
      copyMessage: "Copy message",
      openEmail: "Open in email app",
      prefilled: "Your brief is in the description. Add your name and email to send it.",
    },
  },

  footer: {
    sitemap: "Sitemap",
    elsewhere: "Elsewhere",
    contact: "Contact",
    built: "Designed and built by {name} with Next.js.",
    rights: "© {year} {name}",
  },

  notFound: {
    title: "Page not found",
    text: "This page doesn't exist or has moved.",
    cta: "Back to the homepage",
  },
};

export type Dictionary = typeof en;
