"use client"

import { useChat } from "@ai-sdk/react"
import { useEffect, useRef, useState } from "react"
import { Send, Bot, User, Loader2 } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

interface ChatClientProps {
  initialChatId?: string
  initialMessages?: any[]
}

export default function ChatClient({ initialChatId, initialMessages = [] }: ChatClientProps) {
  const [chatId, setChatId] = useState<string | undefined>(initialChatId)
  const [input, setInput] = useState("")
  
  const { messages, status, error, sendMessage } = useChat({
    id: chatId,
    initialMessages,
    body: { chatId },
    onResponse: (response: any) => {
      const id = response?.headers?.get("x-chat-id")
      if (id && !chatId) setChatId(id)
    }
  } as any)

  const isLoading = status !== 'ready' && status !== 'error'

  const handleInputChange = (e: any) => {
    setInput(e.target.value)
  }

  const handleSubmit = (e?: any) => {
    e?.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ role: "user", content: input } as any)
    setInput("")
  }

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto"
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 200)}px`
    }
  }, [input])

  return (
    <div className="flex flex-col h-full bg-background relative selection:bg-primary/30">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto pb-32">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center p-8 animate-in fade-in duration-1000">
            <div className="w-20 h-20 mb-6 rounded-full bg-accent/10 flex items-center justify-center border border-accent/20 glow-purple">
              <Bot className="w-10 h-10 text-accent" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Welcome to Cortex. <br /><span className="text-foreground/50 text-2xl">How can I help you?</span></h2>
            <p className="text-foreground/40 max-w-md mt-4">Initialize a query to begin processing. The system is ready.</p>
          </div>
        ) : (
          <div className="w-full max-w-3xl mx-auto px-4 py-8 space-y-8">
            {messages.map((message: any) => (
              <div 
                key={message.id} 
                className={`flex gap-4 p-6 rounded-2xl animate-in slide-in-from-bottom-2 duration-300 ${
                  message.role === "assistant" 
                    ? "bg-card/40 border border-border/50 text-white" 
                    : "bg-transparent flex-row-reverse"
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  message.role === "assistant" 
                    ? "bg-accent/20 border border-accent/40 text-accent shadow-[0_0_10px_rgba(139,92,246,0.3)]" 
                    : "bg-primary/20 border border-primary/40 text-primary shadow-[0_0_10px_rgba(59,130,246,0.3)]"
                }`}>
                  {message.role === "assistant" ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>
                
                <div className={`flex-1 prose prose-invert max-w-none ${message.role === "user" ? "text-right" : ""}`}>
                  {message.role === "assistant" ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  ) : (
                    <div className="inline-block bg-primary/10 text-primary-foreground border border-primary/20 rounded-2xl px-5 py-3 text-left glow-blue">
                      {message.content}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex gap-4 p-6 rounded-2xl bg-card/40 border border-border/50 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(139,92,246,0.3)]">
                  <Loader2 className="w-4 h-4 text-accent animate-spin" />
                </div>
                <div className="flex-1 flex items-center">
                  <span className="text-foreground/50 text-sm italic">Processing output...</span>
                </div>
              </div>
            )}
            
            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                An error occurred: {error.message}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="absolute w-full bottom-0 bg-gradient-to-t from-background via-background to-transparent pt-10 pb-6 px-4">
        <div className="max-w-3xl mx-auto">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSubmit(e); }}
            className="flex items-end gap-2 p-2 bg-card/80 backdrop-blur-xl border border-border rounded-2xl shadow-lg transition-all focus-within:border-primary/50 focus-within:glow-blue"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={onKeyDown}
              placeholder="Message Cortex..."
              className="flex-1 max-h-48 min-h-[44px] bg-transparent border-0 focus:ring-0 resize-none p-3 outline-none text-white placeholder:text-foreground/30 leading-relaxed"
              rows={1}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-3 bg-primary text-white rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary transition-all self-end shrink-0 shadow-[0_0_15px_rgba(59,130,246,0.5)] mb-0.5"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <div className="text-center mt-3 text-xs text-foreground/40 font-medium">
            Cortex AI processing model. Confidential connection.
          </div>
        </div>
      </div>
    </div>
  )
}
