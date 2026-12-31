import { certifications, education, experience, extracurricular, projects } from "./portfolio"

/** Developer and artist, the two halves the About section is built around. */
export type Side = "logic" | "art"

export const identity = {
  logic: {
    word: "Logic",
    text: "By day I build full-stack web apps with Next.js, Strapi CMS and REST APIs, and write the Python that scrapes, cleans and automates away manual work.",
  },
  art: {
    word: "Imagination",
    text: "Away from the editor I draw and paint: pencil sketches, portraits, paintings and digital art. In college I led creatives for the Students Council and the Alegria committee.",
  },
  both: {
    word: "Karthik",
    line: "Logic meets imagination.",
    text: "Move across the name. It is the same person on both sides.",
  },
}

export const story =
  "I'm a software developer at TING Works in Mumbai with a B.Tech in Electronics and Computer Science and a real love for data. I enjoy the full journey, from messy datasets in Pandas and SQL to dashboards that make the answer obvious. Always curious, constantly experimenting, and driven by the details that make the difference."

export const pillars = [
  {
    title: "Analyse",
    text: "Clean, transform and explore data with Python, Pandas and SQL, then tell its story in Power BI.",
  },
  {
    title: "Build",
    text: "Full-stack web apps with Next.js, JavaScript, Strapi CMS and REST APIs that are responsive and fast.",
  },
  {
    title: "Automate",
    text: "Python scripts for scraping and repetitive tasks, so teams spend time on decisions, not data entry.",
  },
]

export type Milestone = {
  id: string
  side: Side
  when: string
  title: string
  place: string
  detail: string
}

const [btech, hsc] = education
const [ting, qspiders] = experience
const creative = extracurricular.map((entry) => {
  const [title, rest] = entry.split(" — ")
  return { title, place: rest.split(", ")[0] }
})

/** Chronological. Dates come straight from portfolio.ts, so edit them there. */
export const journey: Milestone[] = [
  { id: "hsc", side: "logic", when: hsc.period, title: "HSC", place: hsc.school, detail: hsc.degree },
  {
    id: "btech",
    side: "logic",
    when: btech.period,
    title: "B.Tech",
    place: btech.school,
    detail: `${btech.degree}, ${btech.location}.`,
  },
  ...creative.map((c, i) => ({
    id: `creative-${i}`,
    side: "art" as const,
    when: "During B.Tech",
    title: c.title,
    place: c.place,
    detail: `Led the creative side of the ${c.place} at ${btech.school}.`,
  })),
  {
    id: "certs",
    side: "logic",
    when: "May — Sept 2024",
    title: "Certified",
    place: certifications[0].issuer,
    detail: `${certifications.map((c) => c.name).join(", ")}.`,
  },
  {
    id: "qspiders",
    side: "logic",
    when: qspiders.period,
    title: qspiders.role,
    place: qspiders.company,
    detail: qspiders.points[0],
  },
  { id: "ting", side: "logic", when: ting.period, title: ting.role, place: ting.company, detail: ting.points[0] },
]

const TECH_ORDER = [
  ["Web", ["Next.js", "JavaScript", "HTML", "CSS", "Shopify"]],
  ["Backend", ["Strapi", "REST APIs", "SQL", "Java"]],
  ["Data", ["Python", "Pandas", "NumPy", "Power BI"]],
] as const

const places = [
  ...experience.map((job) => ({ name: job.company, tags: job.tags })),
  ...projects.filter((p) => p.tags.length > 0).map((p) => ({ name: p.title, tags: p.tags })),
]
const used = new Set(places.flatMap((p) => p.tags))
const known = new Set<string>(TECH_ORDER.flatMap(([, items]) => items))
const extra = [...used].filter((t) => !known.has(t))

/** Technologies on one side, the work that used them on the other. Derived from the tags in portfolio.ts. */
export const threads = {
  groups: [
    ...TECH_ORDER.map(([title, items]) => ({ title: title as string, items: items.filter((t) => used.has(t)) as string[] })),
    ...(extra.length ? [{ title: "Also", items: extra }] : []),
  ].filter((g) => g.items.length > 0),
  places,
}
