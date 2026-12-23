"use client"
import SmartDoc from '@/components/workspace/SmartDoc';
import Whiteboard from '@/components/workspace/Whiteboard';
import WorkspaceHeader from '@/components/workspace/WorkspaceHeader'
import React, { useState } from 'react'

function Workspace() {
  const [activeTab ,setactiveTab] = useState("Whiteboard");
  return (
    <div>
      <WorkspaceHeader selectedTab = {(value : string)=>setactiveTab(value)}/>
        {activeTab == "Whiteboard" ? (<Whiteboard/>) : (<SmartDoc/>)}
    </div>
  )
}

export default Workspace