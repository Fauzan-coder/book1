/**
 * Vercel Serverless Function: POST /api/review
 * Delivers reader reviews privately without exposing AUTHOR_REVIEW_EMAIL to the browser.
 * Set AUTHOR_REVIEW_EMAIL in Vercel Project Settings -> Environment Variables.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
    }
  }

  const name = String(body?.name ?? '').trim().slice(0, 120);
  const edition = String(body?.edition ?? 'Amazon Book Edition').trim().slice(0, 120);
  const message = String(body?.message ?? '').trim().slice(0, 4000);
  const parsedRating = Number.parseInt(body?.rating ?? 5, 10);
  const rating = Number.isFinite(parsedRating) ? Math.min(5, Math.max(1, parsedRating)) : 5;

  if (!name || !message) {
    return res.status(400).json({ ok: false, error: 'Name and review message are required.' });
  }

  const authorEmail = (process.env.AUTHOR_REVIEW_EMAIL || '').trim();
  if (!authorEmail) {
    return res.status(500).json({
      ok: false,
      error: 'Author review inbox is not configured yet in server environment variables.',
    });
  }

  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  const subject = `New Book Review (${rating}/5) — What We Buried Alive`;

  // Optional Resend API support if RESEND_API_KEY is configured in Vercel env vars
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const resendResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || 'Book Reviews <onboarding@resend.dev>',
          to: [authorEmail],
          subject,
          text: `Book: What We Buried Alive by Fabian Zaan\nReviewer: ${name}\nEdition: ${edition}\nRating: ${stars} (${rating}/5)\n\nReview:\n${message}\n`,
        }),
      });
      if (resendResp.ok) {
        return res.status(200).json({
          ok: true,
          message: 'Thank you! Your review has been sent directly to the author.',
        });
      }
    } catch {
      // Fall through to FormSubmit relay
    }
  }

  // Default zero-SMTP relay via FormSubmit (kept strictly server-side)
  try {
    const origin =
      req.headers.origin ||
      (req.headers.host ? `https://${req.headers.host}` : 'https://whatweburiedalive.com');

    const formResp = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(authorEmail)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Referer: origin,
      },
      body: JSON.stringify({
        _subject: subject,
        Reviewer: name,
        Edition: edition,
        Rating: `${stars} (${rating}/5)`,
        Review: message,
        _template: 'table',
      }),
    });

    const data = await formResp.json().catch(() => ({}));
    if (formResp.ok && String(data.success).toLowerCase() === 'true') {
      return res.status(200).json({
        ok: true,
        message: 'Thank you! Your review has been sent directly to the author.',
      });
    }

    return res.status(502).json({
      ok: false,
      error: 'Unable to deliver review right now. Please try again shortly.',
    });
  } catch {
    return res.status(502).json({
      ok: false,
      error: 'Unable to deliver review right now. Please try again shortly.',
    });
  }
}
