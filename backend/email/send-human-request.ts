import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

type SendHumanRequestParams = {
  to: string;
  businessName: string;
  visitorName: string;
  visitorEmail: string;
  message: string;
};

export async function sendHumanRequestEmail({
  to,
  businessName,
  visitorName,
  visitorEmail,
  message,
}: SendHumanRequestParams) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY is missing. Skipping email notification.");
    return;
  }

  const from = process.env.RESEND_FROM_EMAIL || "LeadBot <onboarding@resend.dev>";

  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: visitorEmail,
    subject: `[${businessName}] New human contact request from ${visitorName}`,
    html: `
      <h2>New Human Contact Request</h2>
      <p><strong>Business:</strong> ${businessName}</p>
      <p><strong>Visitor Name:</strong> ${visitorName}</p>
      <p><strong>Visitor Email:</strong> ${visitorEmail}</p>
      <p><strong>Message / Question:</strong></p>
      <blockquote style="border-left: 3px solid #ccc; padding-left: 12px; color: #333;">
        ${message.replace(/\n/g, "<br />")}
      </blockquote>
      <p>You can view and manage this request in your dashboard.</p>
    `,
  });

  if (error) {
    console.error("Failed to send human request email:", error);
    throw new Error(`Email error: ${error.message}`);
  }
}