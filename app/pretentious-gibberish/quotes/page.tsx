import Header from "@/components/header";
import FloatingCircles from "@/components/ui/bg-circles";
import QuotesContainer from "@/app/pretentious-gibberish/quotes/_components/quotes-container";
import { Metadata } from "next";
import { getPortfolioContent } from "@/lib/portfolio-data";

export const revalidate = 3600; // Keep aligned with portfolio data cache revalidation.

export const metadata: Metadata = {
  title: "Quotes",
  description: "Quotes and lines collected by Sajawal Hassan.",
};

async function Page() {
  const { quotes } = await getPortfolioContent();

  return (
    <div className="home-page relative">
      <div className="w-full h-full  relative pb-30">
        <Header />

        <div className="px-[14px] md:px-[24px] lg:px-[60px] mt-[30px] max-width-stuff">
          <QuotesContainer quotes={quotes} />
        </div>
      </div>
      <FloatingCircles />
    </div>
  );
}

export default Page;
