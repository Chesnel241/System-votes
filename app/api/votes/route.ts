import { NextResponse } from 'next/server';
import { saveVote, uid, Vote } from '@/lib/store';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const title = String(body?.title || '').trim();
  const labels: string[] = Array.isArray(body?.options) ? body.options.map((x: unknown) => String(x).trim()).filter(Boolean) : [];
  if (!title || labels.length < 2) return NextResponse.json({ error: 'Titre et au moins 2 options requis.' }, { status: 400 });
  const vote: Vote = { id: uid('v_'), title, options: labels.map((label) => ({ id: uid('o_'), label, count: 0 })), createdAt: new Date().toISOString(), active: true };
  await saveVote(vote);
  return NextResponse.json(vote);
}
