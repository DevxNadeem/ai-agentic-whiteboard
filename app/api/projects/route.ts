import { db, projects } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { error } from "console";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
      const {projectName , projectId} = await req.json();
      if(!projectName || !projectId){
        return NextResponse.json({error:'Project Name and Project Id are required'}, {status:400});
      }
      const user = await currentUser();
      if(!user?.primaryEmailAddress?.emailAddress){
        return NextResponse.json({error: "Unauthorized user"})
      }
      const result  = await db.insert(projects).values({
        projectId:projectId,
        projectName:projectName ?? '',
        userEmail:user?.primaryEmailAddress?.emailAddress ?? ''
      }).returning();

      return NextResponse.json(result[0]);
}