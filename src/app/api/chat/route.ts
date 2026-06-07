import { convertToModelMessages, streamText, UIMessage } from "ai";
import { createDeepSeek } from "@ai-sdk/deepseek";
import { auth } from "@clerk/nextjs/server";
import { createMessage, updateChatModel } from "@/db";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;
const deepseek = createDeepSeek({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: process.env.BASE_URL,
});
export async function POST(req: Request) {
  const {
    messages,
    model,
    chat_id,
    chat_user_id,
  }: {
    messages: UIMessage[];
    model: string;
    chat_id: string | number;
    chat_user_id: string;
  } = await req.json();
  const { userId } = await auth();
  if (!userId || userId !== chat_user_id) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
    });
  }
  // 存入用户消息
  const lastMessage = messages[messages.length - 1];
  const userContent =
    lastMessage.parts
      ?.filter((part) => part.type === "text")
      .map((part) => part.text)
      .join("") || "";
  await createMessage(Number(chat_id), userContent, lastMessage.role);
  if (model) {
    await updateChatModel(Number(chat_id), model);
  }

  const result = streamText({
    model: deepseek(model || "deepseek-v3"),
    system: "You are a helpful assistant.",
    messages: await convertToModelMessages(messages),
    onFinish: async (result) => {
      await createMessage(Number(chat_id), result.text, "assistant");
    },
  });

  return result.toUIMessageStreamResponse();
}
