"use client"
import React, { useRef, useState } from 'react'
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css"
import axios from 'axios';
import { useParams } from 'next/navigation';
import { toast } from '@/components/ui/toast'
function Whiteboard() {
    const [excalidrawAPI, setExcalidrawAPI] = useState(null);
    const saveTimeRef = useRef<any>(null);
    const { projectid } = useParams();
    const handleCanvasChange = (elements: readonly any[], appState: any, files: any) => {
        //
        if (saveTimeRef?.current) {
            clearTimeout(saveTimeRef.current);
        }


        saveTimeRef.current = setTimeout(() => {
            saveCanvasChanges(elements , appState ,files);
            toast.add({
                title:"Changes Saved!", 
                type:"success"
            })
        }, 10000);
    }
    const saveCanvasChanges = async (elements: readonly any[], appState: any, files: any) => {
        const result = await axios.post('/api/whiteboard', {
            elements: elements,
            appState: appState,
            files: files,
            projectId: projectid
        })
    }
    return (
        <div style={{ height: "90vh" }}>
            <Excalidraw excalidrawAPI={(api) =>
                // @ts-ignore
                setExcalidrawAPI(api)} onChange={handleCanvasChange} />
        </div>
    )
}

export default Whiteboard