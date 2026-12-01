import "server-only";

export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export type SendResult = { sent: boolean; error?: string };

function env(name: string) {
  return process.env[name]?.trim() ?? "";
}

export async function sendEmail(message: EmailMessage): Promise<SendResult> {
  const apiKey = env("MAILGUN_API_KEY");
  if (!apiKey) {
    console.warn(`[mail] MAILGUN_API_KEY missing, not sending "${message.subject}" to ${message.to}`);
    return { sent: false, error: "MAILGUN_API_KEY no esta configurada." };
  }

  const from = env("MAILGUN_FROM") || "La Yunta <support@mg.layunta.ar>";
  const domain = env("MAILGUN_DOMAIN") || from.slice(from.lastIndexOf("@") + 1).replace(/>$/, "");
  const replyTo = env("CONTACT_EMAIL");

  const body = new URLSearchParams({
    from,
    to: message.to,
    subject: message.subject,
    text: message.text,
  });
  if (message.html) {
    body.set("html", message.html);
  }
  if (replyTo) {
    body.set("h:Reply-To", replyTo);
  }

  try {
    const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`api:${apiKey}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    });

    if (!response.ok) {
      const error = `Mailgun devolvio ${response.status}: ${(await response.text()).slice(0, 300)}`;
      console.error(`[mail] ${error}`);
      return { sent: false, error };
    }

    return { sent: true };
  } catch (error) {
    console.error("[mail] request failed", error);
    return { sent: false, error: error instanceof Error ? error.message : "Error de red." };
  }
}
