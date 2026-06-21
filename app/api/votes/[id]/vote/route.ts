import { NextResponse } from 'next/server';
import { getVote, saveVote } from '@/lib/store';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const optionId = String(body?.optionId || '');
  const vote = await getVote(id);
  if (!vote) return NextResponse.json({ error: 'Vote introuvable.' }, { status: 404 });
  if (!vote.active) return NextResponse.json({ error: 'Vote fermé.' }, { status: 403 });
  const option = vote.options.find((o) => o.id === optionId);
  if (!option) return NextResponse.json({ error: 'Option invalide.' }, { status: 400 });
  option.count += 1;
  await saveVote(vote);
  return NextResponse.json({ ok: true, vote });
}
