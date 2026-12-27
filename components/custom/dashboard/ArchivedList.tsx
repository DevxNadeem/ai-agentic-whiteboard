"use client";
import { Archive, Folder, Loader2, RotateCcw, Trash2 } from 'lucide-react';
import Image from 'next/image';
import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { toast } from '@/components/ui/toast';
import CardLoader from './CardLoader';

type Project = { projectId: string, projectName: string, previewImage: string }

function ArchivedList() {
    const [list, setList] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState<{ id: string, label: string } | null>(null);

    useEffect(() => {
        getArchived();
    }, [])

    const getArchived = async () => {
        try {
            const result = await axios.get('/api/projects?archived=true');
            setList(result.data);
        } catch {
            toast.add({ type: "error", title: "Could not load archived work" });
        } finally {
            setLoading(false);
        }
    }

    const restoreProject = async (projectId: string) => {
        setBusy({ id: projectId, label: 'Restoring…' });
        try {
            await axios.patch('/api/projects', { projectId });
            await getArchived();
            toast.add({ type: "success", title: "Restored" });
        } catch {
            toast.add({ type: "error", title: "Could not restore" });
        } finally {
            setBusy(null);
        }
    }

    const deleteForever = async (projectId: string) => {
        if (!window.confirm('Permanently delete? This cannot be undone.')) return;
        setBusy({ id: projectId, label: 'Deleting…' });
        try {
            await axios.delete('/api/projects', { data: { projectId, permanent: true } });
            await getArchived();
            toast.add({ type: "success", title: "Permanently deleted" });
        } catch {
            toast.add({ type: "error", title: "Could not delete" });
        } finally {
            setBusy(null);
        }
    }

    if (loading) return <Loader2 className='mx-auto mt-16 size-8 animate-spin text-blue-600' />;

    if (list.length === 0) return (
        <div className='mt-10 flex flex-col items-center gap-2 rounded-3xl border border-slate-200 bg-white p-12 text-center'>
            <Archive className='size-10 text-slate-300' />
            <h2 className='text-xl font-bold text-slate-900'>No archived work</h2>
            <p className='text-sm text-slate-500'>Boards you archive will show up here.</p>
        </div>
    );

    return (
        <div className='mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {list.map((project) => (
                <div key={project.projectId} className='relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>
                    {busy?.id === project.projectId && <CardLoader label={busy.label} />}
                    <div className='grid aspect-[16/10] place-items-center overflow-hidden bg-slate-50'>
                        {project.previewImage
                            ? <Image src={project.previewImage} alt={project.projectName} width={400} height={250} unoptimized className='size-full object-contain p-3' />
                            : <Folder className='size-12 text-slate-300' />}
                    </div>
                    <div className='border-t border-slate-100 p-4'>
                        <h3 className='truncate font-bold text-slate-900'>{project.projectName}</h3>
                        <div className='mt-3 flex gap-2'>
                            <button type='button' disabled={busy !== null} onClick={() => restoreProject(project.projectId)}
                                className='flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 p-2 text-sm font-semibold hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50'>
                                <RotateCcw className='size-4' /> Restore
                            </button>
                            <button type='button' disabled={busy !== null} onClick={() => deleteForever(project.projectId)}
                                className='flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-red-200 p-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50'>
                                <Trash2 className='size-4' /> Delete
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default ArchivedList