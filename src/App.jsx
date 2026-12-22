import { LangProvider } from './i18n'
import Hero from './components/Hero'
import Projects from './components/Projects'
import Experience from './components/Experience'
import About from './components/About'
import Footer from './components/Footer'

export default function App() {
  return (
    <LangProvider>
      <Hero />
      <main className="sheet space-y-24 py-20 lg:space-y-36 lg:py-32">
        <Projects />
        <Experience />
        <About />
      </main>
      <Footer />
    </LangProvider>
  )
}
