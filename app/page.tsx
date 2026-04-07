"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Send, Minus, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { chatAPI } from "@/lib/chat-api"
import type { Chat, Message } from "@/types/chat"
import { getUserId } from "@/lib/utils/user"

export default function ChatInterface() {
  const [message, setMessage] = useState("")
  const [chat, setChat] = useState<Chat | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const userId = getUserId()

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Function to refresh messages
  const refreshMessages = async () => {
    if (!chat) return
    
    try {
      const updatedChat = await chatAPI.getChat(chat._id)
      if (updatedChat && updatedChat.messages.length !== messages.length) {
        // Remove "Phantom:" prefix from user messages for display
        const messagesForDisplay = updatedChat.messages.map(msg => ({
          ...msg,
          message: msg.sender === "user" && msg.message.startsWith("Phantom: ") 
            ? msg.message.replace("Phantom: ", "") 
            : msg.message
        }))
        
        setMessages(messagesForDisplay)
        setChat(updatedChat)
      }
    } catch (err) {
      console.error("Failed to refresh messages:", err)
      // Don't show error for background refresh failures
    }
  }

  // Set up auto-refresh interval
  useEffect(() => {
    if (chat) {
      intervalRef.current = setInterval(refreshMessages, 5000) // Refresh every 5 seconds
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [chat, messages.length]) // Re-setup interval when chat changes

  // Load existing chat for this user
  useEffect(() => {
    const loadExistingChat = async () => {
      try {
        setIsLoading(true)
        const chats = await chatAPI.getChats(userId)
        if (chats.length > 0) {
          const latestChat = chats[0] // Get the most recent chat
          setChat(latestChat)
          
          // Remove "Phantom:" prefix from user messages for display
          const messagesForDisplay = latestChat.messages.map(msg => ({
            ...msg,
            message: msg.sender === "user" && msg.message.startsWith("Phantom: ") 
              ? msg.message.replace("Phantom: ", "") 
              : msg.message
          }))
          
          setMessages(messagesForDisplay)
        } else {
          // No existing chat, show welcome message
          setMessages([
            {
              sender: "admin",
              message:
                "Hi there! I hope you are doing well. I'm Sarah, your friendly assistant! Feel free to ask me anything—the more detailed you ask questions the better I can assist.",
              timestamp: new Date(),
            },
          ])
        }
      } catch (err) {
        console.error("Failed to load chat:", err)
        setError("Failed to load chat history")
        // Show welcome message even if loading fails
        setMessages([
          {
            sender: "admin",
            message:
              "Hi there! I hope you are doing well. I'm Sarah, your friendly assistant! Feel free to ask me anything—the more detailed you ask questions the better I can assist.",
            timestamp: new Date(),
          },
        ])
      } finally {
        setIsLoading(false)
      }
    }

    loadExistingChat()
  }, [userId])

  // Cleanup interval on component unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [message])

  const handleSendMessage = async () => {
    if (!message.trim() || isSending) return

    const userMessage = message.trim()
    const messageForAPI = `Phantom: ${userMessage}` // Add "Phantom:" prefix for API
    setMessage("")
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
    }
    setIsSending(true)
    setError(null)

    // Add user message to UI immediately (without "Phantom:" prefix)
    const newUserMessage: Message = {
      sender: "user",
      message: userMessage, // Display original message without prefix
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, newUserMessage])

    try {
      let updatedChat: Chat

      if (!chat) {
        // Create new chat - send message with "Phantom:" prefix to API
        updatedChat = await chatAPI.createChat(userId, messageForAPI, "Support Chat")
        setChat(updatedChat)
      } else {
        // Add message to existing chat - send with "Phantom:" prefix to API
        updatedChat = await chatAPI.addMessage(chat._id, "user", messageForAPI)
      }

      // Update messages but remove "Phantom:" prefix from display
      const messagesForDisplay = updatedChat.messages.map(msg => ({
        ...msg,
        message: msg.sender === "user" && msg.message.startsWith("Phantom: ") 
          ? msg.message.replace("Phantom: ", "") 
          : msg.message
      }))
      
      setMessages(messagesForDisplay)
    } catch (err) {
      console.error("Failed to send message:", err)
      setError("Failed to send message. Please try again.")
      // Remove the user message from UI if sending failed
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setIsSending(false)
    }
  }

  const formatTime = (timestamp?: Date) => {
    if (!timestamp) return ""
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  if (isLoading) {
    return (
      <div className="w-screen h-screen bg-white">
        <div className="flex items-center justify-center h-full bg-gray-900">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        </div>
      </div>
    )
  }

  return (
    <div className="w-screen h-screen bg-white flex flex-col">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 text-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            </div>
          </div>
          <span className="text-lg font-medium">Sarah</span>
        </div>
        <div className="flex items-center gap-4">
          <Minus className="w-5 h-5 text-gray-400" />
          <X className="w-5 h-5 text-gray-400" />
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-gray-900 px-4 py-6 overflow-y-auto">
        {/* Today Divider */}
        <div className="text-center text-gray-400 text-sm mb-6">Today</div>

        {/* Messages */}
        {messages.map((msg, index) => (
          <div
            key={msg._id || index}
            className={`flex items-start gap-3 mb-4 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
          >
            {msg.sender === "admin" && (
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-purple-500 rounded-full"></div>
                </div>
              </div>
            )}
            <div
              className={`rounded-2xl px-4 py-3 max-w-xs ${
                msg.sender === "user"
                  ? "bg-blue-600 text-white rounded-tr-md ml-auto"
                  : "bg-gray-800 text-white rounded-tl-md"
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
              {msg.timestamp && <p className="text-xs text-gray-400 mt-1">{formatTime(msg.timestamp)}</p>}
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isSending && (
          <div className="flex items-start gap-3 mb-4">
            <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
              <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center">
                <div className="w-2.5 h-2.5 bg-purple-500 rounded-full"></div>
              </div>
            </div>
            <div className="bg-gray-800 rounded-2xl rounded-tl-md px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && <div className="text-center text-red-400 text-sm mb-4">{error}</div>}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-gray-900 px-4 py-4">
        <div className="flex items-end gap-3">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message..."
              disabled={isSending}
              rows={1}
              className="bg-gray-800 border-gray-700 text-white placeholder-gray-400 rounded-2xl px-4 py-2 pr-12 resize-none min-h-[44px] max-h-[120px] overflow-y-auto"
            />
            <Button
              type="button"
              onClick={handleSendMessage}
              size="sm"
              disabled={!message.trim() || isSending}
              className="absolute right-2 bottom-2 bg-gray-600 hover:bg-gray-500 disabled:bg-gray-700 rounded-full w-8 h-8 p-0"
            >
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-900 text-center py-3">
        <p className="text-gray-400 text-xs">
          AI Agent powered by <span className="font-semibold">ada</span>
        </p>
      </div>
    </div>
  )
}
