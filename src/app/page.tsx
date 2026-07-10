import { Suspense } from "react"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import ChatClient from "./ChatClient"
import Sidebar from "@/components/Sidebar"

export default async function Home() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/login")
  }

  // Fetch recent chats for this user
  const chats = await prisma.chat.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, updatedAt: true },
  })

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar - Desktop */}
      <div className="hidden md:flex w-64 flex-col border-r border-border/50 bg-card/30 backdrop-blur-xl">
        <Sidebar chats={chats} user={session.user} />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative z-0 overflow-hidden">
        <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Cortex...</div>}>
          <ChatClient />
        </Suspense>
      </div>
    </div>
  )
}
