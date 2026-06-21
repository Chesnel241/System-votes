'use client';
import { useEffect, useState } from 'react';

type Vote = { id: string; title: string; options: { id: string; label: string; count: number }[] };
export default function VotePage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState('');
  const [vote, setVote] = useState<Vote | null>(null);
  const [selected, setSelected] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { params.then(p => setId(p.id)); }, [params]);
  useEffect(() => {
    if (!id) return;
    setDone(localStorage.getItem(`live-vote-done:${id}`) === 'yes');
    fetch(`/api/votes/${id}`).then(r => r.json()).then(d => d.error ? setError(d.error) : setVote(d));
  }, [id]);

  async function submit() {
    if (!selected || !id) return;
    const res = await fetch(`/api/votes/${id}/vote`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ optionId: selected }) });
    const data = await res.json();
    if (!res.ok) return alert(data.error || 'Erreur');
    localStorage.setItem(`live-vote-done:${id}`, 'yes');
    setDone(true);
  }

  if (error) return <main className="wrap"><div className="card bigCenter">{error}</div></main>;
  if (!vote) return <main className="wrap"><div className="card bigCenter">Chargement...</div></main>;
  if (done) return <main className="wrap"><div className="card bigCenter"><h1>Merci ✅</h1><p className="muted">Votre vote a bien été enregistré.</p></div></main>;
  return <main className="wrap voteGrid"><div className="card"><div className="pill">🗳️ Vote en direct</div><h1>{vote.title}</h1><p className="muted">Choisissez une seule option.</p>{vote.options.map(o => <button key={o.id} onClick={() => setSelected(o.id)} className={`voteOption ${selected === o.id ? 'selected' : ''}`}><span>{o.label}</span><span>{selected === o.id ? '✅' : '○'}</span></button>)}<button className="btn ok" style={{width:'100%', marginTop: 12}} onClick={submit} disabled={!selected}>Valider mon vote</button></div></main>;
}
