import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { States } from "@/components/site/States";
import { Answer } from "@/components/site/Answer";
import { Phone } from "@/components/site/Phone";
import { Usage } from "@/components/site/Usage";
import { More } from "@/components/site/More";
import { Download } from "@/components/site/Download";
import { Footer } from "@/components/site/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Phone />
        <Answer />
        <Usage />
        <More />
        <States />
        <Download />
      </main>
      <Footer />
    </>
  );
}
