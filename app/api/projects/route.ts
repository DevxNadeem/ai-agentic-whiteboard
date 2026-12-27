import { db, projects, users, WhiteboardData } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { projectName, projectId } = await req.json();
  if (!projectName || !projectId) {
    return NextResponse.json({ error: 'Project Name and Project Id are required' }, { status: 400 });
  }
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!email) {
    return NextResponse.json({ error: "Unauthorized user" }, { status: 401 });
  }
  const userCredits = await db.select().from(users).where(eq(users.email, email));
  const credits = userCredits[0]?.credits ?? 0;
  console.log('credits row:', userCredits[0]);
  if (credits <= 0) {
    return NextResponse.json({ error: "Insufficient credits!" }, { status: 403 });
  }
  const result = await db.insert(projects).values({
    projectId: projectId,
    projectName: projectName,
    userEmail: email
  }).returning();

  await db.update(users)
    .set({ credits: credits - 1 })
    .where(eq(users.email, email));

  return NextResponse.json(result[0]);
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const projectId = searchParams.get('projectId');
  const archived = searchParams.get('archived') === 'true';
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
        and(eq(projects.userEmail, user?.primaryEmailAddress?.emailAddress ?? ''), eq(projects.isDeleted, archived))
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
        eq(projects.projectId, projectId),
        eq(projects.userEmail, user?.primaryEmailAddress?.emailAddress!)
      )
    );

  if (userProject.length == 0) {
    return NextResponse.json({ error: "Unauthorized user" });
  }
  const result = await db.select().from(WhiteboardData).where(eq(WhiteboardData.projectId, projectId));
  return NextResponse.json({ ...result[0], projectName: userProject[0].projectName });
}

// find the project only if it belongs to the signed-in user
async function ownedProject(projectId: string) {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!email || !projectId) return null;

  const rows = await db.select().from(projects)
    .where(and(eq(projects.projectId, projectId), eq(projects.userEmail, email)));
  return rows[0] ?? null;
}

// RESTORE
export async function PATCH(req: NextRequest) {
  const { projectId } = await req.json();
  if (!await ownedProject(projectId)) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  await db.update(projects).set({ isDeleted: false }).where(eq(projects.projectId, projectId));
  return NextResponse.json({ success: true });
}

// ARCHIVE, or PERMANENT DELETE when permanent is true
export async function DELETE(req: NextRequest) {
  const { projectId, permanent } = await req.json();
  const project = await ownedProject(projectId);
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  if (!permanent) {
    await db.update(projects).set({ isDeleted: true }).where(eq(projects.projectId, projectId));
  } else {
    if (!project.isDeleted) {
      return NextResponse.json({ error: 'Archive it first' }, { status: 400 });
    }
    // whiteboard row first, because it references the project
    await db.delete(WhiteboardData).where(eq(WhiteboardData.projectId, projectId));
    await db.delete(projects).where(eq(projects.projectId, projectId));
  }

  return NextResponse.json({ success: true });
}
