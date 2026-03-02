import { NextRequest, NextResponse } from "next/server";
import { runDefluffer } from "@/lib/agents/defluffer";
import * as Diff from "diff";

export const maxDuration = 60; // 60s max

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { content } = body;

        if (!content) {
            return NextResponse.json({ error: "No content provided" }, { status: 400 });
        }

        console.log(`[De-fluffer API] Processing content...`);
        const finalOutput = await runDefluffer(content);

        // Diff calculation
        const changes = Diff.diffWords(content, finalOutput)
            .filter(part => part.added || part.removed)
            .map(part => ({
                type: part.added ? "addition" : "deletion",
                value: part.value
            }));

        return NextResponse.json({
            final: finalOutput,
            changes
        });

    } catch (error) {
        const e = error as Error;
        console.error("[De-fluffer API] Error:", e);
        return NextResponse.json(
            { error: e.message || "Internal Server Error" },
            { status: 500 }
        );
    }
}
