import Image from 'next/image';
import Link from 'next/link';
import { Plus_Jakarta_Sans } from 'next/font/google';

const font = Plus_Jakarta_Sans({ subsets: ['latin'] });

export default function AuthShell({ title, children }: { title: string, children: React.ReactNode }) {
    const brand = (
        <Link href='/' className='flex items-center gap-2 text-lg font-extrabold text-slate-900'>
            <Image src='/logo.svg' alt='SyncBoard logo' width={36} height={36} />
            SyncBoard
        </Link>
    );

    return (
        <main className={`${font.className} grid min-h-screen bg-white lg:grid-cols-2`}>
            <section className='hidden flex-col justify-between border-r border-slate-200 p-10 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:22px_22px] lg:flex'>
                {brand}
                <svg viewBox='0 0 400 260' className='mx-auto w-full max-w-md' aria-hidden='true'>
                    <g stroke='#1e293b' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
                        <rect x='20' y='30' width='130' height='70' rx='14' fill='#dbeafe' />
                        <circle cx='310' cy='70' r='50' fill='#dcfce7' />
                        <path d='M155 65 H252 M240 55 L254 65 L240 75' fill='none' />
                        <path d='M310 125 V170 M300 158 L310 172 L320 158' fill='none' />
                        <path d='M310 178 L370 213 L310 248 L250 213 Z' fill='#fee2e2' />
                        <rect x='40' y='150' width='100' height='85' fill='#fef08a' transform='rotate(-5 90 192)' />
                    </g>
                    <path d='M60 185 q15 -20 30 0 t30 0 M60 208 h55' fill='none' stroke='#475569' strokeWidth='3' strokeLinecap='round' />
                    <path d='M150 215 C175 170, 195 250, 230 190' fill='none' stroke='#2563eb' strokeWidth='4' strokeLinecap='round' />
                </svg>
                <div>
                    <h1 className='text-3xl font-extrabold tracking-tight text-slate-900'>{title}</h1>
                    <p className='mt-2 text-slate-500'>Sketch diagrams, mockups and notes on one canvas.</p>
                </div>
            </section>

            <section className='flex flex-col items-center justify-center gap-8 bg-slate-50 p-6'>
                <div className='lg:hidden'>{brand}</div>
                {children}
            </section>
        </main>
    );
}