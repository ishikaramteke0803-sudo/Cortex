import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { streamText } from "ai"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GEMINI_API_KEY || "",
})

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 })
    }

    const { messages, chatId } = await req.json()
    const latestMessage = messages[messages.length - 1]

    let currentChatId = chatId

    // If there is no chatId, we might be starting a new chat
    if (!currentChatId) {
      const newChat = await prisma.chat.create({
        data: {
          userId: session.user.id,
          title: latestMessage.content.substring(0, 50) + "...",
        },
      })
      currentChatId = newChat.id
    }

    // Save the user's message
    await prisma.message.create({
      data: {
        chatId: currentChatId,
        role: "user",
        content: latestMessage.content,
      },
    })

    // Prepare stream
    const result = await streamText({
      model: google("gemini-1.5-pro-latest"),
      system: "You are Cortex, an advanced AI chatbot. You are informative, highly intelligent, and styled with a futuristic, cybernetic tone but remain deeply helpful. Use markdown for the output.",
      messages,
      onFinish: async ({ text }) => {
        // Save the assistant's message once stream finishes
        await prisma.message.create({
          data: {
            chatId: currentChatId,
            role: "assistant",
            content: text,
          },
        })
      },
    })

    // Set custom headers to return the generated chatId to the client
    const res = result as any
    if (res.toDataStreamResponse) {
      return res.toDataStreamResponse({ headers: { "x-chat-id": currentChatId } })
    }
    return res.toTextStreamResponse({ headers: { "x-chat-id": currentChatId } })
  } catch (error) {
    console.error("Chat API Error:", error)
    return new Response("Internal Server Error", { status: 500 })
  }
}
