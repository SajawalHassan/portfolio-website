import { getPortfolioContent } from "@/lib/portfolio-data";
import { convertTextToUrl } from "@/lib/helper";
import type { MetadataRoute } from "next";

export const revalidate = 3600;

const baseUrl = "https://sajawalhassan.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/about",
    "/talk-to-me",
    "/computers",
    "/computers/web",
    "/computers/linux",
    "/computers/data-science",
    "/computers/random",
    "/pretentious-gibberish",
    "/pretentious-gibberish/essays",
    "/pretentious-gibberish/poems",
    "/pretentious-gibberish/quotes",
  ];

  const { essays } = await getPortfolioContent();

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
    })),
    ...essays
      .filter((essay) => essay.title)
      .map((essay) => ({
        url: `${baseUrl}/pretentious-gibberish/essays/${convertTextToUrl(essay.title)}`,
        // Essay source currently does not expose a reliable modified timestamp; use build/revalidation time.
        lastModified: new Date(),
      })),
  ];
}
