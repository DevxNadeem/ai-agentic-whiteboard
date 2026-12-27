import { db, projects, WhiteboardData } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const { projectId, elements, files, appState, base64ImagePreview } = await req.json();
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if (!email) {
        return NextResponse.json("unauthorized user", { status: 401 });
    }
    if (!projectId) {
        return NextResponse.json({ message: "project information missing" }, { status: 400 });
    }
    try {
        const owned = await db.select().from(projects)
            .where(and(eq(projects.projectId, projectId), eq(projects.userEmail, email)));
        if (owned.length === 0) {
            return NextResponse.json({ error: "Project not found" }, { status: 404 });
        }

        const result = await db.insert(WhiteboardData).values({
            projectId: projectId,
            elements: elements,
            appState: appState,
            files: files,
            previewImage: base64ImagePreview
        }).onConflictDoUpdate({
            target: WhiteboardData.projectId,
            set: {
                elements: elements,
                appState: appState,
                files: files,
                previewImage: base64ImagePreview,
                updatedAt: new Date()
            }
        });

        return NextResponse.json(result);
    } catch (error) {
        console.log('save failed:', error);
        return NextResponse.json({ error: "Could not save" }, { status: 500 });
    }
}