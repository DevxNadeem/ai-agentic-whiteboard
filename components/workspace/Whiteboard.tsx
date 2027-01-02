"use client"
import React, { useRef, useState } from 'react'
import { Excalidraw, exportToBlob } from "@excalidraw/excalidraw";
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
    Sparkle,
} from "lucide-react";
import FloatingProperties from './FloatingProperties';
import { Button } from '@/components/ui/button';
import AIFloatingSidebar from './AIFloatingSidebar';
import CanvasExtras from './CanvasExtras';

const tools = [
    { name: "selection", icon: MousePointer2, color: "text-blue-600" },
    { name: "hand", icon: Hand, color: "text-cyan-600" },
    { name: "rectangle", icon: Square, color: "text-blue-600" },
    { name: "ellipse", icon: Circle, color: "text-green-600" },
    { name: "diamond", icon: Diamond, color: "text-purple-600" },
    { name: "arrow", icon: ArrowRight, color: "text-orange-600" },
    { name: "line", icon: Minus, color: "text-gray-600" },
    { name: "freedraw", icon: Pencil, color: "text-pink-600" },
    { name: "eraser", icon: Eraser, color: "text-red-600" },
    { name: "text", icon: Text, color: "text-indigo-600" },
    { name: "image", icon: Image, color: "text-teal-600" }
];

type Props = {
    onApiReady: (api: ExcalidrawImperativeAPI) => void
}

function Whiteboard({ onApiReady }: Props) {
    const [excalidrawAPI, setExcalidrawAPI] = useState<ExcalidrawImperativeAPI | null>(null);
    const saveTimeRef = useRef<any>(null);
    const { projectid } = useParams();

    const [activeTool, setactiveTool] = useState("selection");
    const [selectedElement, setSelectedElement] = useState<any>(null);
    const [canvasState, setCanvasState] = useState<any>(null);
    const [showAiSidebar, setshowAiSidebar] = useState(false);
    const handleCanvasChange = (
        elements: readonly any[],
        appState: any,
        files: any
    ) => {
        setCanvasState(appState);

        // Get selected element IDs
        const selectedIds = Object.keys(appState.selectedElementIds || {});

        console.log("Selected IDs:", selectedIds);

        if (selectedIds.length === 1) {
            const element = elements.find(
                (element) => element.id === selectedIds[0]
            );

            setSelectedElement(element || null);
        } else {
            setSelectedElement(null);
        }

        if (saveTimeRef.current) {
            clearTimeout(saveTimeRef.current);
        }

        saveTimeRef.current = setTimeout(() => {
            saveCanvasChanges(elements, appState, files);
            toast.add({
                title: "Changes Saved!",
                type: "success"
            });
        }, 10000);
    };



    const saveCanvasChanges = async (
        elements: readonly any[],
        appState: any,
        files: any
    ) => {
          const base64ImagePreview = await generatePreviewBase64();
          
        const result = await axios.post('/api/whiteboard', {
            elements: elements,
            appState: appState,
            files: files, 
            projectId: projectid , 
            base64ImagePreview
        });
    };

    const generatePreviewBase64 = async () => {
        if (!excalidrawAPI) return null

        const elements = excalidrawAPI.getSceneElements()

        if (!elements.length) return null

        const appState = excalidrawAPI.getAppState()
        const files = excalidrawAPI.getFiles()

        const blob = await exportToBlob({
            elements,
            appState: {
                ...appState,
                exportBackground: true,
                exportWithDarkMode: false
            },
            files,
            mimeType: "image/webp",
            quality: 0.5,
            getDimensions: () => ({
                width: 400,
                height: 225,
                scale: 1
            })
        })

        return await blobToBase64(blob)
    }

    const blobToBase64 = (blob: Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader()

            reader.onloadend = () => resolve(reader.result as string)
            reader.onerror = reject

            reader.readAsDataURL(blob)
        })
    }




    const changeTool = (tool: any) => {
        if (!excalidrawAPI) return;

        setactiveTool(tool);

        excalidrawAPI.setActiveTool({
            type: tool
        });
    };

    const getFloatingPosition = () => {
        if (!selectedElement || !canvasState) {
            return { left: 0, top: 0 };
        }
        const zoom = canvasState.zoom?.value ?? 1;
        const scrollX = canvasState.scrollX ?? 0;
        const scrollY = canvasState.scrollY ?? 0

        const centerX = selectedElement.x + selectedElement.width / 2;
        const screenX = (centerX + scrollX) * zoom;
        const screenY = (selectedElement.y + scrollY) * zoom;
        return {
            left: screenX,
            top: screenY - 60
        }
    }

    const handlePropertyChange = (property: string, value: any) => {
        if (!excalidrawAPI || !selectedElement) {
            return;
        }

        const elements = excalidrawAPI.getSceneElements();
        const updatedElements = elements.map((el) => {
            if (el.id !== selectedElement.id) {
                return el;
            }

            return {
                ...el,
                [property]: value,
                version: el.version + 1,
                updated: Date.now()
            };
        });

        excalidrawAPI.updateScene({
            elements: updatedElements,
        });
    };

    const handleDeleteElement = () => {
        if (!excalidrawAPI || !selectedElement) {
            return;
        }
        const elements = excalidrawAPI.getSceneElements();
        const updatedElements = elements.map((element) => {
            if (element.id === selectedElement.id) {
                return {
                    ...element,
                    isDeleted: true,
                    version: element.version + 1,
                    updated: Date.now()
                }
            }
            return element;
        })

        excalidrawAPI.updateScene({
            elements: updatedElements
        })
        setSelectedElement(null);

    }
    const handleonDuplicate = () => {
        if (!excalidrawAPI || !selectedElement) {
            return;
        }
        const elements = excalidrawAPI.getSceneElements();
        const duplicateElement = {
            ...selectedElement,
            id: crypto.randomUUID(),
            x: selectedElement.x + 20,
            y: selectedElement.y + 20,
            seed: Math.floor(Math.random() * 1000000),
            version: 1,
            updated: Date.now(),
            isDeleted: false
        }
        excalidrawAPI.updateScene({
            elements: [
                ...elements,
                duplicateElement
            ]
        })
    }

    const handleBringFrontBack = (type: string) => {
        if (!excalidrawAPI || !selectedElement) {
            return;
        }
        const elements = excalidrawAPI.getSceneElements();
        const selected = elements.find((element) => element.id === selectedElement.id);
        if (!selected) return;
        const remaningElements = elements.filter((element) => element.id !== selectedElement.id);

        if (type == "front") {
            excalidrawAPI.updateScene({
                elements: [
                    //@ts-ignore
                    ...remaningElements,
                    selected
                ]
            });
        }
        else {
            excalidrawAPI.updateScene({
                elements: [
                    selected,
                    //@ts-ignore
                    ...remaningElements

                ]
            });

        }


    }

    const floatingPosition = getFloatingPosition();

    return (
        <div style={{ height: "90vh" }}>
            <Excalidraw
                excalidrawAPI={(api) => {
                    setExcalidrawAPI(api);
                    onApiReady(api);
                }}
                onChange={handleCanvasChange}
            />

            <div className='absolute left-4 top-1/2 z-50 -translate-y-1/2 flex flex-col gap-1 rounded-2xl bg-white border mt-5 p-1.5 shadow-xl'>
                {tools.map((tool) => {
                    const Icon = tool.icon;

                    return (
                        <button
                            key={tool.name}
                            type="button"
                            className={`flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-primary/10 hover:cursor-pointer ${activeTool === tool.name ? "bg-primary/10" : ""
                                }`}
                            onClick={() => changeTool(tool.name)}
                        >
                            <Icon size="19" className={tool.color} />
                        </button>
                    );
                })}
            </div>
            <FloatingProperties selectedElement={selectedElement} position={floatingPosition} onPropertyChange={(property, value) => handlePropertyChange(property, value)} onDelete={() => handleDeleteElement()} onDuplicate={() => handleonDuplicate()} onBringToFront={() => handleBringFrontBack('front')} onSendToBack={() => handleBringFrontBack('back')} />
            {excalidrawAPI && <CanvasExtras api={excalidrawAPI} />}
            <div className='absolute right-15 bottom-5 z-50'>
                <Button size={'lg'} onClick={() => setshowAiSidebar(!showAiSidebar)}>
                    <Sparkle /> AI
                </Button>
            </div>

            {showAiSidebar && (
                <AIFloatingSidebar
                    excalidrawApi={excalidrawAPI}
                    onClose={() => setshowAiSidebar(false)}
                />
            )}
        </div>
    );
}

export default Whiteboard;
