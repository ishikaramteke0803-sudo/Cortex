import { Suspense } from "react"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import ChatClient from "@/app/ChatClient"
import Sidebar from "@/components/Sidebar"

export default async function ChatPage({ params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect("/login")
  }

  // Await params per Next.js 15+ or 14 app router standards
  // For standard App router: params can technically be async in Next.15, but Next.14 it is sync. Let's just destructure safely.
  const resolvedParams = await Promise.resolve(params);
  
  const [chats, currentChat] = await Promise.all([
    prisma.chat.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, updatedAt: true },
    }),
    prisma.chat.findUnique({
      where: { 
        id: resolvedParams.id,
        userId: session.user.id // Security measure
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" }
        } // Load messages natively
      }
    })
  ])

  if (!currentChat) {
    redirect("/")
  }

  const initialMessages = currentChat.messages.map(msg => ({
    id: msg.id,
    role: msg.role as 'system' | 'user' | 'assistant' | 'data',
    content: msg.content
  }))

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="hidden md:flex w-64 flex-col border-r border-border/50 bg-card/30 backdrop-blur-xl">
        <Sidebar chats={chats} user={session.user} />
      </div>

      <div className="flex-1 flex flex-col relative z-0 overflow-hidden">
        <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading Conversation...</div>}>
          <ChatClient initialChatId={currentChat.id} initialMessages={initialMessages} />
        </Suspense>
      </div>
    </div>
  )
}
