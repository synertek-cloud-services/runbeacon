export const prerender = false;

import type { APIRoute } from 'astro';
import { AwsClient } from 'aws4fetch';

interface Env {
  DB: D1Database;
  FROM_EMAIL: string;
  TEAM_NOTIFY_EMAIL: string;
  AWS_ACCESS_KEY_ID: string;
  AWS_SECRET_ACCESS_KEY: string;
  AWS_REGION: string;
  TURNSTILE_SECRET_KEY?: string;
}

const MIN_FILL_MS = 3000;

async function verifyTurnstile(secret: string, token: unknown, ip: string | null): Promise<boolean> {
  if (typeof token !== 'string' || !token) return false;
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
    });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}

export const POST: APIRoute = async ({ request, locals }) => {
  const env = (locals as { runtime?: { env?: Env } }).runtime?.env;

  if (!env?.DB) {
    return json({ error: 'Server configuration error.' }, 500);
  }

  let body: { email?: unknown; hp_check?: unknown; elapsedMs?: unknown; 'cf-turnstile-response'?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ error: 'Invalid request body.' }, 400);
  }

  // Bot traps: return success so bots get no signal. Nothing is stored or emailed.
  if (typeof body.hp_check === 'string' && body.hp_check.length > 0) {
    return json({ success: true }, 200);
  }
  // Measured by the browser, so a wrong visitor clock cannot matter.
  const elapsedMs = Number(body.elapsedMs);
  if (Number.isFinite(elapsedMs) && elapsedMs < MIN_FILL_MS) {
    return json({ success: true }, 200);
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const human = await verifyTurnstile(
      env.TURNSTILE_SECRET_KEY,
      body['cf-turnstile-response'],
      request.headers.get('CF-Connecting-IP')
    );
    if (!human) {
      return json({ error: 'Verification failed. Please reload and try again.' }, 400);
    }
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (!email) {
    return json({ error: 'Email is required.' }, 400);
  }

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: 'Please enter a valid email address.' }, 400);
  }

  let isDuplicate = false;
  try {
    await env.DB.prepare('INSERT INTO subscribers (email) VALUES (?)')
      .bind(email)
      .run();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('UNIQUE constraint')) {
      isDuplicate = true;
      try {
        await env.DB.prepare(
          "INSERT INTO engagement_log (email, event_type) VALUES (?, 'duplicate')"
        ).bind(email).run();
      } catch { /* non-fatal */ }
    } else {
      console.error('D1 insert error:', message);
      return json({ error: 'Failed to save your signup. Please try again.' }, 500);
    }
  }

  if (!isDuplicate) {
    try {
      await env.DB.prepare(
        "INSERT INTO engagement_log (email, event_type) VALUES (?, 'subscribe')"
      ).bind(email).run();
    } catch { /* non-fatal */ }
  }

  if (!isDuplicate && env.AWS_ACCESS_KEY_ID) {
    // Email clients ignore CSS vars and web fonts: hardcoded dark-theme values from
    // global.css, table layout, system font stack, PNG logo (no SVG support).
    const userHtml = `
<!doctype html>
<html><head><meta charset="utf-8"><meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light"></head>
<body style="margin:0;padding:0;background:#0c0e16;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0c0e16" style="background:#0c0e16;">
 <tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;">
   <tr><td style="padding:0 0 20px 4px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
     <td style="vertical-align:middle;padding-right:10px;"><img src="https://runbeacon.net/email-mark.png" width="22" height="38" alt="" style="display:block;border:0;"></td>
     <td style="vertical-align:middle;font-size:19px;font-weight:600;color:#e6e9f5;letter-spacing:-0.2px;">Beacon RMM</td>
    </tr></table>
   </td></tr>
   <tr><td bgcolor="#141720" style="background:#141720;border:1px solid #282d40;border-radius:12px;padding:0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
     <tr><td height="3" style="height:3px;line-height:3px;font-size:0;background:#7c3aed;border-radius:12px 12px 0 0;">&nbsp;</td></tr>
     <tr><td style="padding:32px 32px 8px;">
      <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#2dcfa0;font-family:'SFMono-Regular',Consolas,monospace;margin:0 0 12px;">You're on the list</div>
      <h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;font-weight:700;color:#e6e9f5;">Hosted Beacon RMM is coming.</h1>
      <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#a2a8c1;">We'll email you once, when Beacon RMM hosted by Spirewick launches. No newsletters, no drip sequences.</p>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.65;color:#a2a8c1;">You don't have to wait. Beacon RMM is open source and available today: run it on your own Cloudflare account, free tier included.</p>
     </td></tr>
     <tr><td style="padding:0 32px 32px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
       <td bgcolor="#4169e1" style="background:#4169e1;border-radius:8px;"><a href="https://github.com/synertek-cloud-services/beacon" style="display:inline-block;padding:12px 22px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">Self-host Beacon RMM</a></td>
      </tr></table>
     </td></tr>
    </table>
   </td></tr>
   <tr><td style="padding:20px 4px 0;font-size:12.5px;line-height:1.6;color:#7f86a3;">
    Beacon RMM is an open-source project from Synertek Cloud Services.<br>
    Signed up by mistake? Reply to this email and we'll remove you.<br>
    Questions? Write <a href="mailto:hello@runbeacon.net" style="color:#a2a8c1;">hello@runbeacon.net</a>.
   </td></tr>
  </table>
 </td></tr>
</table>
</body></html>`.trim();

    const safeEmail = email.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const teamHtml = `
<!doctype html>
<html><head><meta charset="utf-8"><meta name="color-scheme" content="dark light"><meta name="supported-color-schemes" content="dark light"></head>
<body style="margin:0;padding:0;background:#0c0e16;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0c0e16" style="background:#0c0e16;">
 <tr><td align="center" style="padding:24px 16px;">
  <table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:480px;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;">
   <tr><td bgcolor="#141720" style="background:#141720;border:1px solid #282d40;border-radius:12px;padding:24px 28px;">
    <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#2dcfa0;font-family:'SFMono-Regular',Consolas,monospace;margin:0 0 10px;">New hosted signup</div>
    <div style="font-size:20px;font-weight:700;color:#e6e9f5;margin:0 0 6px;word-break:break-all;"><a href="mailto:${safeEmail}" style="color:#e6e9f5;text-decoration:none;">${safeEmail}</a></div>
    <div style="font-size:13.5px;line-height:1.6;color:#a2a8c1;">Joined the Beacon RMM hosted (Spirewick) waitlist from the website.</div>
   </td></tr>
  </table>
 </td></tr>
</table>
</body></html>`.trim();

    try {
      // Trim: secrets pasted into the dashboard/CLI often carry a trailing newline,
      // which corrupts the SigV4 Authorization header.
      const region = env.AWS_REGION.trim();
      const aws = new AwsClient({
        accessKeyId: env.AWS_ACCESS_KEY_ID.trim(),
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY.trim(),
        service: 'ses',
        region,
      });
      const endpoint = `https://email.${region}.amazonaws.com/v2/email/outbound-emails`;

      await Promise.all([
        sesEmail(aws, endpoint, env.FROM_EMAIL, email, "You're on the hosted Beacon RMM list", userHtml),
        sesEmail(aws, endpoint, env.FROM_EMAIL, env.TEAM_NOTIFY_EMAIL, `Beacon RMM hosted signup — ${email}`, teamHtml),
      ]);
    } catch (err: unknown) {
      console.error('SES send error for', email, err instanceof Error ? err.message : err);
      // Email failure is non-fatal — subscriber is already saved in D1
    }
  }

  return json({ success: true }, 200);
};

async function sesEmail(
  aws: AwsClient,
  endpoint: string,
  from: string,
  to: string,
  subject: string,
  html: string
) {
  const res = await aws.fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      FromEmailAddress: from,
      Destination: { ToAddresses: [to] },
      Content: {
        Simple: {
          Subject: { Data: subject },
          Body: { Html: { Data: html } },
        },
      },
    }),
  });
  if (!res.ok) throw new Error(`SES error ${res.status}: ${await res.text()}`);
}

function json(data: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
