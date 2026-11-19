import { createRequire } from "node:module";
import type { Transporter } from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

const SMTP_HOST = "mail.spacemail.com";
const SMTP_PORT = 465;

const require = createRequire(`${process.cwd()}/package.json`);
const nodemailer = require("nodemailer") as typeof import("nodemailer");

export function mailConfigured() {
  return Boolean(mailbox() && password());
}

export async function sendSpacemail(input: { to: string; subject: string; text: string }) {
  const user = mailbox();
  const pass = password();
  if (!user || !pass) throw new Error("Spacemail is not configured");
  const transport: Transporter<SMTPTransport.SentMessageInfo> = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  });
  try {
    await transport.sendMail({ from: user, to: input.to, subject: input.subject, text: input.text });
  } catch (error) {
    throw new Error(redact(error instanceof Error ? error.message : "Spacemail could not send the message", pass));
  } finally {
    transport.close();
  }
}

function mailbox() {
  return process.env.AUTH_FROM_EMAIL?.trim() ?? "";
}

function password() {
  return process.env.SPACEMAIL_PASSWORD?.trim() ?? "";
}

function redact(message: string, secret: string) {
  return secret ? message.split(secret).join("mailbox password") : message;
}
