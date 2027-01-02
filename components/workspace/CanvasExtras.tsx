"use client";
import { useEffect, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CaptureUpdateAction, convertToExcalidrawElements, viewportCoordsToSceneCoords } from "@excalidraw/excalidraw";
import type { BinaryFileData, ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import EmojiPicker, { EmojiStyle } from "emoji-picker-react";
import { icons, Search, Shapes, Smile, StickyNote, X, type LucideIcon } from "lucide-react";

type Skeleton = NonNullable<Parameters<typeof convertToExcalidrawElements>[0]>[number];
type Panel = keyof typeof TABS | null;

const NOTES = [
  { name: "Sticky Note", desc: "Warm idea card", bg: "#fff3bf", stroke: "#f59f00", text: "Idea" },
  { name: "Glass Note", desc: "Polished meeting note", bg: "#e7f5ff", stroke: "#339af0", text: "Meeting note" },
  { name: "Task Card", desc: "Checklist tile", bg: "#d3f9d8", stroke: "#37b24d", text: "☐ Task 1\n☐ Task 2" },
];

const TABS = {
  notes: { label: "Notes", title: "Add a note", desc: "Pick a style for your board", icon: StickyNote, tint: "bg-amber-50 text-amber-600" },
  emoji: { label: "Emoji", title: "Emoji", desc: "Drop a reaction on the canvas", icon: Smile, tint: "bg-pink-50 text-pink-600" },
  icons: { label: "Icons", title: "Icons", desc: "Search the icon library", icon: Shapes, tint: "bg-emerald-50 text-emerald-600" },
};

export default function CanvasExtras({ api }: { api: ExcalidrawImperativeAPI }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);

  const toggle = (p: Panel) => {
    api.updateScene({ appState: { selectedElementIds: {} } }); // hides the selection toolbar
    setPanel(panel === p ? null : p);
  };

  const insert = (w: number, h: number, make: (x: number, y: number) => Skeleton) => {
    const s = api.getAppState();
    const c = viewportCoordsToSceneCoords(
      { clientX: s.offsetLeft + s.width / 2, clientY: s.offsetTop + s.height / 2 }, s);
    api.updateScene({
      elements: [...api.getSceneElementsIncludingDeleted(),
        ...convertToExcalidrawElements([make(c.x - w / 2, c.y - h / 2)])],
      captureUpdate: CaptureUpdateAction.IMMEDIATELY, // makes it undoable
    });
    setPanel(null);
  };

  const addNote = (n: (typeof NOTES)[number]) =>
    insert(260, 200, (x, y) => ({
      type: "rectangle", x, y, width: 260, height: 200,
      backgroundColor: n.bg, strokeColor: n.stroke, fillStyle: "solid",
      roughness: 0, roundness: { type: 3 },
      label: { text: n.text, fontSize: 20, strokeColor: "#1e1e1e" },
    }));

  const addEmoji = (emoji: string) =>
    insert(64, 64, (x, y) => ({ type: "text", x, y, text: emoji, fontSize: 64 }));

  const addIcon = (Icon: LucideIcon) => {
    const svg = renderToStaticMarkup(<Icon size={96} color="#2f9e44" />);
    const id = crypto.randomUUID() as BinaryFileData["id"];
    api.addFiles([{
      id, mimeType: "image/svg+xml", created: Date.now(),
      dataURL: `data:image/svg+xml;base64,${btoa(svg)}` as BinaryFileData["dataURL"],
    }]);
    insert(96, 96, (x, y) => ({ type: "image", x, y, width: 96, height: 96, fileId: id }));
  };

  const matches = Object.entries(icons)
    .filter(([name]) => name.toLowerCase().includes(query.toLowerCase().replace(/\s/g, "")))
    .slice(0, 60);

  const active = panel ? TABS[panel] : null;

  return (
    <div className="absolute bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-3">
      {active && (
        <div role="dialog" aria-label={active.title}
          className="w-[380px] rounded-3xl border border-white bg-white/85 p-4 shadow-[0_24px_70px_-12px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/5 backdrop-blur-2xl">
          <div className="mb-3 flex items-center gap-3">
            <span className={`grid size-10 place-items-center rounded-2xl border border-white shadow-sm ${active.tint}`}>
              <active.icon className="size-5" />
            </span>
            <div className="flex-1">
              <h2 className="text-sm font-semibold tracking-tight text-slate-900">{active.title}</h2>
              <p className="text-xs text-slate-500">{active.desc}</p>
            </div>
            <button type="button" onClick={() => setPanel(null)} aria-label="Close"
              className="cursor-pointer rounded-full border border-slate-200/70 bg-white p-1.5 text-slate-500 shadow-sm transition hover:rotate-90 hover:text-slate-900">
              <X className="size-4" />
            </button>
          </div>

          {panel === "notes" && (
            <div className="space-y-2">
              {NOTES.map((n) => (
                <button type="button" key={n.name} onClick={() => addNote(n)}
                  className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-slate-200/70 bg-white/70 p-3 text-left transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg">
                  <span className="flex h-16 w-16 flex-col justify-center gap-1.5 rounded-xl border px-3 shadow-sm transition group-hover:-rotate-3"
                    style={{ background: n.bg, borderColor: n.stroke }}>
                    <span className="h-1.5 w-full rounded-full" style={{ background: n.stroke }} />
                    <span className="h-1.5 w-3/4 rounded-full bg-white" />
                    <span className="h-1.5 w-1/2 rounded-full bg-white" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">{n.name}</span>
                    <span className="block text-xs text-slate-500">{n.desc}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {panel === "emoji" && (
            <EmojiPicker width="100%" height={340} emojiStyle={EmojiStyle.NATIVE}
              previewConfig={{ showPreview: false }} onEmojiClick={(e) => addEmoji(e.emoji)} />
          )}

          {panel === "icons" && (
            <>
              <label className="mb-3 flex items-center gap-2 rounded-xl border border-slate-200/70 bg-white px-3 focus-within:ring-2 focus-within:ring-slate-300/60">
                <Search className="size-4 text-slate-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search icons" autoFocus
                  className="w-full bg-transparent py-2 text-sm outline-none" />
              </label>
              <div className="grid h-[290px] grid-cols-6 content-start gap-1.5 overflow-y-auto">
                {matches.map(([name, Icon]) => (
                  <button type="button" key={name} title={name} aria-label={name} onClick={() => addIcon(Icon)}
                    className="grid aspect-square cursor-pointer place-items-center rounded-xl border border-transparent text-slate-700 transition hover:border-slate-200 hover:bg-white hover:text-emerald-600 hover:shadow-md">
                    <Icon size={20} />
                  </button>
                ))}
                {!matches.length && <p className="col-span-6 py-8 text-center text-sm text-slate-500">No icons found</p>}
              </div>
            </>
          )}
        </div>
      )}

      <div className="flex gap-1 rounded-2xl border border-white bg-white/85 p-1.5 shadow-xl ring-1 ring-slate-900/5 backdrop-blur-2xl">
        {(Object.keys(TABS) as (keyof typeof TABS)[]).map((p) => {
          const { label, icon: Icon } = TABS[p];
          return (
            <button type="button" key={p} onClick={() => toggle(p)} aria-pressed={panel === p}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${panel === p
                ? "bg-slate-900 text-white shadow-md" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
              <Icon className="size-4" />{label}
            </button>
          );
        })}
      </div>
    </div>
  );
}