'use client'
import { Button } from '@/components/ui/button';
import { useUser } from '@clerk/nextjs';
import { Sparkles } from 'lucide-react';
import Image from 'next/image';
import CreateNewBoardDialog from './CreateNewBoardDialog';

function WelcomeBanner() {
  const { user } = useUser();
  return (
    <div className='flex items-center justify-between gap-6 p-5 border rounded-2xl bg-gradient-to-r from-purple-50 to-blue-50'>
      <div>
        <p className='flex items-center gap-2 text-sm font-medium text-purple-600'>
          <Sparkles className='size-4' />Your creative workspace
        </p>
        <h2 className='mt-2 text-3xl font-bold'>
          Welcome back, <span className='text-violet-600'>{user?.firstName ?? 'there'}</span> 👋
        </h2>
        <p className='mt-2 text-gray-500'>Turn your ideas into diagrams, notes and visuals on an infinite canvas.</p>
        <div className='flex flex-wrap items-center gap-3 mt-5'>
          <CreateNewBoardDialog />
          <Button variant='outline' size='lg'><Sparkles />Ask AI</Button>
        </div>
      </div>
      <Image src='/banner-card.png' alt='' width={310} height={190} className='hidden md:block' />
    </div>
  )
}

export default WelcomeBanner