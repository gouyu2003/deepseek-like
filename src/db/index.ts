import { and, eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { chatsTable, messagesTable } from "./schema";

const client = postgres(process.env.DATABASE_URL!);
const db = drizzle({ client });

//chats
export const createChat = async (
  title: string,
  userId: string,
  model: string
) => {
  try {
    const [newChat] = await db
      .insert(chatsTable)
      .values({
        title,
        userId,
        model,
      })
      .returning();
    return newChat;
  } catch (err) {
    console.log("error creating chat", err);
    return null;
  }
};

export const updateChatModel = async (chatId: number, model: string) => {
  try {
    await db
      .update(chatsTable)
      .set({ model })
      .where(eq(chatsTable.id, chatId));
  } catch (err) {
    console.log("error updating chat model", err);
  }
};


export const getChat = async (chatId: number, userId: string) => {
  try {
    const chat = await db
      .select()
      .from(chatsTable)
      .where(and(eq(chatsTable.id, chatId), eq(chatsTable.userId, userId)));
    if (chat.length === 0) {
      return null;
    }
    return chat[0];
  } catch (err) {
    console.log("error getting chat", err);
    return null;
  }
};

export const getChats = async (userId: string) => {
  try {
    const chats = await db
      .select()
      .from(chatsTable)
      .where(eq(chatsTable.userId, userId))
      .orderBy(desc(chatsTable.id));
    return chats;
  } catch (error) {
    console.log("error getting chats", error);
    return null;
  }
};

//messages
export const createMessage = async (
  chat_id: number,
  content: string,
  role: string
) => {
  try {
    const [newMessage] = await db
      .insert(messagesTable)
      .values({
        content: content,
        chatId: chat_id,
        role: role,
      })
      .returning();
    return newMessage;
  } catch (error) {
    console.log("error creating message", error);
    return null;
  }
};

export const getMessagesByChatId = async (chatId: number) => {
  try {
    const messages = await db
      .select()
      .from(messagesTable)
      .where(eq(messagesTable.chatId, chatId));
    return messages;
  } catch (error) {
    console.log("error getting messages", error);
    return null;
  }
};
