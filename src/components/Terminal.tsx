'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Mission, run, isCorrect, score } from '@/games/engine';
import { useGame, completed, today, Run } from '@/store/game';
import { type CompanionMood, useCompanion } from '@/store/companion';
import { dailyId } from './Views';
export default function Terminal({ mission, retry }: { mission: Mission; retry: () => void }) {
  const record = useGame(s => s.record);
  const setCompanion = useCompanion(s => s.setStatus);
  const [stages] = useState(() => mission.variants[completedRuns() % mission.variants.length]);
  function completedRuns() { return useGame.getState().history.filter(r => r.id === mission.id).length; }
  const [step, setStep] = useState(0);
  const [lines, setLines] = useState<string[]>(['Connected to sandbox. Type help.']);
  const [value, setValue] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [hinted, setHinted] = useState<number[]>([]);
  const [clearedStage, setClearedStage] = useState<number | null>(null);
  const [left, setLeft] = useState(mission.minutes * 60);
  const [result, setResult] = useState<(Run & { gain: number }) | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const stage = stages[step];
  function finish(won: boolean, misses: number) {
    const r: Run = { id: mission.id, won, seconds: mission.minutes * 60 - left, accuracy: Math.round(100 * (won ? stages.length : step) / ((won ? stages.length : step) + misses || 1)), hints: hinted.length, xp: won ? score(mission.xp, hinted.length, misses) : 0, date: today() };
    setResult({ ...r, gain: record(r, dailyId() === mission.id) });
    setCompanion(won
      ? { mood: 'success', message: 'Payload secured! Mission cleared.' }
      : { mood: 'rejected', message: 'Signal lost. Reboot and try again.' });
  }
  useEffect(() => { if (result || clearedStage !== null) return; const t = setInterval(() => setLeft(l => Math.max(0, l - 1)), 1000); return () => clearInterval(t); }, [result, clearedStage]);
  useEffect(() => { if (!left && !result && clearedStage === null) finish(false, wrong); });
  useEffect(() => { box.current?.scrollTo(0, box.current.scrollHeight); }, [lines]);
  function send(e: React.FormEvent) {
    e.preventDefault(); const input = value.trim(); if (!input) return;
    setValue(''); setPast([...past, input]); setCursor(past.length + 1);
    const [cmd, ...rest] = input.split(/\s+/); const c = cmd.toLowerCase();
    if (c === 'clear') {
      setCompanion({ mood: 'working', message: `Terminal reset. Stage ${step + 1} still active.` });
      return setLines([]);
    }
    let out: string;
    let reaction: { mood: CompanionMood; message: string } = { mood: 'working', message: 'Command received. Analyzing…' };
    if (c === 'hint') {
      out = stage.hint;
      if (!hinted.includes(step)) setHinted([...hinted, step]);
      reaction = { mood: 'warning', message: 'Clue fragment revealed. Use it wisely.' };
    }
    else if (c === 'submit') {
      if (!rest.length) {
        out = 'Usage: submit <answer>';
        reaction = { mood: 'ready', message: 'Send your answer after the submit command.' };
      }
      else if (isCorrect(stage, rest.join(' '))) {
        out = `ACCESS GRANTED // ${stage.explain}`;
        if (step + 1 === stages.length) {
          reaction = { mood: 'success', message: 'Payload secured! Mission cleared.' };
          finish(true, wrong);
        } else {
          reaction = { mood: 'success', message: `Stage ${step + 1} cleared! Intel fragment acquired.` };
          setClearedStage(step + 1);
        }
      } else {
        out = 'Access denied.';
        reaction = { mood: 'rejected', message: 'Access denied. Recheck the evidence.' };
        setWrong(wrong + 1);
        if (wrong + 1 >= 5) finish(false, wrong + 1);
      }
    } else {
      out = run(stage, input);
      if (c === 'scan') reaction = { mood: 'working', message: 'Scanning the sandbox for clues…' };
      else if (c === 'inspect') reaction = { mood: 'working', message: 'Inspecting the selected file…' };
      else if (c === 'analyze') reaction = { mood: 'working', message: 'Tracing the suspicious activity…' };
      else if (c === 'decode') reaction = { mood: 'working', message: 'Decoding the incoming signal…' };
      else if (c === 'help') reaction = { mood: 'ready', message: 'Command list loaded. What next?' };
      else reaction = { mood: 'warning', message: 'Unknown command. Type help for options.' };
    }
    setCompanion(reaction);
    setLines([...lines, '> ' + input, out]);
  }
  function keys(e: React.KeyboardEvent) {
    if (e.ctrlKey && e.key === 'l') { e.preventDefault(); setLines([]); }
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const i = Math.max(0, Math.min(past.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
    setCursor(i); setValue(past[i] ?? '');
  }
  if (result) return <section className="card stage-clear mx-auto max-w-2xl space-y-6 border-acc/40 text-center">
    <p className="hud-label">{result.won ? 'Payload extracted // Operation complete' : 'Connection lost // Simulation ended'}</p>
    <div className={`mx-auto grid h-20 w-20 place-items-center rounded-2xl border text-3xl ${result.won ? 'border-acc/50 bg-acc/10 text-acc' : 'border-err/50 bg-err/10 text-err'}`}>{result.won ? '✦' : '×'}</div>
    <div><h1 className={`text-3xl font-extrabold sm:text-4xl ${result.won ? 'text-acc' : 'text-err'}`}>{result.won ? 'MISSION CLEARED' : 'MISSION FAILED'}</h1>
      <p className="mt-2 text-mute">{result.won ? 'Intel secured. Your operator record has been updated.' : 'The sandbox closed the connection. Regroup and try again.'}</p></div>
    <div className="grid grid-cols-2 gap-3 text-left sm:grid-cols-4">
      {[['XP EARNED', `+${result.gain}`], ['RATING', !result.won ? 'F' : result.xp === mission.xp ? 'S' : result.xp >= mission.xp * .75 ? 'A' : 'B'], ['ACCURACY', `${result.accuracy}%`], ['TIME', `${result.seconds}s`]].map(([label, value]) => <div key={label} className="rounded-lg border border-line bg-black/20 p-3"><p className="hud-label">{label}</p><p className="mt-2 font-mono text-lg font-bold text-ink">{value}</p></div>)}
    </div>
    <p className="font-mono text-xs uppercase tracking-wider text-mute">{result.hints} hints used // Data shard added to your operator log</p>
    <div className="flex flex-wrap justify-center gap-3">
      <button className="btn-secondary" onClick={retry}>Re-run operation</button>
      {mission.id < 5 && completed(useGame.getState().history).has(mission.id) ? <Link className="btn" href={`/terminal/${mission.id + 1}`}>Next operation <span aria-hidden>→</span></Link> : <Link className="btn" href="/profile">View operator record</Link>}
    </div>
  </section>;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="hud-label">Live operation // {String(mission.id).padStart(2, '0')}</p><h1 className="mt-2 text-3xl font-extrabold">{mission.title}</h1></div>
      <div className="text-right font-mono text-xs uppercase tracking-wider text-mute"><span className="text-acc">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span><br />Time remaining</div>
    </div>
    <div className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-wider text-mute">Stage <span className="text-acc">{step + 1} / {stages.length}</span> <span className="mx-2 text-line">|</span> Attempts <span className="text-ink">{5 - wrong}</span></p>
        <div className="flex gap-1.5" aria-label={`Stage ${step + 1} of ${stages.length}`}>
          {stages.map((_, i) => <span key={i} className={`h-1.5 w-10 rounded-full ${i < step ? 'bg-sage' : i === step ? 'bg-acc shadow-[0_0_10px_rgba(155,229,100,0.6)]' : 'bg-line'}`} />)}
        </div>
      </div>
      <p className="text-sm leading-relaxed text-mute">{stage.brief} <span className="text-acc">Submit your answer in the terminal.</span></p>
    </div>
    <div className="overflow-hidden rounded-xl border border-acc/20 bg-[#080b0d] shadow-2xl shadow-black/30">
      <div className="flex items-center justify-between border-b border-line bg-panel/80 px-4 py-3">
        <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-err/80" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-acc/80" /></div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-mute">isolated shell // safe environment</span>
      </div>
      <div className="p-4 font-mono text-xs sm:p-5 sm:text-sm">
        <div ref={box} role="log" aria-live="polite" className="h-72 overflow-auto whitespace-pre-wrap break-words leading-6 sm:h-80">{lines.map((l, i) => <p key={i} className={`in ${l.startsWith('>') ? 'text-acc' : l.startsWith('ACCESS GRANTED') ? 'text-sage' : ''}`}>{l}</p>)}</div>
        <form onSubmit={send} className="mt-3 flex gap-2 border-t border-line pt-3"><span className="text-acc">$</span>
          <input autoFocus aria-label="Command" disabled={clearedStage !== null} value={value} onChange={e => setValue(e.target.value)} onKeyDown={keys} autoCapitalize="off" spellCheck={false} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-mute/50 disabled:opacity-40" placeholder={clearedStage !== null ? 'Awaiting stage transition…' : 'Enter a command (try help)'} /></form>
      </div>
    </div>
    {clearedStage !== null && <section className="stage-clear card flex flex-wrap items-center justify-between gap-5 border-acc/50 bg-acc/5" role="status">
      <div className="flex items-center gap-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-acc/50 bg-acc/10 font-mono text-2xl text-acc">✦</div>
        <div><p className="hud-label">Intel fragment acquired</p><h2 className="mt-1 text-lg font-bold">Stage {clearedStage} cleared</h2><p className="mt-1 text-sm text-mute">Clue decoded // progress saved for this run.</p></div>
      </div>
      <button className="btn" onClick={() => { setStep(clearedStage); setClearedStage(null); setCompanion({ mood: 'working', message: `Stage ${clearedStage + 1} of ${stages.length}. Let's crack it.` }); }}>Continue to stage {clearedStage + 1} <span aria-hidden>→</span></button>
    </section>}
  </div>;
}
