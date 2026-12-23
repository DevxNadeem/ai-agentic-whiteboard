"use client"
import Image from 'next/image'
import React from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
type Props ={
    selectedTab : any
}
import { Button } from "@/components/ui/button"
import { Save, Share } from 'lucide-react'
function WorkspaceHeader({selectedTab} : Props) {
    return (
        <div className='p-3 border-b flex justify-between'>
            <div className='flex gap-2 items-center'>
                <Image src="/logo.svg" alt='logo' width={35} height={35} />
                <h2>Workspace name </h2>
            </div>

            <div>
                <Tabs defaultValue="Whiteboard" onValueChange={(value)=>selectedTab(value)}>
                    <TabsList>
                        <TabsTrigger value="Whiteboard">Whiteboard</TabsTrigger>
                        <TabsTrigger value="doc">Doc</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <div className='flex gap-2'>
                <Button> <Save/> save</Button>
                <Button variant={'outline'}> <Share/> share</Button>
            </div>
        </div>
    )
}

export default WorkspaceHeader