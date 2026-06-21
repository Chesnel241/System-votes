'use client';
import { useEffect, useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import type { ChartOptions } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

// Palette de couleurs vives et distinctes pour différencier chaque option.
const PALETTE = ['#7c3aed', '#06b6d4', '#f59e0b', '#ef4444', '#22c55e', '#ec4899', '#3b82f6', '#14b8a6', '#f97316', '#a855f7'];
const colorAt = (i: number) => PALETTE[i % PALETTE.length];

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
  const chartData = useMemo(() => {
    const colors = vote?.options.map((_, i) => colorAt(i)) || [];
    return {
      labels: vote?.options.map(o => o.label) || [],
      datasets: [{
        label: 'Votes',
        data: vote?.options.map(o => o.count) || [],
        backgroundColor: colors.map(c => c + 'cc'),
        hoverBackgroundColor: colors,
        borderColor: colors,
        borderWidth: 2,
        borderRadius: 12,
        borderSkipped: false as const,
        maxBarThickness: 130
      }]
    };
  }, [vote]);
  const chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    animation: { duration: 900, easing: 'easeOutQuart' },
    animations: { y: { from: 0 } },
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#aeb8dc', font: { size: 14, weight: 600 } } },
      y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.08)' }, ticks: { precision: 0, color: '#aeb8dc' } }
    }
  };
  if (error) return <main className="wrap"><div className="card bigCenter">{error}</div></main>;
  if (!vote) return <main className="wrap"><div className="card bigCenter">Chargement...</div></main>;
  return <main className="wrap"><section className="card"><div className="screenTitle"><div><div className="pill">📊 Résultats live</div><h1>{vote.title}</h1></div><div className="stat"><strong>{total}</strong><br/><span className="muted">votes exprimés</span></div></div><Bar data={chartData} options={chartOptions} /></section><section className="statGrid" style={{marginTop: 18}}>{vote.options.map((o, i) => { const pct = total ? Math.round((o.count / total) * 100) : 0; const color = colorAt(i); return <div className="stat" key={o.id}><strong><span className="dot" style={{background: color}} />{o.label}</strong><div>{o.count} vote(s) — {pct}%</div><div className="bar"><div className="fill" style={{width: `${pct}%`, background: color}} /></div></div>; })}</section></main>;
}
