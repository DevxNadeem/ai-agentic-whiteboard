import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Circle, Diamond, Download, Pencil, PencilRuler, Sparkles, Square, Type } from 'lucide-react';
import { Caveat, Plus_Jakarta_Sans } from 'next/font/google';

const font = Plus_Jakarta_Sans({ subsets: ['latin'] });
const hand = Caveat({ subsets: ['latin'] });

const features = [
    { icon: PencilRuler, title: 'Sketch freely', text: 'Pens, shapes, arrows and text on an infinite canvas.' },
    { icon: Sparkles, title: 'Draw with AI', text: 'Describe a flowchart or mockup and get it on your board.' },
    { icon: Download, title: 'Save and export', text: 'Come back to your boards or download them as images.' },
];

const button = 'inline-flex items-center gap-2 rounded-xl bg-blue-600 font-semibold text-white transition hover:bg-blue-700';

export default function Home() {
    return (
        <div className={`${font.className} min-h-screen bg-white text-slate-900 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:22px_22px]`}>
            <header className='mx-auto flex max-w-6xl items-center justify-between px-6 py-5'>
                <Link href='/' className='flex items-center gap-2 text-lg font-extrabold'>
                    <Image src='/logo.svg' alt='SyncBoard logo' width={34} height={34} />
                    SyncBoard
                </Link>
                <nav className='flex items-center gap-4 text-sm'>
                    <Link href='/sign-in' className='font-semibold text-slate-600 hover:text-slate-900'>Sign in</Link>
                    <Link href='/sign-up' className={`${button} px-4 py-2`}>Get started</Link>
                </nav>
            </header>

            <main className='mx-auto max-w-6xl px-6'>
                <section className='pt-16 text-center'>
                    <h1 className='text-4xl font-extrabold tracking-tight sm:text-6xl'>
                        Think it. Sketch it.
                        <span className={`${hand.className} block text-6xl text-blue-600 sm:text-8xl`}>Let AI tidy it up.</span>
                    </h1>
                    <p className='mx-auto mt-5 max-w-xl text-lg text-slate-500'>A simple whiteboard for diagrams, mockups and notes.</p>
                    <Link href='/sign-up' className={`${button} mt-8 px-6 py-3`}>
                        Start drawing free <ArrowRight className='size-4' />
                    </Link>
                </section>

                {/* whiteboard illustration */}
                <section className='mt-14 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-blue-500/10'>
                    <div className='flex justify-center gap-4 border-b border-slate-100 py-3 text-slate-500'>
                        {[Pencil, Square, Circle, Diamond, Type].map((Icon, i) => <Icon key={i} className='size-5' />)}
                    </div>
                    <svg viewBox='0 0 800 360' className={`${hand.className} w-full`} role='img' aria-label='Whiteboard with a flowchart, sticky note and pen strokes'>
                        <g fill='none' stroke='#1e293b' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
                            <ellipse cx='130' cy='100' rx='75' ry='42' fill='#dcfce7' />
                            <path d='M207 100 H298 M286 90 L300 100 L286 110' />
                            <rect x='305' y='62' width='160' height='78' rx='14' fill='#dbeafe' />
                            <path d='M467 100 H553 M541 90 L555 100 L541 110' />
                            <path d='M640 48 L720 100 L640 152 L560 100 Z' fill='#fee2e2' />
                            <path d='M640 154 V238 M630 226 L640 240 L650 226' />
                            <rect x='560' y='244' width='160' height='70' rx='14' fill='#f3e8ff' />
                        </g>
                        <rect x='90' y='210' width='170' height='110' fill='#fef08a' transform='rotate(-4 175 265)' />
                        <path d='M290 300 C330 230, 360 340, 400 270 S470 250, 505 285' fill='none' stroke='#2563eb' strokeWidth='4' strokeLinecap='round' />
                        <ellipse cx='385' cy='101' rx='105' ry='58' fill='none' stroke='#f97316' strokeWidth='3' strokeDasharray='9 8' />
                        <g fontSize='28' textAnchor='middle' fill='#0f172a'>
                            <text x='130' y='109'>Idea</text>
                            <text x='385' y='110'>Sketch</text>
                            <text x='640' y='109'>Good?</text>
                            <text x='640' y='288'>Ship it</text>
                            <text x='175' y='272' transform='rotate(-4 175 265)'>don&apos;t forget!</text>
                        </g>
                    </svg>
                </section>

                <section className='grid gap-5 py-20 sm:grid-cols-3'>
                    {features.map(({ icon: Icon, title, text }) => (
                        <div key={title} className='rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg'>
                            <Icon className='size-7 text-blue-600' />
                            <h2 className='mt-4 text-lg font-bold'>{title}</h2>
                            <p className='mt-2 text-sm text-slate-500'>{text}</p>
                        </div>
                    ))}
                </section>
            </main>

            <footer className='border-t border-slate-100 bg-white py-6 text-center text-sm text-slate-400'>
                © {new Date().getFullYear()} SyncBoard
            </footer>
        </div>
    );
}
