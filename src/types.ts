export type IncomingMessage = {
	sender: string; // e.g. WhatsApp number in E.164 format
	text: string;
	platform: "whatsapp";
};

export type AiResponse = {
	text: string;
	citations?: string[]; // optional links or sources
	blocked?: boolean; // if blocked by policy
	reason?: string; // reason for block or sanitization
};

export type PolicyResult = {
	allowed: boolean;
	censoredText: string; // may be equal to input or redacted version
	reasons: string[]; // brief policy hits if any
};
