import { NextResponse } from "next/server";
import { getPortfolioContent } from "@/lib/portfolio-data";

export const revalidate = 3600; // Keep aligned with portfolio data cache revalidation.

export async function GET() {
  try {
    const content = await getPortfolioContent();
    return NextResponse.json(content);
  } catch (error) {
    console.error("[api/portfolio] Failed to load portfolio content:", error);
    return NextResponse.json(
      { error: "Portfolio content is temporarily unavailable." },
      { status: 503 },
    );
  }
}
