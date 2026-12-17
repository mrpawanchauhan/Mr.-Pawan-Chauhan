import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ContactDialog from "../ui/ContactDialog";
import { PROFILE } from "@/data/profile";
import { DEFAULT_COUNTRY_CODE } from "@/lib/contact";

describe("ContactDialog", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // jsdom does not implement showModal/close natively
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute("open");
    });
  });

  it("defaults country code to India (+91), hides email forwarding notice, and enforces 10-digit validation before submit", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    render(<ContactDialog open source="instagram-collab" initialTopic="Brand Collaboration" onClose={vi.fn()} />);

    expect(screen.queryByText(new RegExp(PROFILE.email, "i"))).not.toBeInTheDocument();

    const countrySelect = screen.getByLabelText("Country code") as HTMLSelectElement;
    expect(countrySelect.value).toBe(DEFAULT_COUNTRY_CODE);
    expect(countrySelect.value).toBe("+91");

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: "Rohan Verma" } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: "rohan@example.com" } });
    fireEvent.change(screen.getByLabelText(/Message \/ Details/i), {
      target: { value: "Interested in an Instagram reel collaboration for our brand." },
    });

    const phoneInput = screen.getByLabelText(/Mobile number/i) as HTMLInputElement;
    fireEvent.change(phoneInput, { target: { value: "98abc7654" } });
    expect(phoneInput.value).toBe("987654");

    fireEvent.click(screen.getByRole("button", { name: /Submit Details/i }));

    expect(await screen.findByText(/valid 10-digit mobile number/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    fireEvent.change(phoneInput, { target: { value: "9876543210" } });
    expect(phoneInput.value).toBe("9876543210");

    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: "true" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: /Submit Details/i }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toContain(PROFILE.email);
    expect(init?.method).toBe("POST");
    const sent = JSON.parse(String(init?.body)) as Record<string, string>;
    expect(sent.phone).toBe("+91 9876543210");
    expect(sent.topic).toBe("Brand Collaboration");
    expect(sent.email).toBe("rohan@example.com");

    expect(await screen.findByRole("heading", { name: /Thank you! Message sent\./i })).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(PROFILE.email, "i"))).not.toBeInTheDocument();
  });

  it("shows an error instead of false confirmation when the backend returns success=false", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: "false",
          message: "This form needs Activation. We've sent you an email containing an 'Activate Form' link.",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    render(<ContactDialog open source="contact-cta" initialTopic="General Inquiry" onClose={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: "Rohan Verma" } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: "rohan@example.com" } });
    fireEvent.change(screen.getByLabelText(/Mobile number/i), { target: { value: "9876543210" } });
    fireEvent.change(screen.getByLabelText(/Message \/ Details/i), {
      target: { value: "Testing activation handling cleanly." },
    });

    fireEvent.click(screen.getByRole("button", { name: /Submit Details/i }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(/One-time email activation is pending/i);
    expect(screen.queryByRole("heading", { name: /Thank you! Message sent\./i })).not.toBeInTheDocument();
  });
});
