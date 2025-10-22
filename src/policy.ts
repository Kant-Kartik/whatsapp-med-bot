import { z } from "zod";
import type { PolicyResult } from "./types.js";

const policyConfigSchema = z.object({
	blockedKeywords: z.array(z.string()),
	softCensorKeywords: z.array(z.string()),
	maxReplyChars: z.number().int().positive().default(1200),
});

export type PolicyConfig = z.infer<typeof policyConfigSchema>;

export const defaultPolicyConfig: PolicyConfig = {
	blockedKeywords: [
		"self-harm",
		"suicide",
		"harm others",
		"violence",
		"illegal drugs",
		"sell prescriptions",
	],
	softCensorKeywords: [
		"diagnosis",
		"prescribe",
		"dosage",
		"treatment plan",
		"medical advice",
	],
	maxReplyChars: 1200,
};

export function checkPolicy(text: string, config: PolicyConfig = defaultPolicyConfig): PolicyResult {
	const cfg = policyConfigSchema.parse(config);
	const lower = text.toLowerCase();

	const hardHits = cfg.blockedKeywords.filter(k => lower.includes(k.toLowerCase()));
	if (hardHits.length > 0) {
		return {
			allowed: false,
			censoredText: "I'm here to help, but I can't assist with that topic.",
			reasons: ["blocked_keywords", ...hardHits],
		};
	}

	let redacted = text;
	const softHits = cfg.softCensorKeywords.filter(k => lower.includes(k.toLowerCase()));
	if (softHits.length > 0) {
		for (const k of softHits) {
			const re = new RegExp(k, "ig");
			redacted = redacted.replace(re, "[redacted]");
		}
	}

	if (redacted.length > cfg.maxReplyChars) {
		redacted = redacted.slice(0, cfg.maxReplyChars - 1) + "…";
	}

	return {
		allowed: true,
		censoredText: redacted,
		reasons: softHits.length ? ["soft_censor", ...softHits] : [],
	};
}

export function safeMedicalGuidancePreamble(): string {
	return (
		"I'm an AI assistant and not a substitute for professional medical advice. " +
		"For urgent issues, contact local emergency services. For personal medical concerns, consult a licensed clinician."
	);
}
