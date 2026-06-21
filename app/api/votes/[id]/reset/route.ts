import { NextResponse } from 'next/server';
import { getVote, saveVote } from '@/lib/store';

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vote = await getVote(id);
  if (!vote) return NextResponse.json({ error: 'Vote introuvable.' }, { status: 404 });
  vote.options = vote.options.map((o) => ({ ...o, count: 0 }));
  await saveVote(vote);
  return NextResponse.json(vote);
}
