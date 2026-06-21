'use client';
import { useMemo, useState } from 'react';
import QRCode from 'qrcode';

type Vote = { id: string; title: string; options: { id: string; label: string; count: number }[] };

export default function Home() {
  const [title, setTitle] = useState('Meilleur participant de la soirée');
  const [options, setOptions] = useState(['Candidat 1', 'Candidat 2', 'Candidat 3']);
  const [vote, setVote] = useState<Vote | null>(null);
  const [qr, setQr] = useState('');
  const [loading, setLoading] = useState(false);
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const voteUrl = useMemo(() => vote ? `${baseUrl}/vote/${vote.id}` : '', [vote, baseUrl]);
  const resultsUrl = useMemo(() => vote ? `${baseUrl}/results/${vote.id}` : '', [vote, baseUrl]);

  async function createVote() {
    setLoading(true);
    try {
      const res = await fetch('/api/votes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, options }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur');
      setVote(data);
      const url = `${window.location.origin}/vote/${data.id}`;
      setQr(await QRCode.toDataURL(url, { width: 420, margin: 1 }));
    } catch (e) { alert(e instanceof Error ? e.message : 'Erreur'); }
    setLoading(false);
  }

  async function resetVote() {
    if (!vote) return;
    await fetch(`/api/votes/${vote.id}/reset`, { method: 'POST' });
    alert('Votes remis à zéro.');
  }

  async function deleteVote() {
    if (!vote) return;
    await fetch(`/api/votes/${vote.id}`, { method: 'DELETE' });
    setVote(null); setQr('');
  }

  return <main className="wrap">
    <div className="hero">
      <section>
        <div className="pill">🗳️ Live Vote — Full Vercel</div>
        <h1>Vote en direct simple pour événement.</h1>
        <p className="muted">Crée le vote, affiche le QR code, laisse les gens voter sur téléphone, puis projette les résultats live.</p>
      </section>
      <section className="card">
        <h2>Créer le vote</h2>
        <label>Titre</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
        <label>Options / candidats</label>
        {options.map((opt, i) => <div className="option" key={i}>
          <input value={opt} onChange={(e) => setOptions(options.map((x, idx) => idx === i ? e.target.value : x))} />
          <button className="btn danger" onClick={() => setOptions(options.filter((_, idx) => idx !== i))}>×</button>
        </div>)}
        <div className="row" style={{marginTop: 12}}>
          <button className="btn secondary" onClick={() => setOptions([...options, `Candidat ${options.length + 1}`])}>+ Ajouter</button>
          <button className="btn" onClick={createVote} disabled={loading}>{loading ? 'Création...' : 'Créer le vote'}</button>
        </div>
      </section>
    </div>

    {vote && <section className="card" style={{marginTop: 24}}>
      <div className="screenTitle"><div><h2>{vote.title}</h2><p className="muted">Vote créé. Projette cette zone ou ouvre les résultats dans un nouvel onglet.</p></div><div className="row"><button className="btn secondary" onClick={resetVote}>Reset</button><button className="btn danger" onClick={deleteVote}>Supprimer</button></div></div>
      <div className="hero">
        <div className="qrBox">{qr && <img src={qr} alt="QR Code du vote" />}<p className="muted">QR Code à scanner</p></div>
        <div className="links">
          <div><strong>Lien vote</strong><div className="linkLine">{voteUrl}</div></div>
          <div><strong>Écran résultats</strong><div className="linkLine">{resultsUrl}</div></div>
          <div className="row"><a className="btn" href={resultsUrl} target="_blank">Ouvrir résultats</a><a className="btn secondary" href={voteUrl} target="_blank">Tester le vote</a></div>
        </div>
      </div>
    </section>}
  </main>;
}
