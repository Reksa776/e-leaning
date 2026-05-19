import Navbar from "@/components/home/navbar-main"
import Hero from "@/components/home/hero"
import About from "@/components/home/about"
import Programs from "@/components/home/programs"
import Contact from "@/components/home/contact"
import Footer from "@/components/home/footer"

export default function Home() {
  return (
    <>
      <Navbar />
        <Hero />
        <About />
        <Programs />
        <Contact />
      <Footer />
    </>
  )
}
