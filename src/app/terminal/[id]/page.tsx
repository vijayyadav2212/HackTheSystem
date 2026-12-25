'use client';
import Link from 'next/link';
import { useState } from 'react';
import Terminal from '@/components/Terminal';
import { useMounted } from '@/components/Views';
import { missions } from '@/games/engine';
import { useGame, completed } from '@/store/game';
export default function Page({ params }: { params: { id: string } }) {
  const [attempt, setAttempt] = useState(0); const ready = useMounted();
  const done = completed(useGame(s => s.history));
  const m = missions.find(x => x.id === Number(params.id));
  if (!ready) return <p>Connecting…</p>;
  if (!m || (m.id > 1 && !done.has(m.id - 1))) return <p>This mission is locked or does not exist. <Link href="/missions" className="text-acc underline">Choose a mission</Link></p>;
  return <Terminal key={`${m.id}-${attempt}`} mission={m} retry={() => setAttempt(attempt + 1)} />;
}
