import Header from "@/components/header";
import FloatingCircles from "@/components/ui/bg-circles";
import { EssayItem } from "@/app/pretentious-gibberish/essays/_components/essay-item";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { convertTextToUrl, convertUrlToText, getSubtext } from "@/lib/helper";
import { getPortfolioContent } from "@/lib/portfolio-data";

export const revalidate = 3600; // Keep aligned with portfolio data cache revalidation.

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getEssayBySlug(slug: string) {
  const { essays } = await getPortfolioContent();
  const wanted = convertUrlToText(slug).toLowerCase().trim();
  return essays.find((e) => e.title.toLowerCase().trim() === wanted) ?? null;
}

export async function generateStaticParams() {
  const { essays } = await getPortfolioContent();
  return essays
    .filter((essay) => essay.title)
    .map((essay) => ({ slug: convertTextToUrl(essay.title) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const essay = await getEssayBySlug(slug);

  if (!essay) {
    return {
      title: "Essay not found",
      robots: { index: false, follow: false },
    };
  }

  const description = getSubtext(essay.body, 160);
  const url = `/pretentious-gibberish/essays/${convertTextToUrl(essay.title)}`;

  return {
    title: essay.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: essay.title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: essay.title,
      description,
    },
  };
}

async function Page({ params }: PageProps) {
  const { slug } = await params;
  const essay = await getEssayBySlug(slug);

  if (!essay) notFound();

  const description = getSubtext(essay.body, 160);
  const url = `https://sajawalhassan.vercel.app/pretentious-gibberish/essays/${convertTextToUrl(essay.title)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: essay.title,
    description,
    url,
    mainEntityOfPage: url,
    author: {
      "@type": "Person",
      name: "Sajawal Hassan",
      url: "https://sajawalhassan.vercel.app",
    },
    publisher: {
      "@type": "Person",
      name: "Sajawal Hassan",
      url: "https://sajawalhassan.vercel.app",
    },
    articleSection: essay.badgeText || undefined,
    datePublished: essay.date || undefined,
  };

  return (
    <div className="home-page relative">
      <div className="w-full h-full relative pb-30">
        <Header />

        <div className="px-[14px] md:px-[24px] lg:px-[60px] mt-[30px] max-width-stuff">
          <EssayItem title={essay.title} body={essay.body} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        </div>
      </div>
      <FloatingCircles />
    </div>
  );
}

export default Page;
