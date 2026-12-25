import Link from 'next/link';
import { MissionList } from '@/components/Views';
export default function Home() {
  return <div className="space-y-16">
    <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
      <div>
        <p className="hud-label mb-5">[ Training simulation // 01 ]</p>
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">BREAK IN.<br /><span className="text-acc">THINK DIFFERENT.</span></h1>
        <p className="my-6 max-w-xl text-lg leading-relaxed text-mute">Crack passwords, decode signals, and outsmart the firewall in a fictional hacking puzzle campaign.</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link className="btn" href="/dashboard">Initialize run <span aria-hidden>→</span></Link>
          <span className="font-mono text-xs text-mute">5 OPERATIONS · ZERO REAL TARGETS</span>
        </div>
      </div>
      <div className="card relative overflow-hidden border-acc/30 bg-black/70 p-0">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="hud-label">Live terminal</span>
          <span className="font-mono text-[10px] text-sage">SESSION: SANDBOX-01</span>
        </div>
        <pre aria-hidden className="min-h-64 overflow-auto p-5 font-mono text-xs leading-7 text-mute sm:text-sm">{['operator@sim:~$ scan', '  note.txt     signal.b64', 'operator@sim:~$ inspect note.txt', '  clue located // analyzing...', 'operator@sim:~$ submit ********', '', '  ACCESS GRANTED', '  +100 XP  //  INTEL SECURED'].map((line, i) => <div key={i} className={`in ${line.includes('GRANTED') || line.includes('XP') ? 'text-acc' : ''}`} style={{ animationDelay: `${i * .16}s`, animationFillMode: 'both' }}>{line}</div>)}</pre>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-acc/5 to-transparent" />
      </div>
    </section>
    <section className="grid gap-4 sm:grid-cols-3">
      {[['01', 'Investigate', 'Search the files and piece together the clues.'], ['02', 'Execute', 'Use terminal commands to decode each operation.'], ['03', 'Extract', 'Submit the answer, clear stages, and earn XP.']].map(([n, title, copy]) =>
        <article className="card" key={n}><p className="hud-label">Protocol {n}</p><h2 className="mt-4 text-xl font-bold">{title}</h2><p className="mt-2 text-sm leading-relaxed text-mute">{copy}</p></article>)}
    </section>
    <section className="space-y-5"><div><p className="hud-label">Select your operation</p><h2 className="mt-2 text-3xl font-bold">Mission queue</h2></div><MissionList /></section>
    <footer className="flex flex-wrap justify-between gap-3 border-t border-line pt-5 text-xs text-mute"><span>Fictional sandbox simulation. No real systems are touched.</span><span className="font-mono text-acc">HACK_THE_SYSTEM // TRAINING BUILD</span></footer>
  </div>;
}
