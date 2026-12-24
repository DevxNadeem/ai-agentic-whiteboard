"use client"
import React, { useRef, useState } from 'react'
import { Excalidraw } from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css"
import axios from 'axios';
import { useParams } from 'next/navigation';
import { toast } from '@/components/ui/toast'
import "./whiteboard.css";
import { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import {
    MousePointer2,
    Hand,
    Square,
    Circle,
    Diamond,
    ArrowRight,
    Minus,
    Pencil,
    Eraser,
    Image,
    Text,
    Library,
} from "lucide-react";

const tools = [
    {
        name: "selection",
        icon: MousePointer2,
        color: "text-blue-600"
    },
    {
        name: "hand",
        icon: Hand,
        color: "text-cyan-600"
    },
    {
        name: "rectangle",
        icon: Square,
        color: "text-blue-600"
    },
    {
        name: "ellipse",
        icon: Circle,
        color: "text-green-600"
    },
    {
        name: "diamond",
        icon: Diamond,
        color: "text-purple-600"
    },
    {
        name: "arrow",
        icon: ArrowRight,
        color: "text-orange-600"
    },
    {
        name: "line",
        icon: Minus,
        color: "text-gray-600"
    },
    {
        name: "freedraw",
        icon: Pencil,
        color: "text-pink-600"
    },
    {
        name: "eraser",
        icon: Eraser,
        color: "text-red-600"
    },
    {
        name: "text",
        icon: Text,
        color: "text-indigo-600"
    },
    {
        name: "image",
        icon: Image,
        color: "text-teal-600"
    }
];
function Whiteboard() {
    const [excalidrawAPI, setExcalidrawAPI] = useState<ExcalidrawImperativeAPI | null>(null);
    const saveTimeRef = useRef<any>(null);
    const { projectid } = useParams();
    const [activeTool ,setactiveTool] =useState("selection");
    const handleCanvasChange = (elements: readonly any[], appState: any, files: any) => {
        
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
    const changeTool = (tool:any)=>{
        if(!excalidrawAPI) return ;
        setactiveTool(tool);
        excalidrawAPI.setActiveTool({
            type:tool
        })
    }
    return (
        <div style={{ height: "90vh" }}>
            <Excalidraw excalidrawAPI={(api) =>
                // @ts-ignore
                setExcalidrawAPI(api)} onChange={handleCanvasChange} />

            <div className='absolute left-4 top-1/2 z-50 -translate-y-1/2 flex flex-col gap-1 rounded-2xl bg-white border mt-5 p-1.5 shadow-xl'>
                {tools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                        <button
                            className={`flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-primary/10 hover:cursor-pointer ${activeTool == tool.name?"bg-primary/10":null}`}
                            onClick={()=>changeTool(tool.name)}
                        >
                            <Icon size="19" className={tool.color} />
                        </button>
                    )
                })}
            </div>
        </div>
    )
}

export default Whiteboard