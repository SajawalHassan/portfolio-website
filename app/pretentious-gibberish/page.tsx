import Header from "@/components/header";
import { PretentiousGiberrishContainer } from "@/app/pretentious-gibberish/_components/pretentious-giberrish-container";
import FloatingCircles from "@/components/ui/bg-circles";
import { Metadata } from "next";
import { getPortfolioContent } from "@/lib/portfolio-data";

export const revalidate = 3600; // Keep aligned with portfolio data cache revalidation.

export const metadata: Metadata = {
  title: "Pretentious Gibberish",
  description: "Essays, poems, quotes, and unfinished novels by Sajawal Hassan.",
};

async function Page() {
  const content = await getPortfolioContent();

  return (
    <div className="home-page relative">
      <div className="w-full h-full  relative pb-30">
        <Header />

        <div className="px-[14px] md:px-[24px] mt-[30px] max-width-stuff lg:max-w-[900px] xl:max-w-full min-[1700px]:max-w-[1800px]">
          <PretentiousGiberrishContainer {...content} />
        </div>
      </div>
      <FloatingCircles />
    </div>
  );
}

export default Page;
