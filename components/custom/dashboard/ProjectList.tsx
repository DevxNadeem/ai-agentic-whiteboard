"use client";
import { Folder, Loader2, Trash2 } from 'lucide-react';
import Image from 'next/image';
import React, { useEffect, useState } from 'react'
import { Plus_Jakarta_Sans } from 'next/font/google';
import CreateNewBoardDialog from './CreateNewBoardDialog';
import CardLoader from './CardLoader';
import axios from 'axios';
import moment from 'moment';
import Link from 'next/link';
import { toast } from '@/components/ui/toast';

const font = Plus_Jakarta_Sans({ subsets: ['latin'] });

type Project = {
    projectName: string,
    id: number,
    projectId: string,
    previewImage: string,
    updatedAt: string,
    userEmail: string
}

function ProjectList() {
    const [projectList, setProjectList] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        getprojectlist();
    }, [])

    const getprojectlist = async () => {
        try {
            const result = await axios.get('/api/projects');
            setProjectList(result.data);
        } catch (err: any) {
            console.log('failed:', err.response?.status, err.response?.data);
        } finally {
            setLoading(false);
        }
    }

    const deleteProject = async (projectId: string) => {
        setDeletingId(projectId);
        try {
            await axios.delete('/api/projects', { data: { projectId } });
            await getprojectlist();
            toast.add({ type: "success", title: "Move project to Archived!" });
        } catch {
            toast.add({ type: "error", title: "Could not archive project" });
        } finally {
            setDeletingId(null);
        }
    }

    if (loading) return <Loader2 className='mx-auto mt-16 size-8 animate-spin text-blue-600' />;

    return (
        <div className={font.className}>
            {projectList.length === 0 ? (<div className='mt-8 flex flex-col items-center gap-3 rounded-3xl border border-white bg-gradient-to-b from-white to-slate-50 p-12 text-center shadow-xl shadow-slate-900/5 ring-1 ring-slate-900/5'>
                <Image src="/folder.png" alt="folder" width={90} height={90} className='drop-shadow-xl' />
                <h2 className='text-2xl font-extrabold tracking-tight text-slate-900'>No Board Yet</h2>
                <p className='max-w-sm text-sm font-medium text-slate-500'>Create your first board to start brainstorming and planning!</p>
                <CreateNewBoardDialog />
            </div>) : (<div className='mt-10'>
                <div className='flex items-end justify-between border-b border-slate-200/70 pb-4'>
                    <div>
                        <h2 className='text-2xl font-extrabold tracking-tight text-slate-900'>Your boards</h2>
                        <p className='mt-1 text-sm font-medium text-slate-500'>Your ideas, diagrams and notes in one place.</p>
                    </div>
                    <span className='rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700'>
                        {projectList.length} {projectList.length === 1 ? 'board' : 'boards'}
                    </span>
                </div>

                <div className='mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                    {projectList.map((project: Project) => (
                        <div key={project.projectId} className='group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-500/10'>
                            {deletingId === project.projectId && <CardLoader label='Archiving…' />}
                            <Link href={'/workspace/' + project.projectId} className='grid aspect-[16/10] place-items-center overflow-hidden bg-gradient-to-br from-slate-50 to-violet-50/60'>
                                {project.previewImage
                                    ? <Image src={project.previewImage} alt={project.projectName} width={400} height={250} unoptimized className='size-full object-contain p-3 transition duration-300 group-hover:scale-105' />
                                    : <Folder className='size-12 text-violet-300' />}
                            </Link>
                            <div className='flex items-end justify-between gap-3 border-t border-slate-100 p-4'>
                                <div className='min-w-0'>
                                    <h3 className='truncate text-base font-bold tracking-tight text-slate-900'>{project.projectName}</h3>
                                    <p className='mt-1 text-xs font-medium text-slate-500'>
                                        {project.updatedAt ? 'Updated ' + moment(project.updatedAt).fromNow() : 'Not saved yet'}
                                    </p>
                                </div>
                                <button type='button' disabled={deletingId !== null} onClick={() => deleteProject(project.projectId)} aria-label={`Archive ${project.projectName}`} title='Archive board'
                                    className='shrink-0 cursor-pointer rounded-xl border border-slate-200 p-2 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50'>
                                    <Trash2 className='size-4' />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>)}
        </div>
    )
}

export default ProjectList