export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface ConversationState {
  messages: Message[];
  stage: "greeting" | "faq" | "appointment" | "lead" | "escalated";
  leadData: Partial<LeadData>;
  appointmentData: Partial<AppointmentData>;
  lastActivity: number;
}

export interface LeadData {
  name: string;
  email: string;
  phone: string;
  requirement: string;
}

export interface AppointmentData {
  name: string;
  date: string;
  time: string;
  purpose: string;
}

// Global cache — persists across requests in the same serverless instance
// For production use Vercel KV or Redis
const globalCache = global as typeof global & {
  conversations?: Map<string, ConversationState>;
};
if (!globalCache.conversations) {
  globalCache.conversations = new Map<string, ConversationState>();
}
const conversations = globalCache.conversations;

const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

export function getConversation(phone: string): ConversationState {
  const existing = conversations.get(phone);
  if (existing && Date.now() - existing.lastActivity < SESSION_TIMEOUT) {
    return existing;
  }
  const fresh: ConversationState = {
    messages: [],
    stage: "greeting",
    leadData: {},
    appointmentData: {},
    lastActivity: Date.now(),
  };
  conversations.set(phone, fresh);
  return fresh;
}

export function updateConversation(phone: string, state: Partial<ConversationState>) {
  const current = getConversation(phone);
  conversations.set(phone, {
    ...current,
    ...state,
    lastActivity: Date.now(),
  });
}

export function addMessage(phone: string, role: "user" | "assistant", content: string) {
  const conv = getConversation(phone);
  conv.messages.push({ role, content });
  if (conv.messages.length > 20) conv.messages = conv.messages.slice(-20);
  conv.lastActivity = Date.now();
  conversations.set(phone, conv);
}
