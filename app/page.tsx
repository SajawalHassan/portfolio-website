import FloatingCircles from "@/components/ui/bg-circles";
import Header from "@/components/header";
import Hero from "@/components/homepage/hero";
import TOC from "@/components/homepage/TOC";
import HomeSpotlight from "@/components/homepage/spotlight";
import { getPortfolioContent } from "@/lib/portfolio-data";
import { getSpotlightProjects, pickSpotlightItems, spotlightConfig } from "@/lib/content-data";

export const revalidate = 3600;

export default async function Home() {
  const content = await getPortfolioContent();

  const spotlightProjects = getSpotlightProjects(spotlightConfig.projects);
  const spotlightEssays = pickSpotlightItems(content.essays, spotlightConfig.essays);
  const spotlightPoems = pickSpotlightItems(content.poems, spotlightConfig.poems);
  const spotlightQuotes = pickSpotlightItems(content.quotes, spotlightConfig.quotes);

  return (
    <div className="home-page relative">
      <div className="w-full h-full relative pb-30">
        <Header />
        <div className="px-[14px] md:px-[24px] flex xl:flex-row xl:gap-x-20 xl:justify-between lg:mx-auto gap-y-15 sm:gap-y-20 lg:gap-y-30 flex-col max-width-stuff mt-[42px] md:mx-auto">
          <Hero />
          <TOC />
        </div>
        <div className="px-[14px] md:px-[24px] max-width-stuff mx-auto mt-10 sm:mt-12 xl:mt-14">
          <HomeSpotlight
            projects={spotlightProjects}
            essays={spotlightEssays}
            poems={spotlightPoems}
            quotes={spotlightQuotes}
          />
        </div>
      </div>
      <FloatingCircles />
    </div>
  );
}
