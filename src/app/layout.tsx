import './globals.css';
import Link from 'next/link';
import Companion from '@/components/Companion';
import HackingBackdrop from '@/components/HackingBackdrop';
export const metadata = { title: 'Hack the System', description: 'A fictional hacking puzzle game' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <HackingBackdrop />
    <nav className="sticky top-0 z-20 border-b border-line/80 bg-bg/90 px-5 py-3 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
        <Link href="/" className="mr-auto flex items-center gap-3 font-mono font-bold text-acc">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-acc/50 bg-acc/10 text-sm">H</span>
          <span>HACK<span className="text-ink">_THE_SYSTEM</span></span>
        </Link>
        <span className="hidden items-center gap-2 pr-3 font-mono text-[10px] uppercase tracking-widest text-sage sm:flex">
          <span className="h-2 w-2 animate-pulse rounded-full bg-acc" /> Sandbox online
        </span>
        <Link href="/dashboard" className="nav-link">Dashboard</Link>
        <Link href="/missions" className="nav-link">Missions</Link>
        <Link href="/profile" className="nav-link">Profile</Link>
      </div>
    </nav>
    <main className="in mx-auto max-w-6xl px-5 py-10 sm:py-14">{children}</main>
    <Companion />
  </body></html>;
}
