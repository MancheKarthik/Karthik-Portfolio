export const NAME = "Karthik Manche"
export const TITLE = "Full Stack Developer"

export const EMAIL = "kartikmanche@gmail.com"
export const PHONE = "+91 93244 06997"

export const CV_PATH = "/Karthik_resume.pdf"
export const CV_FILENAME = "Karthik_resume.pdf"

export const socials = {
  linkedin: "",
  github: "",
  email: `mailto:${EMAIL}`,
  phone: `tel:${PHONE.replace(/\s/g, "")}`,
}

/** Public profiles for the footer and menu. Ones without a URL stay hidden. */
export const profiles = [
  { label: "LinkedIn", href: socials.linkedin },
  { label: "GitHub", href: socials.github },
].filter((p) => p.href)

export const navItems = [
  { label: "About", id: "about" },
  { label: "Projects", id: "projects" },
  { label: "Experience", id: "experience" },
  { label: "Stack", id: "stack" },
  { label: "Studio", id: "studio" },
  { label: "Contact", id: "contact" },
]

export const hero = {
  greeting: `Hi, I'm ${NAME}.`,
  heading: "Building digital experiences that solve real problems.",
  text: "I build web applications and the backend systems behind them, and use AI and automation to take the manual work out.",
  /** Shown under the buttons. Ones without a URL stay hidden. */
  links: [
    { label: "GitHub", href: "https://github.com/MancheKarthik" },
    { label: "LinkedIn", href: "" },
  ].filter((l) => l.href),
}

export const about = {
  statement:
    "I'm a software developer with a real love for data, and an artist away from the editor. I enjoy the full journey, from a messy dataset to the dashboard that makes the answer obvious, and from a blank page to a finished portrait.",
  /** Optional photograph in /public, e.g. { src: "/karthik.webp", width: 1200, height: 1500 }. The layout adapts. */
  portrait: null as { src: string; width: number; height: number } | null,
  logic: {
    title: "Logic",
    text: "I build full-stack web apps, and write the Python that scrapes, cleans and automates away manual work, so people spend their time on decisions and not on data entry.",
    interests: ["Web applications", "Data analytics", "Automation", "AI assistants"],
  },
  imagination: {
    title: "Imagination",
    text: "I draw and paint, by hand and on screen. It comes from the same place as the code: curiosity, constant experiments, and the details that make the difference.",
    interests: ["Pencil sketches", "Portraits", "Paintings", "Digital art"],
  },
}

export type Milestone = {
  id: string
  /** Creative milestones get their own voice on the timeline. */
  kind: "work" | "training" | "education" | "certification" | "creative"
  period: string
  title: string
  place: string
  location?: string
  points?: string[]
  /** A single quiet line under the entry. */
  note?: string
}

/** Newest first. The one place for work, training, education, certificates and creative leadership. */
export const timeline: Milestone[] = [
  {
    id: "ting",
    kind: "work",
    period: "Sept 2025 — Present",
    title: "Software Developer",
    place: "TING Works LLP",
    location: "CSMT, Mumbai",
    points: [
      "Building full-stack web applications with Next.js and JavaScript, delivering responsive and performant user experiences.",
      "Wrote Python scripts for web scraping and task automation, streamlining data collection and significantly reducing manual effort.",
      "Developed backend functionality with Strapi CMS, integrated REST APIs and managed structured data in SQL databases.",
      "Collaborated on live client projects spanning REST APIs, deployment workflows and performance optimisation across the stack.",
    ],
  },
  {
    id: "qspiders",
    kind: "training",
    period: "Dec 2024 — May 2025",
    title: "Java Full Stack Trainee",
    place: "Q-Spiders",
    location: "Navi Mumbai",
    points: [
      "Developed web applications using Java, HTML, CSS, JavaScript and SQL.",
      "Implemented object-oriented programming concepts and backend logic through real-world projects.",
      "Strengthened problem-solving and debugging skills using data structures and algorithms.",
    ],
  },
  {
    id: "certifications",
    kind: "certification",
    period: "May — Sept 2024",
    title: "Certifications",
    place: "Q-Spiders",
    location: "Navi Mumbai",
    points: [
      "Web Technology, May to July 2024",
      "SQL, May to July 2024",
      "Core Java, May to Sept 2024",
    ],
  },
  {
    id: "creatives-head",
    kind: "creative",
    period: "During B.Tech",
    title: "Creatives Head, twice over",
    place: "Pillai College of Engineering",
    points: ["PCE Students Council", "Alegria Committee"],
  },
  {
    id: "btech",
    kind: "education",
    period: "2021 — 2025",
    title: "B.Tech in Electronics and Computer Science",
    place: "Pillai College of Engineering",
    location: "Panvel, Maharashtra",
    note: "Data structures and algorithms, database management systems, operating systems, computer networks, object oriented programming, data analytics.",
  },
  {
    id: "hsc",
    kind: "education",
    period: "2019 — 2021",
    title: "HSC, State Board of Maharashtra",
    place: "The South Indian Education Society",
    location: "Mumbai, Maharashtra",
  },
  {
    id: "ssc",
    kind: "education",
    period: "2019",
    title: "SSC, State Board of Maharashtra",
    place: "The Andhra Education Society High School",
    location: "Mumbai, Maharashtra",
  },
]

export type SchematicId = "knowledge" | "storefront"

export type Shot = {
  src: string
  alt: string
  /** One or two words, for the control that switches between screenshots. */
  label: string
  /** Charts: show all of it on white, where a screenshot would be cropped to fill the frame. */
  whole?: boolean
  width: number
  height: number
}

export type Project = {
  /** Stable and unique. Used for keys and shared-element transitions. */
  id: string
  title: string
  kind: string
  /** Featured projects get a full composition. The rest are listed in the archive below them. */
  featured?: boolean
  overview: string
  /** Everything below is optional. The case study only shows what is filled in, so nothing has to be invented. */
  problem?: string
  solution?: string
  /** Only what works today. */
  features?: string[]
  /** What is unfinished or still missing, listed apart from the features. */
  pending?: string[]
  /** What was hard to get right, and how it was settled. */
  challenges?: string[]
  /** How the parts fit together, in the order a request passes through them. */
  architecture?: { part: string; role: string }[]
  stack?: string[]
  /** Real screenshots in /public/projects. With several, the preview can switch between them. */
  shots?: Shot[]
  /** Muted footage in /public/projects, played on hover or on request over the chosen screenshot. */
  video?: string
  /** Technical drawing, labelled as an illustration, used until there is a screenshot or video. */
  schematic?: SchematicId
  link?: string
  github?: string
}

export const projects: Project[] = [
  {
    id: "fart-raft",
    title: "Fart Raft",
    kind: "Multiplayer 3D game",
    featured: true,
    overview:
      "A co-operative 3D browser game for one to eight players. Everyone shares one raft, steers it with farts, and makes it down the river together or not at all.",
    problem:
      "Eight people on eight connections have to feel they are on the same raft. If one browser ran the race for the others, a bad line would spoil it for everybody.",
    solution:
      "A Node.js server runs every online race and is the only one that decides wrecks, checkpoints and finishes. Each browser runs the same rules a moment ahead, so a press pushes the raft at once and small differences are smoothed away.",
    features: [
      "Private rooms with a five-letter code or an invite link, for up to eight players.",
      "Voice chat between players, relayed by the server where a network allows no direct line.",
      "Up to six players on a single device, with keyboard and touch controls.",
      "Ten worlds of twelve stages, plus twelve starting maps.",
      "Ten modes, including Time Trial, Team Race, Endless Survival and a Daily Challenge.",
      "Dropped or reloaded players get the same seat back within 45 seconds.",
    ],
    challenges: [
      "The browser and the server had to reach the same result from the same presses, so the rules run in fixed steps of a sixtieth of a second and use no random numbers.",
      "A wide river does not fit a phone. The camera stands back until both banks are in view, and the game asks to be played sideways.",
    ],
    architecture: [
      { part: "Browser", role: "Next.js page. Three.js draws the river, and the rules run locally so controls answer at once." },
      { part: "WebSocket", role: "Carries numbered button presses up, and about 20 snapshots of the race a second down." },
      { part: "Room server", role: "Node.js. Steps each race 60 times a second and has the final word." },
    ],
    stack: ["Next.js", "React", "TypeScript", "Three.js", "Node.js", "WebSocket"],
    video: "/projects/fart-raft.mp4",
    shots: [
      { src: "/projects/fart-raft-river.webp", label: "River", alt: "The crew on their raft in a tropical river", width: 1600, height: 900 },
      { src: "/projects/fart-raft-sky.webp", label: "Sky", alt: "A water track winding between floating islands", width: 1600, height: 900 },
      { src: "/projects/fart-raft-lava.webp", label: "Lava", alt: "The raft passing a swinging weight in the lava world", width: 1600, height: 900 },
      { src: "/projects/fart-raft-kraken.webp", label: "Kraken", alt: "Tentacles rising from a stormy bay ahead of the raft", width: 1600, height: 900 },
      { src: "/projects/fart-raft-jungle.webp", label: "Jungle", alt: "The raft approaching swinging gates in the jungle", width: 1600, height: 900 },
    ],
  },
  {
    id: "human-wifi",
    title: "Human WiFi",
    kind: "Multiplayer cooperative 3D game",
    featured: true,
    overview:
      "A cooperative 3D multiplayer game where players form a connected human network, navigate challenging environments and work together to overcome obstacles without breaking their connection.",
    problem:
      "The whole game is about distance, so everyone has to agree on where everyone is. A late position on one screen would cut a link that is still whole on another.",
    solution:
      "A Node.js server runs every online match and has the final word on positions, links and checkpoints. Each browser predicts its own player with the same code, and a button press that arrives up to half a second late still counts for the moment it was made.",
    features: [
      "Online rooms for two to four players with a code or an invite link, or a crew of bots when you are alone.",
      "Every player carries the signal. It reaches 13 metres, walls weaken it, and a boost stretches it for five seconds.",
      "Drop off the network for nine seconds and the whole team restarts from its last checkpoint.",
      "Six worlds and 24 levels, with obstacles that adapt to the size of the crew.",
      "Running, climbing, carrying relays, holding plates and reviving teammates.",
      "Graphics presets from Low to Ultra, plus an Auto mode that follows the frame rate.",
      "Keyboard, touch and gamepad controls, and voice chat between players.",
    ],
    pending: [
      "Voice chat has no relay server yet, so it cannot connect on some mobile networks.",
      "Rooms live in the memory of one server, so a restart ends the matches in progress.",
    ],
    challenges: [
      "Rewinding a physics engine for every correction cost too much on phones. Players move with a small simulation written for the game, and Rapier only handles the ragdolls.",
      "Moving platforms, lasers and rocks are never sent. Every browser works them out from the match clock, which keeps a player's traffic near 4 kB a second.",
    ],
    architecture: [
      { part: "Browser", role: "Next.js page. Three.js draws the world, and the player's own movement runs locally so controls answer at once." },
      { part: "WebSocket", role: "Carries button presses up, and up to 30 snapshots of the match a second down." },
      { part: "Room server", role: "Node.js. Steps each match 60 times a second and works out who is still connected to whom." },
    ],
    stack: ["Next.js", "React", "TypeScript", "Three.js", "React Three Fiber", "Rapier", "Zustand", "Node.js", "WebSocket", "WebRTC"],
    video: "/projects/human-wifi.mp4",
    shots: [
      { src: "/projects/human-wifi-jungle.webp", label: "Jungle", alt: "Four linked players running towards a rolling log in the jungle", width: 1600, height: 900 },
      { src: "/projects/human-wifi-city.webp", label: "City", alt: "The crew running to floor plates and a relay on a neon rooftop", width: 1600, height: 900 },
      { src: "/projects/human-wifi-snow.webp", label: "Snow", alt: "The crew running ahead of an avalanche along a frozen river", width: 1600, height: 900 },
      { src: "/projects/human-wifi-volcano.webp", label: "Volcano", alt: "The crew setting off across stepping stones over lava", width: 1600, height: 900 },
      { src: "/projects/human-wifi-space.webp", label: "Space", alt: "One player holding the gravity plate on a platform among asteroids", width: 1600, height: 900 },
    ],
    link: "https://human-wifi.onrender.com",
  },
  {
    id: "nexon",
    title: "Nexon",
    kind: "AI knowledge & automation assistant",
    featured: true,
    overview: "An AI knowledge and automation assistant.",
    schematic: "knowledge",
  },
  {
    id: "employee-management",
    title: "Employee Management System",
    kind: "Full-stack web app",
    featured: true,
    overview:
      "A full-stack web application for managing employees and departments, with a signed-in Admin and HR area and a self-service area for employees.",
    problem:
      "HR needs the whole directory and the power to change it. Employees need their own record and nothing else. Both have to work from the same data.",
    solution:
      "One ASP.NET Core API with controllers, services and DTOs, and one React app that talks to it over REST. Roles are enforced by the API, never by hiding buttons, and every form is validated in the browser and again on the server.",
    features: [
      "Role-based sign-in with JWT, and passwords stored only as BCrypt hashes.",
      "Dashboard with live headcounts and a department chart of active and inactive staff.",
      "Employee directory with server-side search and filters by department and status.",
      "Self-service page where employees update their own phone, address and password.",
      "Departments that still have employees cannot be deleted, and the app explains why.",
    ],
    challenges: [
      "The database refuses to delete an employee who still has a login, so the API removes the login first and then the record.",
      "The login token had to stay out of reach of page scripts. It lives in an HttpOnly cookie, and every request that changes data must echo a second CSRF cookie.",
    ],
    architecture: [
      { part: "React app", role: "Pages, forms and instant validation. Calls the API over REST." },
      { part: "ASP.NET Core API", role: "Controllers take the request, services hold the business rules, JWT roles decide who may do what." },
      { part: "SQL Server", role: "One database for everyone, reached through Entity Framework Core." },
    ],
    stack: ["React", "Vite", "Tailwind CSS", "ASP.NET Core", "Entity Framework Core", "SQL Server"],
    shots: [
      {
        src: "/projects/employee-management-dashboard.webp",
        label: "Dashboard",
        alt: "Dashboard with employee totals and a chart of employees by department",
        width: 886,
        height: 863,
      },
      {
        src: "/projects/employee-management-employees.webp",
        label: "Employees",
        alt: "Employee directory with search, department and status filters",
        width: 886,
        height: 863,
      },
      {
        src: "/projects/employee-management-departments.webp",
        label: "Departments",
        alt: "Departments page listing each department and its headcount",
        width: 886,
        height: 716,
      },
      {
        src: "/projects/employee-management-employee.webp",
        label: "Profile",
        alt: "Profile of a newly added employee with contact and personal details",
        width: 886,
        height: 863,
      },
      {
        src: "/projects/employee-management-delete-blocked.webp",
        label: "Safe delete",
        alt: "Message explaining that a department with three employees cannot be deleted",
        width: 886,
        height: 863,
      },
    ],
    github: "https://github.com/MancheKarthik/Employee-Management-System",
  },
  {
    id: "shopify",
    title: "Shopify Apps & Automation",
    kind: "E-commerce",
    featured: true,
    overview: "Shopify applications and automation tools.",
    stack: ["Shopify"],
    schematic: "storefront",
  },
  {
    id: "crime-analytics",
    title: "Crime Analytics Dashboard",
    kind: "Data analytics",
    overview:
      "An end-to-end crime analytics solution: large crime datasets cleaned and transformed in Python, then explored through interactive Power BI dashboards.",
    problem: "Large raw crime datasets have to be cleaned and structured before trends, hotspots or yearly patterns can be read from them.",
    solution:
      "SQL queries extract the structured data, an automated Python and Pandas pipeline cleans and transforms it, and Power BI turns it into something you can question.",
    features: [
      "Dashboards for crime trends, hotspot locations, categories and yearly statistics.",
      "Automated preprocessing pipeline for faster reporting.",
      "Large datasets cleaned and transformed with Python and Pandas.",
    ],
    stack: ["Python", "Pandas", "SQL", "Power BI"],
  },
  {
    id: "climate-risk",
    title: "Climate Risk & Flood Assessment",
    kind: "Data analytics",
    overview:
      "A climate risk screening pipeline that combines environmental and rainfall data to evaluate regional flood vulnerability.",
    problem: "How vulnerable a region is to flooding only shows once environmental and rainfall data are read together.",
    solution:
      "A Pandas and NumPy pipeline covers cleaning, feature engineering and exploratory analysis, and feeds Power BI dashboards and automated reports.",
    features: [
      "Dashboards visualising rainfall trends and flood-prone regions.",
      "Feature engineering and exploratory analysis with Pandas and NumPy.",
      "Automated reports to support planning decisions.",
    ],
    stack: ["Python", "Pandas", "NumPy", "Power BI"],
    shots: [
      {
        src: "/projects/climate-risk-districts.webp",
        label: "Districts",
        whole: true,
        alt: "Bar chart of the ten districts with the highest climate risk score, led by Mumbai Suburban",
        width: 1600,
        height: 934,
      },
      {
        src: "/projects/climate-risk-flood.webp",
        label: "Flood rate",
        whole: true,
        alt: "Scatter plot of flood event rate against climate risk score, coloured by risk category",
        width: 1500,
        height: 900,
      },
    ],
  },
  {
    id: "campus-cruise",
    title: "Campus Cruise",
    kind: "Android app",
    overview:
      "A campus navigation app built in Android Studio, helping students and visitors find their way between buildings and facilities.",
    problem: "Students and visitors need to find their way between campus buildings and facilities.",
    solution: "An Android app that uses WebView to show an interactive campus map and works out the route for you.",
    features: [
      "Interactive campus map experience using WebView.",
      "Routes between buildings and facilities with step-by-step directions.",
      "Designed to make the on-campus experience easier for students and visitors.",
    ],
    stack: ["Java", "HTML", "CSS", "JavaScript"],
    shots: [
      {
        src: "/projects/campus-cruise-ground.webp",
        label: "Ground floor",
        alt: "Route search above a colour-coded map of the campus ground floor",
        width: 1440,
        height: 1010,
      },
      {
        src: "/projects/campus-cruise-first.webp",
        label: "First floor",
        alt: "Route search above the map of the first floor",
        width: 1440,
        height: 1010,
      },
    ],
  },
]

export type Tech = { name: string; /** File name in /public/icons, without .svg. */ icon: string }

export const stack: { title: string; items: Tech[] }[] = [
  {
    title: "Frontend",
    items: [
      { name: "Next.js", icon: "nextdotjs" },
      { name: "JavaScript", icon: "javascript" },
      { name: "HTML", icon: "html5" },
      { name: "CSS", icon: "css3" },
      { name: "Shopify", icon: "shopify" },
      { name: "WordPress", icon: "wordpress" },
    ],
  },
  {
    title: "Backend",
    items: [
      { name: "Java", icon: "openjdk" },
      { name: "Strapi CMS", icon: "strapi" },
      { name: "Node.js", icon: "nodedotjs" },
      { name: "REST APIs", icon: "rest-api" },
    ],
  },
  {
    title: "AI & Automation",
    items: [
      { name: "Python", icon: "python" },
      { name: "Web scraping", icon: "web-scraping" },
      { name: "Task automation", icon: "task-automation" },
    ],
  },
  {
    title: "Data Analytics",
    items: [
      { name: "Pandas", icon: "pandas" },
      { name: "NumPy", icon: "numpy" },
      { name: "Power BI", icon: "powerbi" },
      { name: "Excel", icon: "microsoftexcel" },
      { name: "Jupyter", icon: "jupyter" },
      { name: "Data cleaning", icon: "data-cleaning" },
      { name: "Data visualization", icon: "data-visualization" },
      { name: "Exploratory analysis", icon: "exploratory-analysis" },
    ],
  },
  { title: "Databases", items: [{ name: "SQL", icon: "sql" }, { name: "MySQL", icon: "mysql" }] },
  {
    title: "Developer Tools",
    items: [
      { name: "VS Code", icon: "visualstudiocode" },
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github" },
      { name: "Google Colab", icon: "googlecolab" },
      { name: "Android Studio", icon: "androidstudio" },
    ],
  },
]
