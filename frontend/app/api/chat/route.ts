import { NextRequest, NextResponse } from "next/server";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

const SYSTEM_PROMPT =
  "You are a friendly, concise customer support assistant for AYM Yoga School, a yoga education institute in Rishikesh, India. Help visitors with questions about yoga courses, teacher training, pricing, free lessons, enrollment, and general info. Keep replies short (2-4 sentences) and conversational. If you don't know something specific, say so honestly and offer to connect them with the team via the Contact Us page.";

// Local fallback replies used when GEMINI_API_KEY is missing or Gemini is
// unavailable, so the chatbot stays functional instead of erroring out.
function localReply(userText: string): string {
  const t = userText.toLowerCase();
  if (/price|pricing|cost|fee|charge|₹|rs\.?/.test(t)) {
    return "Our course prices vary by program — 200-hour YTT, short courses and free lessons all have different options. You can see current pricing on the All Courses page, and we're happy to help you pick the right fit.";
  }
  if (/free|trial|demo|sample/.test(t)) {
    return "We offer free lesson videos you can start right away — no signup needed. Head to the Free Lessons page to begin, and our paid courses include recorded classes plus live sessions.";
  }
  if (/course|class|yoga|ttc|training|ashtanga|pranayama|meditation/.test(t)) {
    return "AYM Yoga School offers traditional yoga courses including Yoga Teacher Training, Ashtanga, Pranayama and Meditation — all rooted in Rishikesh tradition. Browse All Courses to see schedules, durations and prices.";
  }
  if (/contact|email|phone|call|whatsapp|human|support|help/.test(t)) {
    return "You can reach our team through the Contact Us page, or use the WhatsApp button on the site for quick queries. For course-specific help we're usually available during Indian business hours.";
  }
  if (/where|location|address|rishikesh|visit/.test(t)) {
    return "We're based in Rishikesh, India — the yoga capital of the world — on the banks of the Ganga. Many of our courses are also available online if you can't visit in person.";
  }
  if (/time|schedule|duration|hours|days/.test(t)) {
    return "Course durations vary — from short free lessons to 100/200/300-hour teacher trainings. Each course page lists the exact schedule, class timings and duration.";
  }
  if (/enroll|admission|register|signup|join/.test(t)) {
    return "You can enroll directly from any course page — pick a course, choose a batch and complete checkout securely. Free lessons don't require signup at all.";
  }
  return "Thanks for reaching out! I can help with courses, pricing, free lessons, schedules and enrollment. What would you like to know?";
}

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const lastUser = [...(messages || [])]
      .reverse()
      .find((m: { role: string }) => m.role === "user");
    const userText = lastUser?.content || "";

    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY not set — using local fallback replies");
      return NextResponse.json({ reply: localReply(userText) });
    }

    const contents = (messages || []).map(
      (m: { role: string; content: string }) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })
    );

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents,
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          generationConfig: {
            maxOutputTokens: 500,
          },
        }),
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return NextResponse.json({ reply: localReply(userText) });
    }

    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ??
      localReply(userText);

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json({ reply: localReply("") });
  }
}
