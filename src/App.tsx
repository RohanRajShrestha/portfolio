import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Projects from './components/Projects'
import GitStats from './components/GitStats'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import VisitorBadges from './components/VisitorBadges'
import CarMode from './components/CarMode'
import ThanosMode from './components/ThanosMode'
import { FeatureModeProvider } from './contexts/FeatureModeContext'

function App() {
  return (
    <FeatureModeProvider>
      <Navbar />
      <Hero />
      <About />
      <Projects />
      <GitStats />
      <Contact />
      <Footer />
      <ScrollToTop />
      <VisitorBadges />
      <CarMode />
      <ThanosMode />
    </FeatureModeProvider>
  )
}

export default App
