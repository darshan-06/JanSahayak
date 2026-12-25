import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    application: "jansahayak",
    version: "0.1.0",
  });
}
