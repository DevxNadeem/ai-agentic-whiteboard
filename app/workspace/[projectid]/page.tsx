"use client"
import SmartDoc from '@/components/workspace/SmartDoc';
import Whiteboard from '@/components/workspace/Whiteboard';
import WorkspaceHeader from '@/components/workspace/WorkspaceHeader'
import { exportToBlob } from '@excalidraw/excalidraw';
import { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import React, { useState } from 'react'

function Workspace() {
  const [activeTab, setactiveTab] = useState("Whiteboard");
  const [api, setapi] = useState<ExcalidrawImperativeAPI | null>(null);
  const handleExportImage = async () => {
    if (!api) return;
    const blob = await exportToBlob({
      elements: api.getSceneElements(),
      appState: {
        ...api.getAppState(),
        exportBackground: true,
      },
      files: api.getFiles(),
      mimeType: "image/png",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = "whiteboard.png";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div>
      <WorkspaceHeader selectedTab={(value: string) => setactiveTab(value)} onExport={() => handleExportImage()} />
      {activeTab == "Whiteboard" ? (<Whiteboard onApiReady={(api) => setapi(api)} />) : (<SmartDoc />)}
    </div>
  )
}

export default Workspace