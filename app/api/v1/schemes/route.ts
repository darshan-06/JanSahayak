import { NextRequest, NextResponse } from "next/server";
import { searchSchemes } from "@/lib/schemes/repository";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const jurisdiction = searchParams.get("jurisdiction") ?? "karnataka";

  const { schemes, source } = await searchSchemes({
    q,
    category,
    jurisdiction,
  });

  return NextResponse.json({
    count: schemes.length,
    jurisdiction,
    source,
    schemes,
  });
}
