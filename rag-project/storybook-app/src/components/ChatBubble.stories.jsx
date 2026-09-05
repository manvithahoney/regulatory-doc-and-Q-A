import ChatBubble from "./ChatBubble";

export default {
  title: "Chat/ChatBubble",
  component: ChatBubble,
  parameters: { layout: "padded" },
};

export const UserMessage = {
  args: {
    role: "user",
    segments: [{ type: "text", text: "What's the fuel spillage limit during a rollover test?" }],
  },
};

export const AssistantPlain = {
  args: {
    role: "assistant",
    segments: [{ type: "text", text: "Fuel spillage during a rollover test must not exceed 142 g in the first 5 minutes at each 90° increment." }],
  },
};

export const AssistantWithCitation = {
  args: {
    role: "assistant",
    segments: [
      { type: "text", text: "Fuel spillage during a rollover test must not exceed 142 g in the first 5 minutes at each 90° increment " },
      { type: "citation", clauseId: "S5.6", page: 1, chunkId: "c006" },
      { type: "text", text: ". After that, spillage in any 1-minute interval must stay under 28 g " },
      { type: "citation", clauseId: "S5.6", page: 1, chunkId: "c006" },
      { type: "text", text: "." },
    ],
  },
};

export const Streaming = {
  args: {
    role: "assistant",
    isStreaming: true,
    segments: [{ type: "text", text: "Checking the rear-impact barrier speed requirements" }],
  },
};
