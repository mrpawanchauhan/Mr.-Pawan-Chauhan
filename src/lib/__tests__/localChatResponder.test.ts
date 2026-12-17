import { describe, expect, it } from "vitest";
import { answerFromPortfolio, createLocalChatResponse, extractLastUserText } from "../localChatResponder";
import { PROFILE } from "@/data/profile";
import { YOUTUBE_CHANNEL } from "@/data/youtube";
import { SUGGESTED_QUESTIONS } from "../chat";

describe("localChatResponder", () => {
  it("answers all suggested portfolio questions with accurate details and section/project links", () => {
    for (const q of SUGGESTED_QUESTIONS) {
      const answer = answerFromPortfolio(q);
      expect(answer.length).toBeGreaterThan(40);
    }

    expect(answerFromPortfolio("How can I contact him?")).toContain(PROFILE.email);
    expect(answerFromPortfolio("Tell me about his YouTube channel")).toContain(YOUTUBE_CHANNEL.handle);
    expect(answerFromPortfolio("How does he help with Gurugram real estate?")).toContain("(project:");
    expect(answerFromPortfolio("What is his experience?")).toContain("(section:experience)");
  });

  it("extracts the latest user message from UIMessage payload and streams SSE response", async () => {
    const payload = JSON.stringify({
      messages: [
        { id: "1", role: "user", parts: [{ type: "text", text: "Hi" }] },
        { id: "2", role: "assistant", parts: [{ type: "text", text: "Hello!" }] },
        { id: "3", role: "user", parts: [{ type: "text", text: "How can I contact him?" }] },
      ],
    });

    expect(extractLastUserText(payload)).toBe("How can I contact him?");

    const response = createLocalChatResponse(payload);
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).toContain(PROFILE.email);
    expect(body).toContain("[DONE]");
  });
});
