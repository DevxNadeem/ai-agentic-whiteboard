"use client"
import Image from 'next/image'
import React from 'react'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { DownloadIcon, Save, Share } from 'lucide-react'
import Link from 'next/link'

const font = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['500', '600', '700', '800'] })

type Props = {
    selectedTab: any , 
    onExport : any , 
    projectName  :string
}

const tabStyle = 'h-full cursor-pointer rounded-xl px-5 text-sm font-semibold text-slate-500 transition hover:text-slate-800 data-active:bg-white data-active:text-slate-900 data-active:shadow-md data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-md'

const glassButton = 'h-9 cursor-pointer gap-2 rounded-xl border border-white bg-white/70 px-4 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-900/10 backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white hover:text-slate-900 hover:shadow-md'

function WorkspaceHeader({ selectedTab  ,onExport , projectName}: Props) {
    return (
        <header className={`${font.className} flex items-center justify-between border-b border-slate-200/80 bg-gradient-to-b from-white/90 to-slate-100/80 px-4 py-2.5 backdrop-blur-2xl`}>
            <div className='flex items-center gap-3'>
                <div className='grid size-10 place-items-center rounded-2xl border border-white bg-white/80 shadow-md ring-1 ring-slate-900/5'>
                        <Link href={"/dashboard"}><Image src="/logo.svg" alt='logo' width={26} height={26} /></Link>
                </div>
                <h2 className='text-base font-extrabold tracking-tight text-slate-900'>{projectName}</h2>
            </div>

            <Tabs defaultValue="Whiteboard" onValueChange={(value) => selectedTab(value)}>
                <TabsList className='!h-10 rounded-2xl border border-white bg-slate-200/60 p-1 shadow-inner backdrop-blur-xl'>
                    <TabsTrigger value="Whiteboard" className={tabStyle}>Whiteboard</TabsTrigger>
                    <TabsTrigger value="doc" className={tabStyle}>Doc</TabsTrigger>
                </TabsList>
            </Tabs>

            <div className='flex items-center gap-2'>
                <Button className='h-9 cursor-pointer gap-2 rounded-xl border border-white/20 bg-slate-900/90 px-4 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-slate-900'>
                    <Save className='size-4' /> Save
                </Button>
                <Button variant='outline' className={glassButton}>
                    <Share className='size-4' /> Share
                </Button>
                <Button variant='ghost' className={glassButton} onClick={onExport}>
                    <DownloadIcon className='size-4' /> Export
                </Button>
            </div>
        </header>
    )
}

export default WorkspaceHeader