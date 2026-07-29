import { useMemo } from "react";
import { useChat as useAiChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  type InferUITools,
  lastAssistantMessageIsCompleteWithToolCalls,
  type LanguageModelUsage,
  type UIMessage,
} from "ai";
import { type ModeType, type SupportedChatModelId, type ToolContracts } from "@meowcode/shared";
import { apiClient } from "../lib/api-client";
import { getAuth } from "../lib/auth";
import { executeLocalTool } from "../lib/local-tools";
import type { FileAttachment, ResolvedAttachment } from "../lib/file-reader";
import { resolveAttachment } from "../lib/file-reader";

export type ChatMessageMetadata = {
  mode?: ModeType;
  model?: SupportedChatModelId | string;
  durationMs?: number;
  usage?: LanguageModelUsage;
  attachments?: { name: string; kind: string }[];
};

type ChatTools = {
  [Name in keyof InferUITools<ToolContracts>]: {
    input: InferUITools<ToolContracts>[Name]["input"];
    output: unknown;
  };
};

export type Message = UIMessage<ChatMessageMetadata, never, ChatTools>;

/**
 * Build the user message text with attachment context prepended.
 * For text/PDF files, the content is inlined as context.
 * For images, we note them but the actual data goes via parts.
 */
async function buildMessageWithAttachments(
  userText: string,
  attachments: FileAttachment[],
): Promise<{ text: string; resolvedAttachments: ResolvedAttachment[] }> {
  if (attachments.length === 0) {
    return { text: userText, resolvedAttachments: [] };
  }

  const resolved = await Promise.all(
    attachments.map((a) => resolveAttachment(a)),
  );

  const contextParts: string[] = [];

  for (const a of resolved) {
    if (a.kind === "text") {
      contextParts.push(
        `<attached_file name="${a.name}">\n${a.content}\n</attached_file>`,
      );
    } else if (a.kind === "pdf") {
      // PDF content as base64 — prepend as context note
      contextParts.push(
        `<attached_file name="${a.name}" type="pdf">\n[PDF content attached — ${a.name}, ${(a.sizeBytes / 1024).toFixed(0)}KB]\n</attached_file>`,
      );
    } else if (a.kind === "image") {
      contextParts.push(
        `<attached_file name="${a.name}" type="image">\n[Image attached — ${a.name}, ${(a.sizeBytes / 1024).toFixed(0)}KB]\n</attached_file>`,
      );
    }
  }

  const fullText = contextParts.length > 0
    ? `${contextParts.join("\n\n")}\n\n${userText}`
    : userText;

  return { text: fullText, resolvedAttachments: resolved };
}

export function useChat(sessionId: string, initialMessages: Message[]) {
  const transport = useMemo(() => {
    return new DefaultChatTransport<Message>({
      api: apiClient.chat.$url().toString(),
      headers() {
        const auth = getAuth();
        return auth ? { Authorization: `Bearer ${auth.token}` } : new Headers();
      },
      prepareSendMessagesRequest({ messages }) {
        const message = messages[messages.length - 1];
        if (!message) throw new Error("No message to send");

        const metadata = messages.findLast(
          (m) => m.metadata?.mode && m.metadata?.model,
        )?.metadata;
        const previousMessage = messages[messages.length - 2];
        const requestMessages =
          message.role === "assistant" && previousMessage?.role === "user"
            ? [previousMessage, message]
            : [message];

        return {
          body: {
            id: sessionId,
            messages: requestMessages,
            mode: message.metadata?.mode ?? metadata?.mode,
            model: message.metadata?.model ?? metadata?.model,
          },
        }
      }
    });
  }, [sessionId]);

  const chat = useAiChat<Message>({
    id: sessionId,
    messages: initialMessages,
    transport,
    onToolCall({ toolCall }) {
      const mode = chat.messages.at(-1)?.metadata?.mode ?? "BUILD";

      void executeLocalTool(toolCall.toolName, toolCall.input, mode)
        .then((output) =>
          chat.addToolOutput({
            tool: toolCall.toolName as keyof ChatTools,
            toolCallId: toolCall.toolCallId,
            output,
          }),
        )
        .catch((error) =>
          chat.addToolOutput({
            tool: toolCall.toolName as keyof ChatTools,
            toolCallId: toolCall.toolCallId,
            state: "output-error",
            errorText: error instanceof Error ? error.message : String(error),
          }),
        );
    },
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
  });

  return {
    messages: chat.messages,
    status: chat.status,
    error: chat.error,
    submit: async (params: {
      userText: string;
      mode: ModeType;
      model: SupportedChatModelId;
      attachments?: FileAttachment[];
    }) => {
      const { text } = await buildMessageWithAttachments(
        params.userText,
        params.attachments ?? [],
      );

      return chat.sendMessage({
        text,
        metadata: {
          mode: params.mode,
          model: params.model,
          ...(params.attachments && params.attachments.length > 0
            ? {
                attachments: params.attachments.map((a) => ({
                  name: a.name,
                  kind: a.kind,
                })),
              }
            : {}),
        },
      });
    },
    abort: chat.stop,
    interrupt: chat.stop,
  };
};
