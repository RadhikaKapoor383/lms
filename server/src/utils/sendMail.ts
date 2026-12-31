import ejs from "ejs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

interface EmailOptions {
  email: string;
  subject: string;
  template: string;
  data: { [key: string]: any };
}

// Sends through Brevo's HTTPS API: hosts such as Railway block the SMTP ports
// on their smaller plans.
const sendMail = async ({ email, subject, template, data }: EmailOptions): Promise<void> => {
  const templatePath = path.join(__dirname, "../../templates/mails", template);
  const html: string = await ejs.renderFile(templatePath, data);

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY as string,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Ledger", email: process.env.SMTP_MAIL },
      to: [{ email }],
      subject,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    console.error("Brevo error:", response.status, await response.text());
    throw new Error("Could not send the email. Please try again.");
  }
};

export default sendMail;
