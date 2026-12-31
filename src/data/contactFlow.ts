/**
 * The "Let's Build Something" conversation. Shared by the UI and the server route:
 * the browser sends option ids only, and the server looks the wording up here.
 */

export type StepId = "purpose" | "interest" | "timing"
export type Answers = Partial<Record<StepId, string>>

type Option = {
  id: string
  label: string
  /** How the answer reads inside the sentence that builds up as you go. */
  phrase: string
  /** Skip the timing question after this answer. */
  skipTiming?: boolean
}

type Purpose = Option & {
  question?: string
  interests?: Option[]
  /** Shown above the email field. */
  closing: string
}

export const purposes: Purpose[] = [
  {
    id: "project",
    label: "I have a project idea",
    phrase: "I have a project idea",
    question: "What are you interested in?",
    interests: [
      { id: "web", label: "Website or web application", phrase: "for a website or web app" },
      { id: "ai", label: "AI and automation", phrase: "around AI and automation" },
      { id: "shopify", label: "E-commerce and Shopify", phrase: "for e-commerce and Shopify" },
      { id: "game", label: "Game development", phrase: "for a game" },
      { id: "other", label: "Something else", phrase: "that doesn't fit a box" },
    ],
    closing: "Sounds interesting! Leave your email and I'll personally get back to you.",
  },
  {
    id: "job",
    label: "I have a job opportunity",
    phrase: "I have a job opportunity",
    question: "What kind of role is it?",
    interests: [
      { id: "fullstack", label: "Full Stack Development", phrase: "in full stack development" },
      { id: "backend", label: "Backend Development", phrase: "in backend development" },
      { id: "ai", label: "AI Engineering", phrase: "in AI engineering" },
      { id: "contract", label: "Freelance or Contract", phrase: "on a freelance or contract basis" },
      { id: "other", label: "Other opportunities", phrase: "that's a little different" },
    ],
    closing: "Thanks for thinking of me. Leave your email and we can talk about the role.",
  },
  {
    id: "collaborate",
    label: "Let's collaborate",
    phrase: "I'd like to collaborate",
    question: "What should we make together?",
    interests: [
      { id: "code", label: "Something with code", phrase: "on something with code" },
      { id: "art", label: "Something with art", phrase: "on something with art" },
      { id: "both", label: "A bit of both", phrase: "on a bit of code and a bit of art" },
      { id: "other", label: "Something else", phrase: "on something else" },
    ],
    closing: "I like making things with people. Leave your email and let's compare notes.",
  },
  {
    id: "artwork",
    label: "I'm interested in your artwork",
    phrase: "I'm interested in your artwork",
    question: "What did you have in mind?",
    interests: [
      { id: "custom", label: "Custom artwork", phrase: "and would like a custom piece" },
      { id: "collaboration", label: "Art collaboration", phrase: "and an art collaboration" },
      { id: "enquiry", label: "Artwork enquiry", phrase: "and have a question about a piece", skipTiming: true },
      { id: "other", label: "Something else", phrase: "and something else", skipTiming: true },
    ],
    closing: "That means a lot. Leave your email and I'll write back about the artwork.",
  },
  {
    id: "hello",
    label: "Just saying hello",
    phrase: "I'm just saying hello",
    closing: "Hello to you too! Leave your email and I'll say it back properly.",
  },
]

export const timings: Option[] = [
  { id: "asap", label: "As soon as possible", phrase: "starting as soon as possible" },
  { id: "weeks", label: "Within a few weeks", phrase: "starting within a few weeks" },
  { id: "exploring", label: "I'm just exploring", phrase: "but I'm just exploring for now" },
]

export type Step = { id: StepId; question: string; options: Option[] }

/** The questions that apply, given what has been answered so far. */
export function stepsFor(answers: Answers): Step[] {
  const steps: Step[] = [{ id: "purpose", question: "What brings you here?", options: purposes }]
  const purpose = purposes.find((p) => p.id === answers.purpose)
  // Before the first answer, assume the full path so the progress count does not jump around.
  if (purpose && !purpose.interests) return steps
  steps.push({
    id: "interest",
    question: purpose?.question ?? "What are you interested in?",
    options: purpose?.interests ?? [],
  })
  const interest = purpose?.interests?.find((o) => o.id === answers.interest)
  if (!interest?.skipTiming) {
    steps.push({ id: "timing", question: "When are you looking to start?", options: timings })
  }
  return steps
}

export type ResolvedAnswer = { id: StepId; question: string; label: string; phrase: string }

/** Turns ids into wording. Returns null when an applicable question has no valid answer. */
export function resolveAnswers(answers: Answers): ResolvedAnswer[] | null {
  const resolved: ResolvedAnswer[] = []
  for (const step of stepsFor(answers)) {
    const option = step.options.find((o) => o.id === answers[step.id])
    if (!option) return null
    resolved.push({ id: step.id, question: step.question, label: option.label, phrase: option.phrase })
  }
  return resolved
}

export const closingFor = (answers: Answers) => purposes.find((p) => p.id === answers.purpose)?.closing ?? ""

/** Deliberately loose: one @, a dot in the domain, no spaces. Delivery is the real test. */
export const isEmail = (value: string) => value.length <= 254 && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(value)
