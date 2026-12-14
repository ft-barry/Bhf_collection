import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Hero from "./components/home/Hero";
import Categories from "./components/home/Categories";
import Editorial from "./components/home/Editorial";
import Studio from "./components/home/Studio";
import Discovery from "./components/home/Discovery";
import Instagram from "./components/home/Instagram";
import Closing from "./components/home/Closing";

export default function Home() {
  return (
    <>
      <Header />

      <main className="min-h-screen overflow-x-clip bg-white text-[#1d1d1f]">
        <Hero />
        <Categories />
        <Editorial />
        <Studio />
        <Discovery />
        <Instagram />
        <Closing />
      </main>

      <Footer />
    </>
  );
}
