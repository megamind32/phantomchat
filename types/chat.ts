export interface Message {
  _id?: string
  sender: "user" | "admin"
  message: string
  timestamp?: Date
}

export interface Chat {
  _id: string
  userId: string
  subject?: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
}
