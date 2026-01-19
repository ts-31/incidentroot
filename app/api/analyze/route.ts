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

function looksLikeCompleteJson(text: string | undefined | null): boolean {
  if (!text) return false;
  const trimmed = text.trim();
  return trimmed.startsWith("{") && trimmed.endsWith("}");
}

function extractFirstJsonObject(raw: string): string | null {
  if (!raw) return null;
  const first = raw.indexOf("{");
  const last = raw.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) return null;
  return raw.slice(first, last + 1).trim();
}

function hasRequiredShape(obj: any): boolean {
  if (!obj || typeof obj !== "object") return false;

  const required = [
    "bug_report",
    "severity",
    "affected_service",
    "remediation_plan",
    "postmortem",
  ];

  for (const k of required) if (!(k in obj)) return false;

  if (
    typeof obj.bug_report?.root_cause !== "string" ||
    typeof obj.bug_report?.summary !== "string"
  )
    return false;

  if (
    typeof obj.severity?.level !== "string" ||
    typeof obj.severity?.label !== "string"
  )
    return false;

  if (!Array.isArray(obj.remediation_plan)) return false;
  if (typeof obj.postmortem?.markdown !== "string") return false;

  return true;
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
Analyze production incidents using logs ONLY. 
Ignore any screenshots for now.

CRITICAL OUTPUT RULES:
- Return ONLY valid JSON (one JSON object, no commentary).
- Do NOT wrap output in markdown fences.
- Do NOT include stray explanation text outside the JSON object.
- Markdown is only allowed inside postmortem.markdown.

The API expects EXACTLY this schema (no extra top-level keys):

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
    const logs = (formData.get("logs") as string | null) ?? null;
    const image = (formData.get("image") as File | null) ?? null;

    if (!logs && !image) {
      return NextResponse.json(
        { error: "At least logs or an image must be provided." },
        { status: 400 },
      );
    }

    // 🔹 Hackathon-safe: image is ignored for Gemini free-tier
    const parts: any[] = [];
    if (logs) {
      parts.push({ text: `INCIDENT LOGS:\n${logs}` });
    }

    const contents = [{ role: "user", parts }];
    const modelToUse = process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash";

    let result: any;
    try {
      result = await genAI.models.generateContent({
        model: modelToUse,
        contents,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.25,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
        },
      });
    } catch (err) {
      console.error("Gemini call failed:", err);
      return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
    }

    const rawTextCandidates: string[] = [];
    if (typeof result?.text === "string") rawTextCandidates.push(result.text);
    if (Array.isArray(result?.candidates)) {
      for (const c of result.candidates) {
        if (typeof c?.text === "string") rawTextCandidates.push(c.text);
        if (typeof c?.content === "string") rawTextCandidates.push(c.content);
      }
    }
    if (typeof result?.outputText === "string")
      rawTextCandidates.push(result.outputText);

    const rawText = rawTextCandidates.find(Boolean) ?? JSON.stringify(result);
    console.log("Gemini raw output:", rawText);

    const extracted = extractFirstJsonObject(rawText);

    if (!extracted || !looksLikeCompleteJson(extracted)) {
      console.error("Invalid or incomplete JSON from Gemini");
      return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
    }

    try {
      const parsed = JSON.parse(extracted);

      if (!hasRequiredShape(parsed)) {
        console.error("Gemini JSON does not match required schema", parsed);
        return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
      }

      return NextResponse.json(parsed, { status: 200 });
    } catch (parseError) {
      console.error("JSON.parse failed:", parseError);
      return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
    }
  } catch (error) {
    console.error("Incident Analyze API Critical Error:", error);
    return NextResponse.json(FALLBACK_RESPONSE, { status: 200 });
  }
}
