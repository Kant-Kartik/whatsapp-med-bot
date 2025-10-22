import "dotenv/config";
import express from "express";
import twilio from "twilio";
import { generateSafeReply } from "./ai.js";

const { twiml: TwiML } = twilio;

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/health", (_req, res) => {
	res.json({ ok: true });
});

app.post("/twilio/whatsapp", async (req, res) => {
	try {
		const from = String(req.body.From || "");
		const body = String(req.body.Body || "");

		if (!from || !body) {
			return res.status(400).json({ error: "Missing From or Body" });
		}

		const ai = await generateSafeReply(body);
		const messagingResponse = new TwiML.MessagingResponse();
		messagingResponse.message(ai.text);

		res.type("text/xml").send(messagingResponse.toString());
	} catch (err) {
		console.error(err);
		const messagingResponse = new TwiML.MessagingResponse();
		messagingResponse.message("Sorry, something went wrong. Please try again later.");
		res.type("text/xml").status(200).send(messagingResponse.toString());
	}
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
	console.log(`Server listening on http://localhost:${port}`);
});
