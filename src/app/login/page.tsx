"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { BrainCircuit, Loader2 } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      })

      if (result?.error) {
        setError("Invalid email or password. Note: entering any unregistered email & password will auto-sign you up for this demo.")
      } else {
        router.push("/")
        router.refresh()
      }
    } catch (err) {
      setError("An unexpected error occurred.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center relative overflow-hidden bg-background">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-glow rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-glow rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-pulse-slow" style={{ animationDelay: "1s" }}></div>

      <div className="z-10 w-full max-w-md p-8 rounded-2xl bg-card/80 backdrop-blur-xl border border-border/50 glow-blue transition-all duration-500">
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 mb-4 rounded-xl bg-background border border-border glow-purple">
            <BrainCircuit className="w-8 h-8 text-accent text-glow-purple" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Welcome to Cortex</h1>
          <p className="text-foreground/60 text-center">Sign in to continue to your AI workspace.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80">Email Context</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all duration-200 placeholder:text-foreground/30"
              placeholder="you@example.com"
              required
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground/80">Access Token (Password)</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all duration-200 placeholder:text-foreground/30"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 flex items-center justify-center rounded-xl bg-white text-black font-semibold hover:bg-gray-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-2 glow-blue"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Initialize Session"
            )}
          </button>
        </form>
        
        <p className="mt-8 text-center text-sm text-foreground/40">
          For this demo, entering any new credentials will automatically create an account if it doesn't exist.
        </p>
      </div>
    </div>
  )
}
