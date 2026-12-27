import { Loader2 } from 'lucide-react';

export default function CardLoader({ label }: { label: string }) {
    return (
        <div role='status' className='absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/70 backdrop-blur-sm animate-in fade-in duration-200'>
            <div className='grid size-14 place-items-center rounded-full bg-white shadow-lg shadow-blue-500/20 ring-1 ring-slate-900/5'>
                <Loader2 className='size-7 animate-spin text-blue-600' />
            </div>
            <p className='animate-pulse text-sm font-semibold text-slate-700'>{label}</p>
        </div>
    );
}