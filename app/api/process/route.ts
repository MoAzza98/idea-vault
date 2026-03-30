import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const anthropic = new Anthropic();

function buildPrompt(rawText: string): string {
  return `You are an expert game designer and product strategist. A creator is dumping raw idea notes — stream of consciousness, excited, rough. Extract the essence and structure it. Respond ONLY with valid JSON, no markdown, no backticks, no preamble.

Silently correct voice transcription errors using this glossary:
- "beast man" / "beastman" / "beast mon" → BrawlMon
- "agent fortress" → Agent Fortress
- "silk bazaar" / "silk bizarre" → Silk Bazaar
- "hyper verse" / "hyperverce" → HypurrVerse
- "hyper liquid" → Hyperliquid
- "persona OS" / "persona us" → personaOS
- "toyo world" → ToyoWorld
- "dreamilio" / "dream ilio" → DreamilioMaker
- "cloud code" / "clod code" → Claude Code
- "super base" / "sooper base" → Supabase
- "x402" / "ex 402" → x402

Return JSON with exactly these fields:
{"title":"2-5 word name","concept":"one sentence core idea","hook":"2-3 sentences on emotional pull","playerFeeling":"1-2 sentences on user emotional experience","mechanic":"key mechanic or null","expansion":"expansion direction or null","hookScore":7,"tags":["tag1","tag2"]}

Raw idea: ${rawText}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rawText } = body;

    if (!rawText || typeof rawText !== "string") {
      return NextResponse.json(
        { error: "rawText is required" },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: buildPrompt(rawText) }],
    });

    const text =
      message.content[0].type === "text" ? message.content[0].text : "";
    const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(clean);

    return NextResponse.json(parsed);
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
