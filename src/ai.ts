import OpenAI from "openai";
import type { AiResponse } from "./types.js";
import { checkPolicy, safeMedicalGuidancePreamble } from "./policy.js";

const systemGuidelines = [
	"You are a concise, friendly WhatsApp assistant for general health information.",
	"Do not provide medical diagnosis or prescribe treatment. Encourage consulting clinicians.",
	"Keep replies short, clear, and helpful. 60-150 words when possible.",
	"Refuse unsafe or disallowed content per policy and offer safe alternatives.",
];

function buildSystemPrompt(): string {
	return [safeMedicalGuidancePreamble(), ...systemGuidelines].join("\n");
}

const useMock = String(process.env.MOCK_AI || "").toLowerCase() === "1" || String(process.env.MOCK_AI || "").toLowerCase() === "true";

export async function generateSafeReply(userText: string, openai?: OpenAI): Promise<AiResponse> {
	const policy = checkPolicy(userText);
	if (!policy.allowed) {
		return {
			text: `${safeMedicalGuidancePreamble()}\n${policy.censoredText}`,
			blocked: true,
			reason: policy.reasons.join(", "),
		};
	}

	if (useMock) {
		const mock = `${safeMedicalGuidancePreamble()}\nThanks for your message. While I can’t provide diagnosis or prescriptions, here’s general info based on what you shared: focus on rest, hydration, balanced nutrition, and monitoring symptoms. If anything worsens or you’re concerned, please consult a licensed clinician.`;
		const postPolicy = checkPolicy(mock);
		const base: AiResponse = { text: postPolicy.censoredText };
		return postPolicy.reasons.length
			? { ...base, reason: postPolicy.reasons.join(", ") }
			: base;
	}

	try {
		const client = openai ?? new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
		const system = buildSystemPrompt();

		const completion = await client.chat.completions.create({
			model: process.env.OPENAI_MODEL || "gpt-4o-mini",
			messages: [
				{ role: "system", content: system },
				{ role: "user", content: policy.censoredText },
			],
			max_tokens: 300,
			temperature: 0.4,
		});

		const raw = completion.choices[0]?.message?.content?.trim() || "";
		const postPolicy = checkPolicy(raw);
		const finalText = postPolicy.allowed ? postPolicy.censoredText : "I'm sorry, I can't share that. Could I help with general wellness information?";

		const base: AiResponse = { text: finalText };
		return postPolicy.reasons.length
			? { ...base, reason: postPolicy.reasons.join(", ") }
			: base;
	} catch (err) {
		console.error(err);
		const fallback = `${safeMedicalGuidancePreamble()}\nI’m currently unable to fetch detailed guidance. Here’s general wellness advice: rest well, hydrate, prioritize balanced nutrition, and monitor symptoms. If anything worsens or you’re concerned, please consult a licensed clinician.`;
		const postPolicy = checkPolicy(fallback);
		const base: AiResponse = { text: postPolicy.censoredText };
		return postPolicy.reasons.length
			? { ...base, reason: postPolicy.reasons.join(", ") }
			: base;
	}
}
