'use client'
import { Button } from '@/components/ui/button';
import { useUser } from '@clerk/nextjs';
import { Sparkles } from 'lucide-react';
import Image from 'next/image';
import { Plus_Jakarta_Sans } from 'next/font/google';
import CreateNewBoardDialog from './CreateNewBoardDialog';

const font = Plus_Jakarta_Sans({ subsets: ['latin'] });

function WelcomeBanner() {
  const { user } = useUser();
  return (
    <div className={`${font.className} flex items-center justify-between gap-6 overflow-hidden rounded-3xl border border-white bg-gradient-to-br from-violet-50 via-white to-blue-50 p-8 shadow-xl shadow-violet-500/5 ring-1 ring-slate-900/5`}>
      <div>
        <p className='inline-flex items-center gap-2 rounded-full border border-violet-200/70 bg-white/70 px-3 py-1 text-xs font-semibold text-violet-700 shadow-sm backdrop-blur-xl'>
          <Sparkles className='size-3.5' />Your creative workspace
        </p>
        <h2 className='mt-4 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl'>
          Welcome back, <span className='bg-gradient-to-r from-violet-600 to-blue-600 bg-clip-text text-transparent'>{user?.firstName ?? 'there'}</span> 👋
        </h2>
        <p className='mt-3 max-w-xl text-sm font-medium leading-relaxed text-slate-500 md:text-base'>Turn your ideas into diagrams, notes and visuals on an infinite canvas.</p>
        <div className='mt-6 flex flex-wrap items-center gap-3'>
          <CreateNewBoardDialog />
          <Button variant='outline' size='lg' className='cursor-pointer gap-2 rounded-xl border-white bg-white/70 font-semibold text-slate-700 shadow-sm ring-1 ring-slate-900/10 backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md'><Sparkles />Ask AI</Button>
        </div>
      </div>
      <Image src='/banner-card.png' alt='' width={310} height={190} className='hidden drop-shadow-2xl transition duration-500 hover:-translate-y-1 md:block' />
    </div>
  )
}

export default WelcomeBanner