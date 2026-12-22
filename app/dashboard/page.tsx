"use client"
import ProjectList from '@/components/custom/dashboard/ProjectList'
import WelcomeBanner from '@/components/custom/dashboard/WelcomeBanner'
import { UserButton } from '@clerk/nextjs'
import React from 'react'

function DashboardPage() {
  return (
    <div>
      {/*wecome banner*/ }
        <WelcomeBanner/>

      {/*project list / Empty state*/}
      <ProjectList/>
    </div>
  )
}

export default DashboardPage