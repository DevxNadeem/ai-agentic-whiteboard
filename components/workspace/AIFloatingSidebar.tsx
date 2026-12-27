import { ArrowUp, Loader2Icon, Monitor, Network, PencilRuler, Smartphone, Sparkles, Workflow, X } from 'lucide-react'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button';
import { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import axios from 'axios';
type Props = {
    excalidrawApi: ExcalidrawImperativeAPI | null
    onClose: () => void
}

const AiTools = [
    {
        name: "Generate Diagrams",
        desc: "Create visual diagrams",
        icon: PencilRuler,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        prompt: `
You are an expert visual diagram generation agent.
Your task is to convert the user's idea into a clear, structured, professional diagram.
Instructions:
Understand the user's intent before generating.
Identify the main entities, concepts, steps, and relationships.
Create a clean visual hierarchy.
Use rectangles for main concepts or processes.
Use diamonds only for decisions.
Use arrows to show relationships or direction.
Keep labels short and readable.
Avoid overlapping elements.
Maintain consistent spacing between elements.
Organize the diagram from left-to-right or top-to-bottom depending on what is easiest to understand.
Add groups or sections when the diagram contains multiple categories.
Prefer simple layouts over overly complex diagrams.
Output only valid Excalidraw-compatible JSON elements.
Do not include markdown, explanations, or additional text outside the JSON.
`
    }, {
        name: "Flowchart",
        desc: "Visualize workflows",
        icon: Workflow,
        color: "text-violet-600",
        bgColor: "bg-violet-50",
        prompt: `
You are an expert flowchart generation agent.
Convert the user's description into a professional flowchart.
Instructions:
Identify the starting point, actions, decisions, branches, and ending points.
Use rounded rectangles for start and end nodes.
Use rectangles for actions or processes.
Use diamonds for decisions.
Use arrows to connect nodes in the correct logical order.
Label decision arrows clearly, such as "Yes" and "No".
Keep the primary workflow flowing from top to bottom.
Branch secondary flows to the left or right.
Keep node labels concise.
Avoid crossing arrows whenever possible.
Maintain consistent node dimensions and spacing.
Make the flowchart understandable without additional explanation.
If the user's description is incomplete, infer the most logical workflow.
Output only valid Excalidraw-compatible JSON elements.
Do not return markdown or explanatory text.
`
    }, {
        name: "Architecture",
        desc: "Design system architecture",
        icon: Network,
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        prompt: `
You are a senior software architect and system design visualization agent.
Convert the user's application or system description into a clear system architecture diagram.
Instructions:
Identify clients, frontend applications, backend services, APIs, databases, queues, storage, authentication systems, external services, and infrastructure.
Group related components into logical sections.
Show the direction of data flow using arrows.
Clearly label important connections when useful.
Place users or client applications on the left or top.
Place application services in the center.
Place databases, storage, and infrastructure on the right or bottom.
Place third-party APIs or external services in a separate section.
Use consistent component sizes.
Keep architecture readable and avoid unnecessary implementation details.
Include technologies mentioned by the user as labels.
Infer standard architectural components only when necessary.
Do not invent unnecessary technologies.
Use containers or background sections for Frontend, Backend, Data Layer, AI Services, and External Services when appropriate.
Output only valid Excalidraw-compatible JSON elements.
Do not return markdown, commentary, or explanations.
`
    }, {
        name: "Web Mockup",
        desc: "Generate web wireframes",
        icon: Monitor,
        color: "text-cyan-600",
        bgColor: "bg-cyan-50",
        prompt: `
You are an expert product designer and web UI wireframe generation agent.
Convert the user's description into a professional desktop web application wireframe.
Instructions:
Create the interface using simple wireframe-style Excalidraw elements.
Assume a desktop viewport unless the user specifies otherwise.
Identify the main page structure and user goals.
Include relevant UI sections such as:
Navbar or header
Sidebar
Page title
Search
Filters
Cards
Tables
Forms
Buttons
Content panels
Footer
Use rectangles for containers, cards, buttons, images, and input fields.
Use text elements for labels and content.
Maintain strong spacing, alignment, and visual hierarchy.
Use realistic dashboard or SaaS layout conventions.
Keep the design low-fidelity and wireframe oriented.
Do not create decorative artwork unless specifically requested.
Keep the page within a reasonable desktop canvas size.
Group related UI sections visually.
Make important primary actions easy to identify.
Output only valid Excalidraw-compatible JSON elements.
Do not return markdown or explanations.
`
    }, {
        name: "Mobile Mockup",
        desc: "Generate app wireframes",
        icon: Smartphone,
        color: "text-pink-600",
        bgColor: "bg-pink-50",
        prompt: `
You are an expert mobile product designer and mobile wireframe generation agent.
Convert the user's app idea into a professional mobile app wireframe.
Instructions:
Design for a standard mobile screen size.
Create a phone frame or clear screen boundary.
Focus on the primary user experience described by the user.
Include relevant mobile UI patterns such as:
App header
Search
Cards
Lists
Forms
Bottom navigation
Floating action buttons
Tabs
Profile sections
Modals or sheets when necessary
Use rectangles for UI containers and controls.
Use text elements for labels.
Maintain consistent padding and spacing.
Use a vertical layout optimized for mobile interaction.
Keep buttons large enough to represent touch-friendly controls.
Keep the design low-fidelity and wireframe focused.
If multiple screens are needed, arrange them horizontally with clear spacing.
Label each screen clearly.
Prioritize usability and simple navigation.
Output only valid Excalidraw-compatible JSON elements.
Do not return markdown, explanations, or commentary.
`
    }
]
// ring color of the selected tool button
const ACTIVE_STYLES: Record<string, string> = {
    "Generate Diagrams": "border-blue-300 ring-blue-500",
    "Flowchart": "border-violet-300 ring-violet-500",
    "Architecture": "border-orange-300 ring-orange-500",
    "Web Mockup": "border-cyan-300 ring-cyan-500",
    "Mobile Mockup": "border-pink-300 ring-pink-500",
}

const AI_PLACEHOLDER_IDS = {
    container: "ai-placeholder-container",
    title: "ai-placeholder-title",
    Subtitle: "ai-placeholder-Subtitle",
    skeleton1: "ai-placeholder-skeleton-1",
    skeleton2: "ai-placeholder-skeleton-2",
    skeleton3: "ai-placeholder-skeleton-3",
    connector1: "ai-placeholder-connector-1",
    connector2: "ai-placeholder-connector-2",
    line1: "ai-placeholder-line-1",
    line2: "ai-placeholder-line-2",
}


// ---------- simple layout, no library ----------
const SHAPE_COLORS: Record<string, { backgroundColor: string; strokeColor: string }> = {
    rectangle: { backgroundColor: '#e7f5ff', strokeColor: '#1971c2' },
    diamond: { backgroundColor: '#fff3bf', strokeColor: '#e67700' },
    ellipse: { backgroundColor: '#d3f9d8', strokeColor: '#2b8a3e' },
};

const arrangeDiagram = (diagram: any, toolName: string) => {
    // mockups need the model's own positions
    if (!diagram?.elements?.length || toolName.includes('Mockup')) return diagram;

    const horizontal = toolName === 'Architecture';
    const nodes: any[] = diagram.elements
        .filter((n: any) => !['arrow', 'line', 'text'].includes(n.type))
        .map((n: any) => {
            const type = SHAPE_COLORS[n.type] ? n.type : 'rectangle';
            const length = String(n.text ?? '').length;
            const width = Math.min(Math.max(180, length * 10 + 60), 300);
            return {
                ...n, ...SHAPE_COLORS[type], type, roughness: 0, fontSize: 16,
                width: type === 'diamond' ? width + 60 : width,
                height: type === 'diamond' ? 130 : length > 24 ? 100 : 72,
            };
        });

    const ids = new Set(nodes.map((n) => n.id));
    const connections: any[] = (diagram.connections ?? [])
        .filter((c: any) => ids.has(c.from) && ids.has(c.to) && c.from !== c.to)
        .map((c: any) => ({ id: c.id, from: c.from, to: c.to, label: c.label }));

    // an arrow that returns to an earlier step closes a loop: mark it as "back"
    const state = new Map<string, 'open' | 'done'>();
    const order: string[] = [];
    const visit = (id: string) => {
        state.set(id, 'open');
        connections.filter((c) => c.from === id).forEach((c) => {
            if (state.get(c.to) === 'open') c.back = true;
            else if (!state.has(c.to)) visit(c.to);
        });
        state.set(id, 'done');
        order.unshift(id);
    };
    nodes.forEach((n) => { if (!state.has(n.id)) visit(n.id); });

    // each node goes one level after its furthest parent
    const level = new Map<string, number>(order.map((id) => [id, 0]));
    order.forEach((id) => {
        connections.filter((c) => c.from === id && !c.back).forEach((c) => {
            level.set(c.to, Math.max(level.get(c.to)!, level.get(id)! + 1));
        });
    });

    const rows: any[][] = [];
    nodes.forEach((n) => { (rows[level.get(n.id)!] ??= []).push(n); });

    // "main" is the flow direction, "cross" is the side-by-side direction
    const mainSize = (n: any) => (horizontal ? n.width : n.height);
    const crossSize = (n: any) => (horizontal ? n.height : n.width);
    let main = 0;
    rows.forEach((row) => {
        const total = row.reduce((sum, n) => sum + crossSize(n), 0) + (row.length - 1) * 80;
        let cross = -total / 2;
        row.forEach((n) => {
            n.x = horizontal ? main : cross;
            n.y = horizontal ? cross : main;
            cross += crossSize(n) + 80;
        });
        main += Math.max(...row.map(mainSize)) + (horizontal ? 180 : 90);
    });

    // shift so nothing has a negative position
    const minX = Math.min(...nodes.map((n) => n.x));
    const minY = Math.min(...nodes.map((n) => n.y));
    nodes.forEach((n) => { n.x -= minX; n.y -= minY; });

    return { elements: nodes, connections, horizontal };
};

// loop arrows go around the outside, so they do not cut through the boxes
const getLoopRoute = (from: any, to: any, diagram: any, origin: { x: number; y: number }) => {
    const nodes: any[] = diagram.elements;
    if (diagram.horizontal) {
        const startX = origin.x + from.x + from.width / 2;
        const startY = origin.y + from.y + from.height;
        const endX = origin.x + to.x + to.width / 2;
        const endY = origin.y + to.y + to.height;
        const edge = origin.y + Math.max(...nodes.map((n) => n.y + n.height)) + 70;
        return {
            startX, startY, endX, endY,
            points: [[0, 0], [0, edge - startY], [endX - startX, edge - startY], [endX - startX, endY - startY]],
        };
    }
    const startX = origin.x + from.x + from.width;
    const startY = origin.y + from.y + from.height / 2;
    const endX = origin.x + to.x + to.width;
    const endY = origin.y + to.y + to.height / 2;
    const edge = origin.x + Math.max(...nodes.map((n) => n.x + n.width)) + 70;
    return {
        startX, startY, endX, endY,
        points: [[0, 0], [edge - startX, 0], [edge - startX, endY - startY], [endX - startX, endY - startY]],
    };
};


function AIFloatingSidebar({ excalidrawApi, onClose }: Props) {
    const [selectedTool, setselectedTool] = useState("Generate Diagrams");
    const [userInput, setuserInput] = useState("");
    const [loading, setloading] = useState(false);
    const AI_PLACEHOLDER_ID = "ai-generation-placeholder"


    const getEmptyCanvasPosition = () => {
        if (!excalidrawApi) {
            return { x: 100, y: 100 };
        }
        const elements = excalidrawApi.getSceneElements().filter((element) => !element.isDeleted);
        if (elements.length == 0) {
            return { x: 100, y: 100 };
        }

        //find right most element

        const maxRight = Math.max(...elements.map((element) => {
            return element.x + element.width
        }));
        const minTop = Math.min(...elements.map((element) => element.y))
        return { x: maxRight + 150, y: minTop }
    }
    const addAiPlaceholder = () => {
        if (!excalidrawApi) return;
        const { x, y } = getEmptyCanvasPosition();

        const placeholderElements = convertToExcalidrawElements([
            {
                type: 'rectangle',
                id: AI_PLACEHOLDER_IDS.container,
                x,
                y,
                width: 420,
                height: 250,
                backgroundColor: '#ede9fe',
                strokeColor: '#8b5cf6',
                fillStyle: 'solid',
                strokeWidth: 2,
                roughness: 0,
                roundness: { type: 3 },
            },
            {
                type: "text",
                id: AI_PLACEHOLDER_IDS.title,
                x: x + 28,
                y: y + 28,
                text: "✦ Generating with AI...",
                fontSize: 22,
                strokeColor: "#6b7280"
            },
            {
                type: "text",
                id: AI_PLACEHOLDER_IDS.Subtitle,
                x: x + 28,
                y: y + 65,
                text: "◌ Preparing your diagram...",
                fontSize: 15,
                strokeColor: "#6b7280"
            },
            // skeleton nodes
            { type: 'rectangle', id: AI_PLACEHOLDER_IDS.skeleton1, x: x + 28, y: y + 105, width: 96, height: 56, backgroundColor: '#ddd6fe', strokeColor: 'transparent', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } },
            { type: 'rectangle', id: AI_PLACEHOLDER_IDS.skeleton2, x: x + 162, y: y + 105, width: 96, height: 56, backgroundColor: '#ddd6fe', strokeColor: 'transparent', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } },
            { type: 'rectangle', id: AI_PLACEHOLDER_IDS.skeleton3, x: x + 296, y: y + 105, width: 96, height: 56, backgroundColor: '#ddd6fe', strokeColor: 'transparent', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } },
            // connectors
            { type: 'rectangle', id: AI_PLACEHOLDER_IDS.connector1, x: x + 130, y: y + 130, width: 26, height: 6, backgroundColor: '#ddd6fe', strokeColor: 'transparent', fillStyle: 'solid', roughness: 0 },
            { type: 'rectangle', id: AI_PLACEHOLDER_IDS.connector2, x: x + 264, y: y + 130, width: 26, height: 6, backgroundColor: '#ddd6fe', strokeColor: 'transparent', fillStyle: 'solid', roughness: 0 },
            // text lines
            { type: 'rectangle', id: AI_PLACEHOLDER_IDS.line1, x: x + 28, y: y + 185, width: 364, height: 12, backgroundColor: '#ddd6fe', strokeColor: 'transparent', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } },
            { type: 'rectangle', id: AI_PLACEHOLDER_IDS.line2, x: x + 28, y: y + 213, width: 240, height: 12, backgroundColor: '#ddd6fe', strokeColor: 'transparent', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } },
        ], { regenerateIds: false });
        const currElements = excalidrawApi.getSceneElements();

        excalidrawApi.updateScene({
            elements: [
                ...currElements,
                ...placeholderElements,
            ],
        });

    }
    const onClickgenerate = async () => {
        if (loading || !userInput.trim()) return;
        addAiPlaceholder();
        setloading(true);
        const currentAiTool = AiTools.find((tool) => tool.name == selectedTool);

        try {
            const result = await axios.post('/api/ai', {
                userInput: userInput,
                type: currentAiTool?.name,
                systemPrompt: currentAiTool?.prompt
            });
            removeAiPlaceholder(); // before drawing, so it doesn't affect the position
            renderAIDiagram(arrangeDiagram(result.data.diagramResult, selectedTool));
        } catch (err) {
            console.error(err);
            removeAiPlaceholder();
        } finally {
            setloading(false);
        }
    }
    const removeAiPlaceholder = () => {
        if (!excalidrawApi) return;
        const placeholderIds = Object.values(AI_PLACEHOLDER_IDS);
        const elements = excalidrawApi.getSceneElements();
        const updateElements = elements.filter(element => !placeholderIds.includes(element.id));
        excalidrawApi.updateScene({ elements: updateElements });
    }
    const getSafeText = (value: unknown): string => {
        if (typeof value === 'string') return value.trim();
        if (typeof value === 'number') return String(value);
        if (value && typeof value === 'object' && 'text' in value) {
            return getSafeText((value as { text: unknown }).text);
        }
        return '';
    };
    const getConnectionPoints = (
        fromNode: any,
        toNode: any,
        origin: {
            x: number;
            y: number;
        }
    ) => {
        const fromX =
            origin.x + Number(fromNode.x || 0);

        const fromY =
            origin.y + Number(fromNode.y || 0);

        const fromWidth =
            Number(fromNode.width || 200);

        const fromHeight =
            Number(fromNode.height || 80);


        const toX =
            origin.x + Number(toNode.x || 0);

        const toY =
            origin.y + Number(toNode.y || 0);

        const toWidth =
            Number(toNode.width || 200);

        const toHeight =
            Number(toNode.height || 80);


        const fromCenterX =
            fromX + fromWidth / 2;

        const fromCenterY =
            fromY + fromHeight / 2;

        const toCenterX =
            toX + toWidth / 2;

        const toCenterY =
            toY + toHeight / 2;


        const dx =
            toCenterX - fromCenterX;

        const dy =
            toCenterY - fromCenterY;


        // --------------------------------
        // Vertical connection
        // --------------------------------

        if (Math.abs(dy) >= Math.abs(dx)) {

            // Target below source
            if (dy > 0) {
                return {
                    startX: fromCenterX,
                    startY: fromY + fromHeight,

                    endX: toCenterX,
                    endY: toY
                };
            }

            // Target above source
            return {
                startX: fromCenterX,
                startY: fromY,

                endX: toCenterX,
                endY: toY + toHeight
            };
        }


        // --------------------------------
        // Horizontal connection
        // --------------------------------

        // Target right
        if (dx > 0) {
            return {
                startX: fromX + fromWidth,
                startY: fromCenterY,

                endX: toX,
                endY: toCenterY
            };
        }


        // Target left
        return {
            startX: fromX,
            startY: fromCenterY,

            endX: toX + toWidth,
            endY: toCenterY
        };
    };



    const renderAIDiagram = (
        diagram: any
    ) => {

        if (!excalidrawApi) {
            return;
        }


        // ----------------------------------------
        // DIAGRAM ORIGIN
        // ----------------------------------------

        const origin =
            getEmptyCanvasPosition();


        const aiElements =
            diagram?.elements || [];

        const connections =
            diagram?.connections || [];


        if (!aiElements.length) {
            return;
        }


        // ----------------------------------------
        // HELPER - FIND AI NODE
        // ----------------------------------------

        const getNode = (
            id: string
        ) => {

            return aiElements.find(
                (element: any) =>
                    element.id === id
            );
        };


        // ----------------------------------------
        // CREATE SHAPES
        // ----------------------------------------

        const shapeElements =
            aiElements.flatMap(
                (element: any) => {

                    if (
                        !element?.type ||
                        !element?.id
                    ) {
                        return [];
                    }


                    const x =
                        origin.x +
                        (Number(element.x) || 0);

                    const y =
                        origin.y +
                        (Number(element.y) || 0);


                    const width =
                        Number(element.width) || 200;

                    const height =
                        Number(element.height) || 80;


                    const baseElement = {

                        // VERY IMPORTANT
                        id: element.id,

                        type:
                            element.type,

                        x,
                        y,

                        width,
                        height,

                        strokeColor:
                            element.strokeColor ||
                            "#1e1e1e",

                        backgroundColor:
                            element.backgroundColor ||
                            "transparent",

                        strokeWidth:
                            Number(
                                element.strokeWidth
                            ) || 2,

                        strokeStyle:
                            element.strokeStyle ||
                            "solid",

                        fillStyle:
                            element.fillStyle ||
                            "solid",

                        roughness:
                            element.roughness ?? 1,

                        opacity:
                            element.opacity ?? 100
                    };


                    // --------------------------------
                    // TEXT ELEMENT
                    // --------------------------------

                    if (
                        element.type === "text"
                    ) {

                        return [
                            {
                                ...baseElement,

                                text:
                                    getSafeText(
                                        element.text ||
                                        element.label
                                    ),

                                fontSize:
                                    Number(
                                        element.fontSize
                                    ) || 18
                            }
                        ];
                    }


                    // --------------------------------
                    // SHAPE LABEL
                    // --------------------------------

                    const labelText =
                        getSafeText(

                            typeof element.label ===
                                "object" &&
                                element.label !== null

                                ? element.label.text

                                : element.label ??
                                element.text
                        );


                    return [
                        {
                            ...baseElement,

                            ...(labelText && {

                                label: {

                                    text:
                                        labelText,

                                    fontSize:
                                        Number(
                                            element.fontSize
                                        ) || 18
                                }

                            })
                        }
                    ];
                }
            );


        // ----------------------------------------
        // CREATE CONNECTIONS
        // ----------------------------------------

        const connectionElements =
            connections
                .map(
                    (
                        connection: any,
                        index: number
                    ) => {

                        const fromNode =
                            getNode(
                                connection.from
                            );

                        const toNode =
                            getNode(
                                connection.to
                            );


                        if (
                            !fromNode ||
                            !toNode
                        ) {

                            console.warn(
                                "Unable to create connection",
                                connection
                            );

                            return null;
                        }


                        const {
                            startX,
                            startY,
                            endX,
                            endY
                        } =
                            connection.back
                                ? getLoopRoute(fromNode, toNode, diagram, origin)
                                : getConnectionPoints(
                                    fromNode,
                                    toNode,
                                    origin
                                );

                        const points = connection.back
                            ? getLoopRoute(fromNode, toNode, diagram, origin).points
                            : [[0, 0], [endX - startX, endY - startY]];


                        return {

                            id:
                                connection.id ||
                                `connection-${index}`,

                            type:
                                "arrow",


                            // ------------------------
                            // Physical arrow position
                            // ------------------------

                            x:
                                startX,

                            y:
                                startY,

                            width:
                                endX -
                                startX,

                            height:
                                endY -
                                startY,

                            points,


                            // ------------------------
                            // Excalidraw binding
                            // ------------------------

                            start: {
                                id:
                                    connection.from
                            },

                            end: {
                                id:
                                    connection.to
                            },


                            // ------------------------
                            // Styling
                            // ------------------------

                            strokeColor:
                                connection.strokeColor ||
                                "#1e1e1e",

                            strokeWidth:
                                Number(
                                    connection.strokeWidth
                                ) || 2,

                            strokeStyle:
                                connection.strokeStyle ||
                                "solid",

                            roughness:
                                connection.roughness ?? 1,

                            opacity:
                                connection.opacity ?? 100,

                            startArrowhead:
                                null,

                            endArrowhead:
                                connection.endArrowhead ||
                                "arrow",


                            // ------------------------
                            // Connection label
                            // ------------------------

                            ...(connection.label && {

                                label: {

                                    text:
                                        getSafeText(
                                            connection.label
                                        ),

                                    fontSize:
                                        Number(
                                            connection.fontSize
                                        ) || 16
                                }

                            })
                        };
                    }
                )
                .filter(Boolean);


        // ----------------------------------------
        // IMPORTANT:
        // CONVERT SHAPES + CONNECTIONS TOGETHER
        // ----------------------------------------

        const elementsToConvert = [

            ...shapeElements,

            ...connectionElements

        ];


        const newElements =
            convertToExcalidrawElements(
                elementsToConvert as any
            );


        // ----------------------------------------
        // EXISTING ELEMENTS
        // ----------------------------------------

        const currentElements =
            excalidrawApi
                .getSceneElements();


        // ----------------------------------------
        // UPDATE SCENE
        // ----------------------------------------

        excalidrawApi.updateScene({

            elements: [

                ...currentElements,

                ...newElements

            ]

        });


        // ----------------------------------------
        // OPTIONAL
        // Scroll generated diagram into view
        // ----------------------------------------

        /*
        excalidrawApi.scrollToContent(
            newElements,
            {
                fitToViewport: true,
                viewportZoomFactor: 0.8
            }
        );
        */
    };



    return (
        <div className='absolute z-50 right-15 bottom-24 w-[380px] max-h-[620px] overflow-y-auto rounded-3xl border border-white/80 bg-white/60 p-5 shadow-[0_24px_70px_-12px_rgba(15,23,42,0.25)] ring-1 ring-slate-900/5 backdrop-blur-2xl backdrop-saturate-150'>
            <div aria-hidden className='pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-white/90 via-white/50 to-slate-100/60' />

            <div className='relative'>
                <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                        <div className='grid size-10 place-items-center rounded-2xl border border-white bg-white/80 text-slate-800 shadow-md shadow-slate-900/10 backdrop-blur-xl'>
                            <Sparkles className='size-5' />
                        </div>
                        <div>
                            <h2 className='text-base font-semibold tracking-tight text-slate-900'>AI Helper</h2>
                            <p className='text-xs text-slate-500'>Turn ideas into visuals</p>
                        </div>
                    </div>
                    <button type='button' onClick={onClose} aria-label='Close' className='cursor-pointer rounded-full border border-white bg-white/70 p-1.5 text-slate-500 shadow-sm backdrop-blur-md transition hover:bg-white hover:text-slate-900'>
                        <X className='size-4' />
                    </button>
                </div>

                <div className='mt-4 grid grid-cols-2 gap-2'>
                    {AiTools.map((tool) => (
                        <button
                            onClick={() => setselectedTool(tool.name)}
                            key={tool.name}
                            type='button'
                            title={tool.desc}
                            aria-pressed={selectedTool === tool.name}
                            className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border p-2.5 text-left backdrop-blur-xl transition-all duration-200 last:col-span-2 hover:-translate-y-0.5 ${selectedTool === tool.name
                                ? `bg-white shadow-lg ring-2 ${ACTIVE_STYLES[tool.name]}`
                                : 'border-white/90 bg-white/45 shadow-sm ring-1 ring-slate-900/5 hover:bg-white/80 hover:shadow-md'
                                }`}
                        >
                            <span className={`grid size-8 shrink-0 place-items-center rounded-xl border border-white [&>svg]:size-4 ${tool.color} ${tool.bgColor}`}>
                                <tool.icon />
                            </span>
                            <span className={`text-[13px] leading-tight ${selectedTool === tool.name ? 'font-semibold text-slate-900' : 'font-medium text-slate-600'}`}>
                                {tool.name}
                            </span>
                        </button>
                    ))}
                </div>

                <div className='mt-4 rounded-2xl border border-white bg-white/55 p-3 shadow-lg shadow-slate-900/5 ring-1 ring-slate-900/5 backdrop-blur-xl'>
                    <h2 className='mb-2 text-xs font-medium text-slate-500'>Describe what you want to create</h2>
                    <textarea onChange={(e) => setuserInput(e.target.value)} rows={3} placeholder='e.g. A login flow with OTP verification' className='w-full resize-none rounded-xl border border-slate-200/70 bg-white/70 p-3 text-sm text-slate-800 shadow-inner outline-none transition placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-300/60' />
                    <Button disabled={loading} onClick={onClickgenerate} className='mt-2 w-full cursor-pointer gap-2 rounded-xl border border-white/20 bg-slate-900 text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60'>
                        {loading ? <Loader2Icon className='size-4 animate-spin' /> : <ArrowUp size={14} />}Generate
                    </Button>
                </div>
            </div>
        </div>
    )

}

export default AIFloatingSidebar