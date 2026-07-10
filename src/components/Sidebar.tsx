"use client"

import { BrainCircuit, MessageSquare, Plus, LogOut, Trash2 } from "lucide-react"
import { signOut } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"

type Chat = {
  id: string
  title: string
  updatedAt: Date
}

export default function Sidebar({ chats, user }: { chats: Chat[], user: any }) {
  const pathname = usePathname()

  return (
    <div className="flex bg-card/10 flex-col h-full overflow-hidden">
      {/* Brand */}
      <div className="p-4 border-b border-border/30">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-background border border-border glow-blue">
            <BrainCircuit className="w-6 h-6 text-primary text-glow-blue" />
          </div>
          <span className="text-xl font-bold tracking-wider text-white">CORTEX</span>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <Link 
          href="/"
          className="flex items-center gap-2 w-full py-3 px-4 rounded-xl border border-primary/30 bg-primary/10 hover:bg-primary/20 text-primary transition-all duration-300 font-medium glow-blue"
        >
          <Plus className="w-5 h-5" />
          <span>New Chat</span>
        </Link>
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
        <div className="text-xs font-semibold text-foreground/40 uppercase tracking-wider mb-2 px-2">History</div>
        {chats.map((chat) => {
          const isActive = pathname === `/chat/${chat.id}`
          return (
            <Link
              key={chat.id}
              href={`/chat/${chat.id}`}
              className={`group flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
                isActive 
                ? "bg-accent/20 text-white border border-accent/30 glow-purple" 
                : "text-foreground/70 hover:bg-card/40 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? "text-accent" : "text-foreground/50"}`} />
                <span className="truncate text-sm">{chat.title}</span>
              </div>
            </Link>
          )
        })}
      </div>

      {/* User Area */}
      <div className="p-4 border-t border-border/30 bg-background/50 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center shrink-0">
              <span className="text-sm font-medium text-accent">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
            </div>
            <span className="truncate text-sm font-medium text-white">{user?.name || user?.email}</span>
          </div>
          <button 
            onClick={() => signOut()}
            className="p-2 text-foreground/50 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
