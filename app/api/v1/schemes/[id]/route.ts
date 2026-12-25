import { NextResponse } from "next/server";
import { getSchemeByIdOrSlug } from "@/lib/schemes/repository";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { scheme, source } = await getSchemeByIdOrSlug(id);

  if (!scheme) {
    return NextResponse.json(
      { error: "Scheme not found", id },
      { status: 404 }
    );
  }

  return NextResponse.json({
    source,
    scheme,
  });
}
