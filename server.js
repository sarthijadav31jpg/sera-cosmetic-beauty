require("dotenv").config();

const path = require("node:path");
const express = require("express");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

const app = express();
const port = Number(process.env.PORT) || 3000;
const whatsappPhone = (process.env.WHATSAPP_PHONE || "919510137201").replace(/\D/g, "");

app.use(express.json({ limit: "10kb" }));
app.use("/api/inquiries", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many inquiries. Please try again later." }
}));

app.get("/api/config", (request, response) => {
    response.json({ whatsappPhone });
});

app.post("/api/inquiries", async (request, response) => {
    const { name, email, phone, subject, message } = request.body || {};
    const inquiry = { name, email, phone, subject, message };
    const limits = { name: 100, email: 254, phone: 20, subject: 150, message: 5000 };

    for (const [field, maxLength] of Object.entries(limits)) {
        if (typeof inquiry[field] !== "string" || !inquiry[field].trim()) {
            return response.status(400).json({ error: `Please provide a valid ${field}.` });
        }

        inquiry[field] = inquiry[field].trim();

        if (inquiry[field].length > maxLength) {
            return response.status(400).json({ error: `${field} is too long.` });
        }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) {
        return response.status(400).json({ error: "Please provide a valid email address." });
    }

    if (!/^\+?[\d\s().-]{7,20}$/.test(inquiry.phone)) {
        return response.status(400).json({ error: "Please provide a valid contact number." });
    }

    if (/[\r\n]/.test(inquiry.subject)) {
        return response.status(400).json({ error: "Please provide a valid subject." });
    }

    const requiredSettings = [
        "SMTP_HOST",
        "SMTP_PORT",
        "SMTP_USER",
        "SMTP_PASS",
        "INQUIRY_TO_EMAIL"
    ];
    const missingSettings = requiredSettings.filter(setting => !process.env[setting]);

    if (missingSettings.length) {
        console.error(`Inquiry email is not configured. Missing: ${missingSettings.join(", ")}`);
        return response.status(503).json({
            error: "Email service is not configured yet. Please contact us on WhatsApp."
        });
    }

    const smtpPort = Number(process.env.SMTP_PORT);
    if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
        console.error("Inquiry email is not configured: SMTP_PORT must be a valid port.");
        return response.status(503).json({
            error: "Email service is temporarily unavailable. Please contact us on WhatsApp."
        });
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: process.env.SMTP_SECURE === "true",
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        }
    });

    try {
        await transporter.sendMail({
            from: process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER,
            to: process.env.INQUIRY_TO_EMAIL,
            replyTo: inquiry.email,
            subject: `Website inquiry: ${inquiry.subject}`,
            text: [
                `Name: ${inquiry.name}`,
                `Email: ${inquiry.email}`,
                `Contact number: ${inquiry.phone}`,
                `Subject: ${inquiry.subject}`,
                "",
                "Message:",
                inquiry.message
            ].join("\n")
        });
    } catch (error) {
        console.error("Failed to send inquiry email:", error);
        return response.status(502).json({
            error: "We could not send your inquiry right now. Please try again later or contact us on WhatsApp."
        });
    }

    return response.status(200).json({ message: "Inquiry sent successfully." });
});

app.use(express.static(path.join(__dirname)));

app.listen(port, () => {
    console.log(`SERA BEAUTY website running at http://localhost:${port}`);
});
