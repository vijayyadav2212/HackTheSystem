'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { missions, rank } from '@/games/engine';
import { useGame, completed, streak, today } from '@/store/game';
export function useMounted() { const [m, set] = useState(false); useEffect(() => set(true), []); return m; }
export const dailyId = () => Math.floor(Date.parse(today()) / 864e5) % 5 + 1;
export function MissionList() {
  const done = completed(useGame(s => s.history)); const ready = useMounted();
  return <div className="grid gap-4 sm:grid-cols-2">{missions.map(m => {
    const locked = m.id > 1 && !(ready && done.has(m.id - 1)); const ok = ready && done.has(m.id);
    const body = <div className={`card group h-full transition duration-200 ${locked ? 'opacity-50' : ok ? 'border-sage/60 hover:border-sage' : 'hover:-translate-y-1 hover:border-acc/70 hover:shadow-acc/5'}`}>
      <div className="flex items-start justify-between gap-4">
        <div><p className="hud-label">Operation {String(m.id).padStart(2, '0')}</p><h3 className="mt-2 text-lg font-bold">{m.title}</h3></div>
        <span className={`rounded-md border px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${locked ? 'border-line text-mute' : ok ? 'border-sage/50 text-sage' : 'border-acc/40 text-acc'}`}>{locked ? 'Locked' : ok ? 'Cleared' : 'Available'}</span>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 font-mono text-[11px] uppercase tracking-wider text-mute">
        <span>{m.level} // {m.minutes} min</span><span className="text-acc">{m.xp} XP</span>
      </div></div>;
    return locked ? <div key={m.id}>{body}</div> : <Link key={m.id} href={`/terminal/${m.id}`}>{body}</Link>;
  })}</div>;
}
export function Stats({ full }: { full?: boolean }) {
  const { name, xp, history, setName, reset } = useGame(); const ready = useMounted();
  if (!ready) return <p className="font-mono text-sm text-mute">[ LOADING LOCAL SAVE DATA… ]</p>;
  const done = completed(history);
  const badges = [['First breach', done.size > 0], ['No hints needed', history.some(r => r.won && !r.hints)], ['Flawless', history.some(r => r.won && r.accuracy === 100)], ['Root access', done.has(5)]] as const;
  const next = missions.find(m => !done.has(m.id))?.id ?? 1;
  return <div className="space-y-8">
    <div><p className="hud-label">{full ? 'Operator dossier' : 'Command center'} // Player profile</p><h1 className="mt-2 text-3xl font-extrabold">{full ? 'Your record' : 'Welcome back, operator'}</h1></div>
    <div className="card flex flex-wrap items-center gap-5">
      <div className="grid h-16 w-16 place-items-center rounded-xl border border-acc/50 bg-acc/10 font-mono text-2xl font-bold text-acc">{name[0]?.toUpperCase() ?? '?'}</div>
      <div className="min-w-48 flex-1"><label className="hud-label" htmlFor="operator-name">Operator handle</label>
        <input id="operator-name" maxLength={20} value={name} onChange={e => setName(e.target.value)} className="mt-1 block w-full bg-transparent text-2xl font-bold focus:outline-none" />
        <p className="mt-1 font-mono text-xs uppercase tracking-wider text-mute">{rank(xp)} // Level {Math.floor(xp / 250) + 1}</p></div>
      <div className="text-right"><p className="font-mono text-3xl font-bold text-acc">{xp}</p><p className="hud-label">Total XP</p></div>
    </div>
    <div className="card space-y-4">
      <div className="flex flex-wrap justify-between gap-2"><h2 className="font-bold">Campaign progress</h2><span className="font-mono text-xs text-mute">{done.size}/5 OPERATIONS // {streak(history)} DAY STREAK</span></div>
      <progress aria-label="Mission progress" value={done.size} max={5} className="h-2 w-full accent-acc" />
      <div className="flex flex-wrap gap-2">{badges.map(([b, on]) => <span key={b} className={`rounded-md border px-3 py-2 font-mono text-[10px] uppercase tracking-wider ${on ? 'border-acc/50 bg-acc/5 text-acc' : 'border-line text-mute'}`}>{on ? '✦ ' : '◇ '}{b}{on ? '' : ' // locked'}</span>)}</div>
    </div>
    {!full ? <div className="card flex flex-wrap items-center justify-between gap-4 border-acc/30">
      <div><p className="hud-label">Next objective</p><p className="mt-1 text-lg font-bold">{missions.find(m => m.id === next)?.title ?? 'All operations cleared'}</p></div>
      <Link className="btn" href={`/terminal/${next}`}>Continue run <span aria-hidden>→</span></Link>
      <p className="w-full border-t border-line pt-3 text-sm text-mute">Daily challenge: operation {dailyId()}, +50 XP. {done.has(dailyId() - 1) || dailyId() === 1 ? <Link className="text-acc underline" href={`/terminal/${dailyId()}`}>Accept challenge</Link> : 'Clear the previous operation to unlock it.'}</p>
    </div>
    : <div className="grid gap-6 md:grid-cols-2">
      <section className="card"><h2 className="hud-label">Best times</h2><ul className="mt-4 space-y-2 font-mono text-sm text-mute">{[...done].sort().map(id => <li key={id}>OP-{String(id).padStart(2, '0')} <span className="float-right text-acc">{Math.min(...history.filter(r => r.won && r.id === id).map(r => r.seconds))}s</span></li>)}{!done.size && <li>Clear an operation to set a time.</li>}</ul></section>
      <section className="card"><h2 className="hud-label">Recent activity</h2><ul className="mt-4 space-y-2 text-sm text-mute">{history.slice(0, 8).map((r, i) => <li key={i} className="flex justify-between gap-2"><span>{r.date} // OP-{String(r.id).padStart(2, '0')}</span><span className={r.won ? 'text-acc' : 'text-err'}>{r.won ? `+${r.xp} XP` : 'FAILED'}</span></li>)}{!history.length && <li>No runs logged yet.</li>}</ul></section>
      <button className="font-mono text-xs uppercase tracking-wider text-err underline md:col-span-2 md:justify-self-start" onClick={() => confirm('Erase all progress?') && reset()}>Reset operator data</button>
    </div>}
  </div>;
}
