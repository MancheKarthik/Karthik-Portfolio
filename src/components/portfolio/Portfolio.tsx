import { Nav } from "./Nav"
import { Hero } from "./hero/Hero"
import { About } from "./about/About"
import { Projects } from "./projects/Projects"
import { Experience } from "./Experience"
import { Stack } from "./Stack"
import { Gallery } from "./gallery/Gallery"
import { Contact } from "./contact/Contact"
import { Footer } from "./Footer"

export function Portfolio() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Projects />
        <Experience />
        <Stack />
        <Gallery />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
