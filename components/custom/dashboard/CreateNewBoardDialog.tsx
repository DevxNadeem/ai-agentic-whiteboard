import React, { useContext, useState } from 'react'
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Loader2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/toast'
import axios from 'axios'
import { useRouter } from 'next/navigation'
import { UserDetailContext } from '@/context/UserDetailContext'

function CreateNewBoardDialog() {
    const [WorkspaceName, setWorkspaceName] = useState('');
    const [Loading ,setLoading] = useState(false);
    const [dialog ,setdialog] =useState(false);
    const router = useRouter();
    const { setUserDetail } = useContext(UserDetailContext);

    const handlecreateBoard = async()=>{
        if(WorkspaceName.trim() === '' || WorkspaceName.length > 30){
            toast.add({
                type: 'error',
                title: 'Invalid Workspace Name',
                description: 'Workspace name cannot be empty or exceed 30 characters.',
            }); 
            return ;
        }

        setLoading(true);
        const projectId = crypto.randomUUID();
        try {
            const result = await axios.post('/api/projects', {
                projectName: WorkspaceName,
                projectId: projectId
            });
            console.log(result.data);
            setUserDetail((prev: any) => prev && { ...prev, credits: prev.credits - 1 });
            toast.add({
                type:"success" , 
                title: "New Workspace created"
            });
            setdialog(false);
            router.push("/workspace/" + projectId);
        } catch (err: any) {
            toast.add({
                type: 'error',
                title: err.response?.data?.error ?? 'Could not create workspace',
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={dialog} onOpenChange={setdialog}>
            <DialogTrigger>
                <Button className="w-full">
                    <Plus /> Create New Board
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className='text-lg font-bold'>WhiteBoard Workspace Name</DialogTitle>
                </DialogHeader>
                <div>
                    <label className='text-gray-500'>Enter Whiteboard Workspace Name</label>
                    <Input placeholder='Workspace Name...' className='mt-1' onChange={(e)=>setWorkspaceName(e.target.value)}/>
                </div>
                <DialogFooter>
                    <DialogClose>
                        <Button variant='outline'>Cancel</Button>
                    </DialogClose>
                    <Button disabled={WorkspaceName?.length == 0 || Loading} onClick={handlecreateBoard}>{Loading && <Loader2 className='animate-spin'/>}Create</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default CreateNewBoardDialog