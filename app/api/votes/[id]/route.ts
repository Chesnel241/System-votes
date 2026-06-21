import { NextResponse } from 'next/server';
import { deleteVote, getVote } from '@/lib/store';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vote = await getVote(id);
  if (!vote) return NextResponse.json({ error: 'Vote introuvable.' }, { status: 404 });
  return NextResponse.json(vote);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await deleteVote(id);
  return NextResponse.json({ ok: true });
}
