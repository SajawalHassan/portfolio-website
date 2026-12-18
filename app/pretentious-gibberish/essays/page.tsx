import Header from "@/components/header";
import FloatingCircles from "@/components/ui/bg-circles";
import { EssaysContainer } from "@/app/pretentious-gibberish/essays/_components/essays-container";
import { Metadata } from "next";
import { getPortfolioContent } from "@/lib/portfolio-data";

export const revalidate = 3600; // Keep aligned with portfolio data cache revalidation.

export const metadata: Metadata = {
  title: "Essays",
  description: "Essays and long-form thoughts by Sajawal Hassan.",
};

async function Page() {
  const { essays } = await getPortfolioContent();

  return (
    <div className="home-page relative">
      <div className="w-full h-full relative pb-30">
        <Header />

        <div className="px-[14px] md:px-[24px] lg:px-[60px] mt-[30px] max-width-stuff">
          <EssaysContainer essays={essays} />
        </div>
      </div>
      <FloatingCircles />
    </div>
  );
}

export default Page;
