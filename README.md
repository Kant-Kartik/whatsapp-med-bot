# WhatsApp Medical Bot

A minimal WhatsApp bot that uses OpenAI to generate safe, policy-censored replies for general health information. It avoids diagnosis/prescriptions and keeps answers concise.

## Features
- Simple Express webhook endpoint for Twilio WhatsApp
- Policy layer with hard blocks and soft redaction
- OpenAI-driven responses with safety preamble
- Minimal TypeScript setup

## Prerequisites
- Node.js 18+
- Twilio account with WhatsApp Sandbox or a WhatsApp-approved number
- OpenAI API key

## Environment Variables
Create a `.env` file in the project root with:

```
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
PORT=3000
# Optional for future outbound usage
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+1234567890
```

## Install & Run

```bash
npm install
npm run dev
```

The server listens on `http://localhost:3000`.

## Twilio WhatsApp Webhook Setup
1. In Twilio Console, go to Messaging > Try it out > WhatsApp Sandbox (or your WhatsApp sender).
2. Set the Inbound Webhook URL (HTTP POST) to:
   - `https://<your-public-host>/twilio/whatsapp`
   - For local dev, use a tunnel (e.g., `ngrok http 3000`) and paste the public URL.
3. Send a WhatsApp message to your Sandbox/number. You should receive a reply.

## Endpoints
- `GET /health` — basic health check
- `POST /twilio/whatsapp` — Twilio WhatsApp webhook (responds with TwiML)

## Policy
- Hard blocks on unsafe topics (e.g., self-harm, violence, illegal sales)
- Soft redaction of medical advice terms (e.g., dosage, prescribe)
- Automatic safety preamble in responses

You can customize policy in `src/policy.ts` by editing `defaultPolicyConfig`.

## Notes
- This bot provides general wellness information only and encourages professional consultation.
- Keep prompts short; responses are capped to stay WhatsApp-friendly.
