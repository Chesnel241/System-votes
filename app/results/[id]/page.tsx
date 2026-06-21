'use client';
import { useEffect, useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type Vote = { id: string; title: string; options: { id: string; label: string; count: number }[] };
export default function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState('');
  const [vote, setVote] = useState<Vote | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { params.then(p => setId(p.id)); }, [params]);
  useEffect(() => {
    if (!id) return;
    const load = async () => {
      const res = await fetch(`/api/votes/${id}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Vote introuvable'); else setVote(data);
    };
    load();
    const t = setInterval(load, 1000);
    return () => clearInterval(t);
  }, [id]);
  const total = useMemo(() => vote?.options.reduce((s, o) => s + o.count, 0) || 0, [vote]);
  const chartData = useMemo(() => ({ labels: vote?.options.map(o => o.label) || [], datasets: [{ label: 'Votes', data: vote?.options.map(o => o.count) || [] }] }), [vote]);
  if (error) return <main className="wrap"><div className="card bigCenter">{error}</div></main>;
  if (!vote) return <main className="wrap"><div className="card bigCenter">Chargement...</div></main>;
  return <main className="wrap"><section className="card"><div className="screenTitle"><div><div className="pill">📊 Résultats live</div><h1>{vote.title}</h1></div><div className="stat"><strong>{total}</strong><br/><span className="muted">votes exprimés</span></div></div><Bar data={chartData} options={{ responsive: true, animation: { duration: 450 }, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }} /></section><section className="statGrid" style={{marginTop: 18}}>{vote.options.map(o => { const pct = total ? Math.round((o.count / total) * 100) : 0; return <div className="stat" key={o.id}><strong>{o.label}</strong><div>{o.count} vote(s) — {pct}%</div><div className="bar"><div className="fill" style={{width: `${pct}%`}} /></div></div>; })}</section></main>;
}
