"use client"
import SmartDoc from '@/components/workspace/SmartDoc';
import Whiteboard from '@/components/workspace/Whiteboard';
import WorkspaceHeader from '@/components/workspace/WorkspaceHeader'
import { exportToBlob } from '@excalidraw/excalidraw';
import { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import axios from 'axios';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react' // changed
const normalizeAppState = (appState: any) => {
  if (!appState) return undefined;
  const { collaborators, ...rest } = appState;
  return rest;
};
function Workspace() {
  const [activeTab, setactiveTab] = useState("Whiteboard");
  const [api, setapi] = useState<ExcalidrawImperativeAPI | null>(null);
  const { projectid } = useParams();
   const [projectName , setprojectName]  = useState(""); 
  const getwhiteBoardData = async () => {
    try {
      const result = await axios.get('/api/projects?projectId=' + projectid);
      setprojectName(result?.data?.projectName);
      if (api && result.data) {
        if (result.data.files) api.addFiles(Object.values(result.data.files));
        api.updateScene({ elements: result.data.elements || [], appState: normalizeAppState(result.data.appState) });


        if (result.data.files) {
          api?.addFiles(Object.values(result.data.files))
        }
      }

    } catch (error) {
      console.log("failed to lead whiteboard", error)
    }
  }
  useEffect(() => {
    api && projectid && getwhiteBoardData()
  }, [api, projectid]);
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
      <WorkspaceHeader projectName={projectName} selectedTab={(value: string) => setactiveTab(value)} onExport={() => handleExportImage()} />
      {activeTab == "Whiteboard" ? (<Whiteboard onApiReady={(api) => setapi(api)} />) : (<SmartDoc />)}
    </div>
  )
}

export default Workspace