export function getUserId(): string {
  if (typeof window === "undefined") return "temp-user-id"

  let userId = localStorage.getItem("chat-user-id")
  if (!userId) {
    userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem("chat-user-id", userId)
  }
  return userId
}
