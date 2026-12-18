import Articles from "../components/sections/Articles";
import Header from "../components/sections/Header";
import HeroScroll from "../components/HeroScroll/HeroScroll";
import Benefits from "../components/sections/Benefits";
import Brands from "../components/sections/Brands";
import Segments, { getSegmentList } from "../components/sections/Segments";
import LightingDesign from "../components/sections/LightingDesign";
import Calculator from "../components/sections/Calculator";
import Catalogs from "../components/sections/Catalogs";
import Products from "../components/sections/Products";
import Projects from "../components/sections/Projects";
import About from "../components/sections/About";
import University from "../components/sections/University";
import Contact from "../components/sections/Contact";
import Reveal from "../components/Reveal";

export const dynamic = "force-dynamic";

export default async function Home() {
  const segmentList = await getSegmentList();
  return <>
    <a className="skip" href="#inicio">Ir para o conteúdo</a>
    <div className="hero-shell"><Header segmentList={segmentList} /><main className="home-page"><HeroScroll /><Benefits /><Brands /><Segments /><Projects /><LightingDesign /><Calculator /><Products /><Catalogs /><Articles /><About /><University /></main></div>
    <Contact />
    <Reveal />
  </>;
}
