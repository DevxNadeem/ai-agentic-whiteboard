import { db, projects, WhiteboardData } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { error } from "console";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { projectName, projectId } = await req.json();
  if (!projectName || !projectId) {
    return NextResponse.json({ error: 'Project Name and Project Id are required' }, { status: 400 });
  }
  const user = await currentUser();
  if (!user?.primaryEmailAddress?.emailAddress) {
    return NextResponse.json({ error: "Unauthorized user" })
  }
  const result = await db.insert(projects).values({
    projectId: projectId,
    projectName: projectName ?? '',
    userEmail: user?.primaryEmailAddress?.emailAddress ?? ''
  }).returning();

  return NextResponse.json(result[0]);
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const projectId = searchParams.get('projectId');
  const user = await currentUser();

  if (!projectId && user) {
    const projectList = await db.select({
      id: projects.id,
      projectName: projects.projectName,
      projectId: projects.projectId,
      userEmail: projects.userEmail,
      createdAt: projects.createdAt,
      previewImage: WhiteboardData.previewImage,
      updatedAt: WhiteboardData.updatedAt
    }).from(projects)
      .leftJoin(WhiteboardData, eq(projects.projectId, WhiteboardData.projectId))
      .where(
        and(eq(projects.userEmail, user?.primaryEmailAddress?.emailAddress ?? ''), eq(projects.isDeleted, false))
      );
    return NextResponse.json(projectList);
  }
  if (!projectId) {
    return NextResponse.json("No ProjectId found");
  }

  const userProject = await db
    .select()
    .from(projects)
    .where(
      and(
        eq(projects.projectId, projectId), // fixed
        eq(projects.userEmail, user?.primaryEmailAddress?.emailAddress!)
      )
    );

  if (userProject.length == 0) {
    return NextResponse.json({ error: "Unauthorized user" });
  }
  const result = await db.select().from(WhiteboardData).where(eq(WhiteboardData.projectId, projectId));
  return NextResponse.json({ ...result[0], projectName: userProject[0].projectName });
}


export async function DELETE(req: NextRequest) {
  const { projectId } = await req.json();
  const result = await  db.update(projects).set({
    isDeleted: true
  }).where(eq(projects.projectId, projectId));
  return NextResponse.json({ msg: "Deleted" })
}
