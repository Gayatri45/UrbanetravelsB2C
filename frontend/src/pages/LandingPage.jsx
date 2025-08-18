import { useState } from 'react'
import Hero from '../components/LandingPage/Hero'
import Features from '../components/LandingPage/Features'
import SliderCard from '../components/LandingPage/SliderCard'
import Mainfeature from '../components/LandingPage/Mainfeature'
import BlogSection from '../components/LandingPage/Blog'
import FAQComponent from '../components/LandingPage/Faq'
import Footer from '../components/LandingPage/Footer'
import StepsComponent from '../components/LandingPage/Steps'
import Reviews from '../components/LandingPage/Reviews'
import SpecialOffers from '../components/LandingPage/Specialoffers'
const LandingPage =() => {
  const [count, setCount] = useState(0)

  return (
    <>
    <Hero/>
    {/* <SpecialOffers/> */}
    {/* <Features/>
    <SliderCard/>
    <StepsComponent/>
    <Mainfeature/>
    <BlogSection/>
    <FAQComponent/>
    <Reviews/> */}
    {/* <Footer/> */}
    </>
  )
}

export default LandingPage
