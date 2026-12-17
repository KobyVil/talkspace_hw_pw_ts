/**
 * Minimal mail.tm client (https://docs.mail.tm) used to receive Talkspace emails.
 * One disposable inbox per test keeps tests independent and parallel-safe.
 */

import { MAIL_TM_URL } from "../consts";

const API = process.env.MAILTM_API ?? MAIL_TM_URL;

export interface MailMessage {
  id: string;
  from: { address: string; name: string };
  subject: string;
  text?: string;
  html?: string[];
}

export interface Inbox {
  address: string;
  token: string;
}

async function api<T>(path: string, init: RequestInit = {}, retries = 5): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    let res: Response;
    try {
      res = await fetch(`${API}${path}`, {
        ...init,
        headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
      });
    } catch (err) {
      // Network blips (e.g. connect timeout) against a free public service: retry.
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }
      throw err;
    }
    // mail.tm rate-limits (HTTP 429); back off and retry.
    if (res.status === 429 && attempt < retries) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`mail.tm ${init.method ?? 'GET'} ${path} -> ${res.status} ${await res.text()}`);
    return (await res.json()) as T;
  }
}

export async function createInbox(localPart: string): Promise<Inbox> {
  const domains = await api<{ 'hydra:member': { domain: string; isActive: boolean }[] }>('/domains');
  const domain = domains['hydra:member'].find((d) => d.isActive)?.domain;
  if (!domain) throw new Error('mail.tm has no active domain');

  const address = `${localPart}@${domain}`;
  const password = `Pw-${Math.random().toString(36).slice(2)}-${Date.now()}`;
  await api('/accounts', { method: 'POST', body: JSON.stringify({ address, password }) });
  const { token } = await api<{ token: string }>('/token', {
    method: 'POST',
    body: JSON.stringify({ address, password }),
  });
  return { address, token };
}

async function listMessages(inbox: Inbox): Promise<MailMessage[]> {
  const res = await api<{ 'hydra:member': MailMessage[] }>('/messages', {
    headers: { Authorization: `Bearer ${inbox.token}` },
  });
  return res['hydra:member'];
}

/**
 * Polls until a message whose subject matches arrives. The inbox also receives unrelated mail
 * (e.g. "Lead Test - Immediate"), so we always filter by subject, never "take the latest".
 */
export async function waitForMessage(
  inbox: Inbox,
  subject: string | RegExp,
  { timeoutMs = 60_000, intervalMs = 2_000, after = new Set<string>() } = {},
): Promise<MailMessage> {
  const matches = (s: string) => (typeof subject === 'string' ? s === subject : subject.test(s));
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const found = (await listMessages(inbox)).find((m) => matches(m.subject) && !after.has(m.id));
    if (found) {
      return api<MailMessage>(`/messages/${found.id}`, {
        headers: { Authorization: `Bearer ${inbox.token}` },
      });
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`No email with subject ${subject} arrived for ${inbox.address} within ${timeoutMs}ms`);
}

/** Extracts the 6-digit one-time code from a Talkspace verification email. */
export function extractOtp(message: MailMessage): string {
  const match = (message.text ?? '').match(/\b(\d{6})\b/);
  if (!match) throw new Error(`No 6-digit code found in email "${message.subject}"`);
  return match[1];
}
