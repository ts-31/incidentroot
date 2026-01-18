import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { Buffer } from "buffer";

const FALLBACK_RESPONSE = {
  bug_report: {
    root_cause: "Unable to confidently determine root cause from provided data",
    summary: "",
  },
  severity: {
    level: "P3",
    label: "LOW",
  },
  affected_service: "",
  remediation_plan: [],
  postmortem: {
    title: "Incident Postmortem",
    markdown: "",
  },
};

/**
 * Guard against truncated Gemini output.
 * We only attempt JSON.parse if it looks complete.
 */
function looksLikeCompleteJson(text: string): boolean {
  if (!text) return false;
  const trimmed = text.trim();
  return trimmed.startsWith("{") && trimmed.endsWith("}");
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY missing");
      return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
    }

    const genAI = new GoogleGenAI({ apiKey });

    const systemPrompt = `
You are an AI Site Reliability Engineer.

Analyze production incidents using logs and/or screenshots.

CRITICAL OUTPUT RULES:
- Return ONLY valid JSON
- ALL strings must be valid JSON strings
- Escape all newlines as \\n
- Escape all quotes inside strings
- Do NOT include raw line breaks inside strings
- Do NOT include trailing commas
- Do NOT wrap output in markdown fences

The JSON must match this schema EXACTLY:

{
  "bug_report": {
    "root_cause": "string",
    "summary": "string"
  },
  "severity": {
    "level": "P0 | P1 | P2 | P3",
    "label": "CRITICAL | HIGH | MEDIUM | LOW"
  },
  "affected_service": "string",
  "remediation_plan": [
    {
      "step": number,
      "title": "string",
      "command": "string"
    }
  ],
  "postmortem": {
    "title": "string",
    "markdown": "string"
  }
}
`;

    const formData = await req.formData();
    const logs = formData.get("logs") as string | null;
    const image = formData.get("image") as File | null;

    if (!logs && !image) {
      return NextResponse.json(
        {
          error:
            "Validation failed: At least logs or an image must be provided.",
        },
        { status: 400 },
      );
    }

    const contents: any[] = [];

    if (logs) {
      contents.push({
        role: "user",
        parts: [{ text: `INCIDENT LOGS:\n${logs}` }],
      });
    }

    if (image) {
      const imageBytes = await image.arrayBuffer();
      const base64Data = Buffer.from(imageBytes).toString("base64");
      contents.push({
        role: "user",
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: image.type || "image/jpeg",
            },
          },
        ],
      });
    }

    // Single generation attempt
    let result = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.3,
        maxOutputTokens: 4096, // 🔑 increased to prevent truncation
        responseMimeType: "application/json",
      },
    });

    let textOutput = result.text;
    console.log("Gemini raw output:", textOutput);

    // Retry once if output looks truncated
    if (!looksLikeCompleteJson(textOutput)) {
      console.warn("Gemini output appears truncated. Retrying once...");
      result = await genAI.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.2, // slightly lower on retry
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
        },
      });
      textOutput = result.text;
      console.log("Gemini retry output:", textOutput);
    }

    // Final guard before parsing
    if (!looksLikeCompleteJson(textOutput)) {
      console.error("Final Gemini output still incomplete. Falling back.");
      return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
    }

    try {
      const json = JSON.parse(textOutput);
      console.log(
        "Incident Analyze API Response:",
        JSON.stringify(json, null, 2),
      );
      return NextResponse.json(json, { status: 200 });
    } catch (parseError) {
      console.error("JSON parse failed:", parseError, textOutput);
      return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
    }
  } catch (error) {
    console.error("Incident Analyze API Critical Error:", error);
    return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
  }
}
