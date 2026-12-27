"use client"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenuButton,
} from "@/components/ui/sidebar"
import { useUser } from "@clerk/nextjs"
import { Archive, LayoutGrid, Settings, Sparkles, Users } from "lucide-react"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation";
import CreateNewBoardDialog from "./CreateNewBoardDialog"
import { useContext } from "react"
import { UserDetailContext } from "@/context/UserDetailContext"
import { Plus_Jakarta_Sans } from "next/font/google"

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });

const navClass = (active: boolean) =>
    `h-11 cursor-pointer gap-3 rounded-xl px-3 text-sm transition-colors [&>svg]:size-[18px] ${active
        ? "!bg-blue-50 !font-semibold !text-blue-700"
        : "font-medium text-slate-600 hover:!bg-slate-100 hover:!text-slate-900"}`;

const labelClass = "px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400";

export function AppSidebar() {
    const path = usePathname();
    const {user} = useUser();
    const router = useRouter();
    const {userDetail, setUserDetail} = useContext(UserDetailContext);
    const used = userDetail ? 3 - (userDetail.credits ?? 0) : 0;
    return (
        <Sidebar className="border-slate-200/70">
            <SidebarHeader className={`${font.className} bg-white px-5 py-5`}>
                <div className="flex items-center gap-2.5">
                    <Image src="/logo.svg" alt="logo" width={34} height={34} />
                    <h2 className="text-lg font-extrabold tracking-tight text-slate-900">SyncBoard</h2>
                </div>
            </SidebarHeader>
            <SidebarContent className={`${font.className} bg-white px-1`}>
                <SidebarGroup>
                    <CreateNewBoardDialog/>
                </SidebarGroup>
                <SidebarGroup>
                    <SidebarGroupLabel className={labelClass}>My Boards</SidebarGroupLabel>
                    <SidebarMenuButton className={navClass(path === "/dashboard")} isActive={path === "/dashboard"} onClick={()=>router.push("/dashboard")}>
                        <LayoutGrid />
                        <span>All Files</span>
                    </SidebarMenuButton>
                    <SidebarMenuButton className={`mt-1 ${navClass(path === "/dashboard/archived")}`} isActive={path === "/dashboard/archived"} onClick={()=>router.push("/dashboard/archived")}>
                        <Archive />
                        <span>Archived</span>
                    </SidebarMenuButton>
                </SidebarGroup >

                <SidebarGroup>
                    <SidebarGroupLabel className={labelClass}>Others</SidebarGroupLabel>
                    <SidebarMenuButton className={navClass(path === "/ai")} isActive={path === "/ai"}>
                        <Sparkles />
                        <span>AI Helper</span>
                    </SidebarMenuButton>
                    <SidebarMenuButton className={`mt-1 ${navClass(path === "/settings")}`} isActive={path === "/settings"}>
                        <Settings />
                        <span>Settings</span>
                    </SidebarMenuButton>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className={`${font.className} gap-3 bg-white p-3`}>
                <div className="rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4">
                    <h2 className="flex justify-between text-[13px] font-semibold text-slate-800">{used} files created <span className="font-medium text-slate-400">total 3</span></h2>
                    <Progress value={(used / 3) * 100} className="mt-3 h-1.5 [&_[data-slot=progress-indicator]]:bg-blue-600" />
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 p-3">
                    {user?.imageUrl && <Image src={user.imageUrl} alt="User Avatar" width={36} height={36} className="rounded-full ring-2 ring-white"/>}
                    <h2 className="truncate text-sm font-semibold text-slate-800">{user?.firstName} {user?.lastName}</h2>
                </div>
            </SidebarFooter>
        </Sidebar>
    )
}