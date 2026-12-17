import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import InstagramSection from "../InstagramSection";
import { INSTAGRAM_HIGHLIGHTS, INSTAGRAM_PROFILE } from "@/data/instagram";
import { OPEN_CONTACT_EVENT, type OpenContactDetail } from "@/lib/contact";

describe("InstagramSection", () => {
  it("renders the creator profile and Instagram Follow CTAs", () => {
    render(<InstagramSection />);

    expect(screen.getByRole("heading", { level: 2, name: /Follow the journey\./i })).toBeInTheDocument();

    const followLinks = screen
      .getAllByRole("link", { name: /Follow/i })
      .filter((el) => el.getAttribute("href") === INSTAGRAM_PROFILE.url);
    expect(followLinks.length).toBeGreaterThanOrEqual(2);
    followLinks.forEach((link) => {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });
  });

  it("switches interactive highlight cards via story rings and navigation buttons", async () => {
    render(<InstagramSection />);

    expect(screen.getByText(INSTAGRAM_HIGHLIGHTS[0].title)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /02\s*Storytelling/i }));
    expect(await screen.findByText(INSTAGRAM_HIGHLIGHTS[1].title)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next highlight" }));
    expect(await screen.findByText(INSTAGRAM_HIGHLIGHTS[2].title)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous highlight" }));
    expect(await screen.findByText(INSTAGRAM_HIGHLIGHTS[1].title)).toBeInTheDocument();
  });

  it("toggles story rotation play/pause cleanly", () => {
    render(<InstagramSection />);

    const pauseBtn = screen.getByRole("button", { name: "Pause story rotation" });
    fireEvent.click(pauseBtn);
    expect(screen.getByRole("button", { name: "Play story rotation" })).toBeInTheDocument();
  });

  it("opens the inquiry popup modal when Collab / DM is clicked", () => {
    const handler = vi.fn();
    window.addEventListener(OPEN_CONTACT_EVENT, handler);
    render(<InstagramSection />);

    fireEvent.click(screen.getByRole("button", { name: "Collab / DM" }));
    expect(handler).toHaveBeenCalledTimes(1);
    const event = handler.mock.calls[0][0] as CustomEvent<OpenContactDetail>;
    expect(event.detail).toEqual({ source: "instagram-collab", topic: "Brand Collaboration" });

    window.removeEventListener(OPEN_CONTACT_EVENT, handler);
  });
});
