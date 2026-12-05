/**
 * Vercel Serverless Function: POST /api/review
 * Delivers reader reviews privately without exposing AUTHOR_REVIEW_EMAIL to the browser.
 *
 * Recommended Vercel Environment Variables:
 *   - AUTHOR_REVIEW_EMAIL = your private inbox (required)
 *   - GMAIL_APP_PASSWORD  = 16-char Google App Password (easiest direct Gmail delivery)
 *     OR RESEND_API_KEY   = Resend API key (free tier, 3,000 emails/month)
 *     OR SMTP_USER + SMTP_PASS (+ optional SMTP_HOST, SMTP_PORT)
 */

import nodemailer from 'nodemailer';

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
      error: 'Review inbox is not configured yet in server environment variables.',
    });
  }

  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  const subject = `New Book Review (${rating}/5) — What We Buried Alive`;
  const textBody = [
    'Book: What We Buried Alive by Fabian Zaan',
    `Reviewer: ${name}`,
    `Edition: ${edition}`,
    `Rating: ${stars} (${rating}/5)`,
    '',
    'Review:',
    message,
    '',
  ].join('\n');

  // 1. Direct Gmail / Custom SMTP via nodemailer (most reliable on Vercel)
  const smtpUser = (process.env.SMTP_USER || (process.env.GMAIL_APP_PASSWORD ? authorEmail : '')).trim();
  const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

  if (smtpUser && smtpPass) {
    try {
      const port = Number.parseInt(process.env.SMTP_PORT || '465', 10);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port,
        secure: port === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: `"What We Buried Alive" <${smtpUser}>`,
        to: authorEmail,
        subject,
        text: textBody,
      });

      return res.status(200).json({
        ok: true,
        message: 'Thank you! Your review has been sent directly to the author.',
      });
    } catch (err) {
      console.error('SMTP delivery failed:', err?.message || err);
    }
  }

  // 2. Resend HTTPS API (if RESEND_API_KEY is configured)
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
          text: textBody,
        }),
      });
      if (resendResp.ok) {
        return res.status(200).json({
          ok: true,
          message: 'Thank you! Your review has been sent directly to the author.',
        });
      }
      console.error('Resend error:', resendResp.status, await resendResp.text().catch(() => ''));
    } catch (err) {
      console.error('Resend request failed:', err?.message || err);
    }
  }

  // 3. Web3Forms relay (if WEB3FORMS_ACCESS_KEY is configured)
  const web3Key = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  if (web3Key) {
    try {
      const w3Resp = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3Key,
          subject,
          from_name: name,
          edition,
          rating: `${stars} (${rating}/5)`,
          message,
        }),
      });
      const w3Data = await w3Resp.json().catch(() => ({}));
      if (w3Resp.ok && w3Data.success) {
        return res.status(200).json({
          ok: true,
          message: 'Thank you! Your review has been sent directly to the author.',
        });
      }
      console.error('Web3Forms error:', w3Resp.status, w3Data);
    } catch (err) {
      console.error('Web3Forms failed:', err?.message || err);
    }
  }

  // 4. Fallback: FormSubmit relay (note: shared Vercel IPs may be rate-limited or require 1-time activation)
  try {
    const hostHeader = req.headers['x-forwarded-host'] || req.headers.host || 'what-we-buried-alive.vercel.app';
    const origin = req.headers.origin || `https://${hostHeader}`;

    const formResp = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(authorEmail)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; WhatWeBuriedAlive/1.0)',
        Origin: origin,
        Referer: `${origin}/`,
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

    const rawText = await formResp.text();
    let data = {};
    try {
      data = JSON.parse(rawText);
    } catch {
      // Non-JSON (e.g., Cloudflare HTML challenge)
    }

    if (formResp.ok && (data.success === true || String(data.success).toLowerCase() === 'true')) {
      return res.status(200).json({
        ok: true,
        message: 'Thank you! Your review has been sent directly to the author.',
      });
    }

    console.error('FormSubmit upstream error:', formResp.status, rawText.slice(0, 300));
    return res.status(502).json({
      ok: false,
      error: 'Review mail relay is temporarily unavailable. Please configure GMAIL_APP_PASSWORD or RESEND_API_KEY in Vercel.',
    });
  } catch (err) {
    console.error('FormSubmit request failed:', err?.message || err);
    return res.status(502).json({
      ok: false,
      error: 'Unable to deliver review right now. Please try again shortly.',
    });
  }
}
