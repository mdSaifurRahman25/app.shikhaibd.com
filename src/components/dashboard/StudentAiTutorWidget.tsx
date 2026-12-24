"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ImagePlus,
  Loader2,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { api } from "@/lib/api";

function renderInlineMarkdown(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key++} className="font-semibold text-[#16181D]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key++} className="italic text-[#44403C]">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key++}
          className="rounded bg-[#F2EFE9] px-1 py-0.5 font-mono text-[11px] text-[#166534]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function FormattedAiMessage({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (/^#{1,3}\s+/.test(line)) {
          return (
            <p key={idx} className="pt-1 font-bold text-[#166534]">
              {renderInlineMarkdown(line.replace(/^#{1,3}\s+/, ""))}
            </p>
          );
        }

        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B6B44]" />
              <span className="flex-1">
                {renderInlineMarkdown(line.replace(/^[-*•]\s+/, ""))}
              </span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

interface TutorCourseOption {
  _id: string;
  title: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imageUrl?: string;
  needsHumanFollowUp?: boolean;
}

interface StudentAiTutorWidgetProps {
  academyName: string;
  courses: TutorCourseOption[];
  defaultCourseId?: string;
}

export default function StudentAiTutorWidget({
  academyName,
  courses,
  defaultCourseId,
}: StudentAiTutorWidgetProps) {
  const [open, setOpen] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState(
    defaultCourseId || courses[0]?._id || ""
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Assalamu Alaikum! I'm your ${academyName} AI Study Tutor. Ask any topic question in Bangla or English, or upload a photo of a math/science problem and I'll explain it step-by-step.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [sending, setSending] = useState(false);
  const [remainingToday, setRemainingToday] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedCourseId && (defaultCourseId || courses[0]?._id)) {
      setSelectedCourseId(defaultCourseId || courses[0]?._id || "");
    }
  }, [courses, defaultCourseId, selectedCourseId]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const handleUploadPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-img-${Date.now()}`,
          role: "assistant",
          content: "Please select an image smaller than 5 MB.",
        },
      ]);
      return;
    }
    setUploadingImage(true);
    try {
      const res = await api.uploadImage(file);
      if (res.url) {
        setImageUrl(res.url);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-up-${Date.now()}`,
          role: "assistant",
          content:
            err instanceof Error ? err.message : "Could not upload photo.",
        },
      ]);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed && !imageUrl) return;

    const userText = trimmed || "Please explain and solve the problem in this image step-by-step.";
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: userText,
      imageUrl: imageUrl || undefined,
    };

    const historyForApi = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    const currentImage = imageUrl;
    setImageUrl("");
    setSending(true);

    try {
      const res = await api.post<{
        reply: string;
        needsHumanFollowUp?: boolean;
        remainingToday?: number;
      }>("/ai/student/chat", {
        courseId: selectedCourseId || undefined,
        question: userText,
        imageUrl: currentImage || undefined,
        history: historyForApi,
      });

      const data = res.data;
      if (typeof data?.remainingToday === "number") {
        setRemainingToday(data.remainingToday);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data?.reply ||
            "I could not generate an answer right now. Please try again.",
          needsHumanFollowUp: Boolean(data?.needsHumanFollowUp),
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not reach AI Study Tutor.";
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: msg,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating Bottom-Right Trigger Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-solid fixed right-5 bottom-5 z-40 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1B6B44] px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-[#1B6B44]/30 transition-all duration-200 hover:scale-105 hover:bg-[#14532D]"
        >
          <Sparkles className="h-4 w-4 text-[#86EFAC]" />
          <span>AI Study Tutor</span>
        </button>
      )}

      {/* Compact Floating Editorial Chat Drawer */}
      {open && (
        <div className="editorial-reveal fixed right-4 bottom-4 z-50 flex h-[540px] max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[#E8E4DC] bg-white shadow-2xl shadow-black/20">
          {/* Header */}
          <div className="dark-banner flex items-center justify-between bg-[#122019] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1B6B44] text-[#86EFAC]">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-white">AI Study Tutor</p>
                <p className="text-[11px] text-[#86EFAC]">
                  {academyName}
                  {remainingToday !== null
                    ? ` • ${remainingToday} left today`
                    : ""}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Study Tutor"
              className="cursor-pointer rounded-lg p-1.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Course Context Selector */}
          {courses.length > 0 && (
            <div className="border-b border-[#EFECE6] bg-[#FAF8F5] px-3.5 py-2">
              <select
                aria-label="Select course for AI Study Tutor"
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="h-8 w-full cursor-pointer rounded-lg border border-[#DDD8CE] bg-white px-2.5 text-xs font-medium text-[#16181D] outline-none focus:border-[#1B6B44]"
              >
                <option value="">General Academy Help</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    Topic: {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F5F0] p-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "btn-solid bg-[#1B6B44] text-white"
                      : "border border-[#E8E4DC] bg-white text-[#16181D] shadow-xs"
                  }`}
                >
                  {msg.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={msg.imageUrl}
                      alt="Uploaded problem"
                      className="mb-2 max-h-36 rounded-lg border border-white/20 object-cover"
                    />
                  )}
                  {msg.role === "assistant" ? (
                    <FormattedAiMessage content={msg.content} />
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E8E4DC] bg-white px-3.5 py-2 text-xs text-[#57534E]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1B6B44]" />
                  Thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Pending Photo Preview */}
          {imageUrl && (
            <div className="flex items-center justify-between border-t border-[#EFECE6] bg-[#FAF8F5] px-3.5 py-2">
              <div className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="h-10 w-10 rounded-lg border border-[#E8E4DC] object-cover"
                />
                <span className="text-[11px] font-medium text-[#166534]">
                  Photo ready to analyze
                </span>
              </div>
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="cursor-pointer rounded-md p-1 text-[#78716C] hover:text-rose-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-[#E8E4DC] bg-white p-3"
          >
            <label
              title="Upload photo of your question"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DDD8CE] bg-[#FAF8F5] text-[#57534E] transition hover:border-[#1B6B44] hover:text-[#1B6B44]"
            >
              {uploadingImage ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#1B6B44]" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingImage || sending}
                onChange={(e) => void handleUploadPhoto(e)}
              />
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in Bangla or English..."
              disabled={sending}
              className="h-9 flex-1 rounded-xl border border-[#DDD8CE] bg-[#FAF8F5] px-3 text-xs text-[#16181D] outline-none focus:border-[#1B6B44] focus:bg-white"
            />
            <button
              type="submit"
              disabled={sending || uploadingImage || (!input.trim() && !imageUrl)}
              className="btn-solid flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#1B6B44] text-white transition hover:bg-[#14532D] disabled:opacity-50"
              aria-label="Send question"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
