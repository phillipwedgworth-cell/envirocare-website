"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AddressAutocomplete from "@/components/AddressAutocomplete";
import { CheckCircle2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useOfficePhone } from "../lib/use-office-phone";
import { leadAttribution } from '@/lib/leads/attribution';

const G = "#0A7935";
const GOLD = "#F5A800";
const INK = "#0E1A0F";
const CREAM = "#FEFDF8";

const LEAD_HOURS_NEW = 24; // earliest window start ≥ 24h out

// Broad 3-hour arrival windows (route-planning room for the crew)
const WINDOWS_NEW = [
  { id: "morning", label: "Morning", hours: "8–11 AM", startHour: 8 },
  { id: "midday", label: "Midday", hours: "11 AM–2 PM", startHour: 11 },
  { id: "afternoon", label: "Afternoon", hours: "2–5 PM", startHour: 14 },
];

// Multi-select services. `key` matches the ?service= value passed from the
// pricing cards so we can pre-check what the visitor clicked.
const SERVICES: { key: string; label: string }[] = [
  { key: "pest", label: "Pest Control" },
  { key: "termite", label: "Termite (Sentricon®)" },
  { key: "mosquito", label: "Mosquito Yard Barrier" },
  { key: "tick", label: "Tick Treatment" },
  { key: "complete", label: "Complete (all of the above)" },
  { key: "other", label: "Not sure — free inspection" },
];

// A plan key from the pricing cards maps to one or more service keys to pre-check.
const PRESELECT: Record<string, string[]> = {
  pest: ["pest"],
  termite: ["termite"],
  mosquito: ["mosquito"],
  tick: ["tick"],
  "pest-mosquito": ["pest", "mosquito"],
  complete: ["pest", "termite", "mosquito"],
};

function readServiceParam(): string[] {
  if (typeof window === "undefined") return [];
  const v = new URLSearchParams(window.location.search).get("service");
  if (!v) return [];
  return PRESELECT[v] ?? (SERVICES.some((s) => s.key === v) ? [v] : []);
}

type Day = { iso: string; dow: string; day: number; mon: string; date: Date };

/**
 * Local (not UTC) calendar date as YYYY-MM-DD.
 *
 * WHY NOT toISOString(): this used to be `d.toISOString().slice(0, 10)`, which
 * converts to UTC first. For a Central-time visitor after 7pm (midnight UTC)
 * every chip submitted the FOLLOWING day's date while the chip on screen showed
 * today's number — the office got a request for a day the customer never picked.
 * Central is UTC-5/-6, so this misfired every evening, year round.
 */
function localISO(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function upcomingWeekdays(count: number, includeToday: boolean, from: Date): Day[] {
  const days: Day[] = [];
  const d = new Date(from);
  d.setHours(0, 0, 0, 0);
  if (!includeToday) d.setDate(d.getDate() + 1);
  while (days.length < count) {
    const dow = d.getDay();
    if (dow !== 0 && dow !== 6) {
      days.push({
        iso: localISO(d),
        dow: d.toLocaleDateString("en-US", { weekday: "short" }),
        day: d.getDate(),
        mon: d.toLocaleDateString("en-US", { month: "short" }),
        date: new Date(d),
      });
    }
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function windowStart(day: Day, startHour: number) {
  const dt = new Date(day.date);
  dt.setHours(startHour, 0, 0, 0);
  return dt;
}

export default function ScheduleRequest({ city }: { city?: string }) {
  const windows = WINDOWS_NEW;

  /**
   * THE DATE STRIP IS CLIENT-ONLY, ON PURPOSE.
   *
   * Found live 2026-09-05: the Huntsville page offered September 3 and 4 — dates
   * two days in the past. The logic below was always correct; the problem was
   * WHERE it ran. Every city page is statically prerendered (○ Static in the
   * build output), so `new Date()` evaluated at BUILD time and the chips were
   * baked into the HTML. Between deploys that HTML never changes, so the strip
   * silently aged: build on the 2nd, and on the 5th the page is still offering
   * the 3rd. Hydration corrected it a beat later in the browser, which is why
   * nobody clicking around ever noticed — but the served HTML, and therefore
   * every crawler and every pre-hydration paint, showed dates that had passed.
   *
   * `mounted` keeps the strip out of the prerender entirely. `now` is read in
   * the effect, so it is the VISITOR's clock in the VISITOR's timezone, not the
   * build machine's — which is what the audit asked for.
   */
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    setMounted(true);
    setServices(readServiceParam());
  }, []);

  // Never same-day — day strip starts tomorrow, counted from the visitor's today.
  const days = useMemo(() => (now ? upcomingWeekdays(8, false, now) : []), [now]);

  // Window must start at least LEAD_HOURS_NEW from now. With no clock yet (the
  // prerender), nothing qualifies — so no date can be offered before mount.
  const windowOK = (d: Day, startHour: number) =>
    !!now && windowStart(d, startHour).getTime() - now.getTime() >= LEAD_HOURS_NEW * 3600_000;

  const availableDays = days.filter((d) =>
    windows.some((w) => windowOK(d, w.startHour))
  );

  // Scheduling is OPTIONAL (2026-10-05). Nothing is booked from this form — the
  // office calls back — so a day and window are only sent when the visitor picks
  // one. No default selection: a pre-highlighted chip would be quoted back as a
  // "preference" the visitor never expressed.
  const [showWhen, setShowWhen] = useState(false);
  const [date, setDate] = useState("");
  const activeDate = availableDays.find((d) => d.iso === date);
  const availableWindows = windows.filter(
    (w) => activeDate && windowOK(activeDate, w.startHour)
  );

  const [win, setWin] = useState("");
  const activeWin = availableWindows.find((w) => w.id === win);

  // Keep the server and first browser render identical; preselect after mount.
  const [services, setServices] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [zip, setZip] = useState("");
  const [address, setAddress] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error" | "outofarea">("idle");
  // Bot trap (patch 0023): a field people never see. Form-filling bots fill it.
  const [hp, setHp] = useState("");
  const [confirmedSlot, setConfirmedSlot] = useState("");
  const [confirmedContact, setConfirmedContact] = useState({ name: "", phone: "" });
  const submitting = useRef(false);
  // When the form first rendered, so /api/quote can tell a person from a bot.
  const renderedAt = useRef(Date.now());
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state === "done") confirmationRef.current?.focus();
  }, [state]);

  // The visitor's office (remembers the city page they came from on /quote).
  const office = useOfficePhone(usePathname() ?? "/");

  const toggleService = (key: string) =>
    setServices((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  // Required: name, phone, ZIP — the same minimum /api/quote enforces.
  // Email is optional, but if typed it must look like an email.
  const emailOk = email.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const valid =
    name.trim().length > 1 &&
    emailOk &&
    /\d{3}.*\d{3}.*\d{4}/.test(phone) &&
    /^\d{5}$/.test(zip.trim());
  // EnviroCare serves Alabama only (ZIPs 350xx–369xx; same rule as lib/leads/screen.ts).
  const zipOutOfState = /^\d{5}$/.test(zip.trim()) && !/^3[56]\d{3}$/.test(zip.trim());

  async function submit() {
    if (!valid || submitting.current || state === "sending" || state === "done") return;
    if (zipOutOfState) { setState("outofarea"); return; }
    // State updates are asynchronous; a ref closes the same-tick double-click gap.
    submitting.current = true;
    setState("sending");

    // Captured now, so the confirmation screen quotes what was actually sent.
    const slotLabel = activeDate
      ? `${activeDate.dow}, ${activeDate.mon} ${activeDate.day}${activeWin ? ` — ${activeWin.hours}` : ""}`
      : "";
    setConfirmedSlot(slotLabel);

    const serviceLabels = services
      .map((k) => SERVICES.find((s) => s.key === k)?.label ?? k)
      .join(", ");
    const submittedContact = { name: name.trim(), phone: phone.trim() };
    const [firstName, ...rest] = submittedContact.name.split(/\s+/);
    const lastName = rest.join(" ");
    const notes = [
      slotLabel ? `Preferred: ${slotLabel}` : "Preferred: no preference given — call to schedule",
      city ? `Page city: ${city}` : "",
      `Submitted from: ${typeof window !== "undefined" ? window.location.pathname : ""}`,
    ]
      .filter(Boolean)
      .join(" · ");

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          phone: submittedContact.phone,
          email: email.trim(),
          address: address.trim(),
          zip: zip.trim(),
          serviceType: serviceLabels,
          notes,
          company_website: hp,
          elapsed_ms: Date.now() - renderedAt.current,
          attribution: leadAttribution(),
        }),
      });
      if (res.ok) setConfirmedContact(submittedContact);
      setState(res.ok ? "done" : res.status === 422 ? "outofarea" : "error");
      // Analytics are best-effort. A blocked or throwing tag must never turn
      // an accepted quote into a failure or prevent the other tag from firing.
      if (res.ok && typeof window !== "undefined") {
        try {
          (window as { gtag?: (...a: unknown[]) => void }).gtag?.("event", "generate_lead", {
            method: "schedule_request",
            office: city || "",
            service_type: serviceLabels,
          });
        } catch { /* A tracking failure does not invalidate the saved lead. */ }
        try {
          (window as { fbq?: (...a: unknown[]) => void }).fbq?.("track", "Lead", {
            content_name: "Schedule Request",
          });
        } catch { /* A tracking failure does not invalidate the saved lead. */ }
      }
    } catch {
      setState("error");
    } finally {
      submitting.current = false;
    }
  }

  if (state === "done") {
    return (
      <div style={wrap}>
        <div style={{ textAlign: "center", padding: "12px 0" }}>
          <div style={{ marginBottom: 10, display: "flex", justifyContent: "center" }}><CheckCircle2 size={42} color={G} strokeWidth={1.75} /></div>
          <h3 ref={confirmationRef} tabIndex={-1} aria-describedby="sr-confirmation-message" style={{ ...display, fontSize: 26, margin: "0 0 10px", outlineOffset: 4 }}>
            Got it, {confirmedContact.name.split(/\s+/)[0]} — request received.
          </h3>
          <p id="sr-confirmation-message" style={{ ...body, maxWidth: 470, margin: "0 auto 6px" }}>
            {confirmedSlot ? <>You told us <strong>{confirmedSlot}</strong> works best. </> : null}
            A member of our team will call or text <strong>{confirmedContact.phone}</strong> to set up a visit that fits your schedule.
          </p>
          <p style={{ ...body, fontSize: 13.5, color: "#5b6f60", maxWidth: 470, margin: "0 auto" }}>
            Most visits are exterior-only, so you don&rsquo;t need to be home. Prefer to talk now? Call{" "}
            <a href={office.phoneHref} style={{ color: G, fontWeight: 700 }}>{office.phone}</a>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={wrap}>
      <div style={{ marginBottom: 14 }}>
        <h3 style={{ ...display, fontSize: 24, margin: "0 0 4px" }}>Request a free quote</h3>
        <span style={{ ...body, fontSize: 13.5, color: "#5b6f60" }}>Leave your number and our office calls you back — nothing is booked yet.</span>
      </div>

      {/* Contact first — a real <form> with name/id so browser autofill fires */}
      <form aria-busy={state === "sending"} onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 14 }}>
          <input name="name" id="sr-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" aria-label="Full name" autoComplete="name" required style={field} />
          <input name="tel" id="sr-tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" type="tel" inputMode="tel" aria-label="Phone" autoComplete="tel" required style={field} />
          <input name="postal-code" id="sr-zip" value={zip} onChange={(e) => { setZip(e.target.value); if (state === "outofarea") setState("idle"); }} placeholder="ZIP" inputMode="numeric" maxLength={5} aria-label="ZIP code" autoComplete="postal-code" required style={field} />
          <input name="email" id="sr-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" type="email" inputMode="email" aria-label="Email (optional)" autoComplete="email" style={field} />
          {/* Bot trap: hidden from people and screen readers, skipped by Tab. */}
          <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
            <label htmlFor="sr-company-website">Company website</label>
            <input name="company_website" id="sr-company-website" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" />
          </div>
          <AddressAutocomplete name="street-address" id="sr-address" value={address} onChange={setAddress} onPick={(a) => { setAddress(a.street); if (a.zip) { setZip(a.zip); if (state === "outofarea") setState("idle"); } }} placeholder="Street address (optional)" ariaLabel="Street address (optional)" style={{ ...field, gridColumn: "1 / -1" }} />
        </div>

        {/* Services — optional */}
        <p style={{ ...body, fontSize: 13.5, fontWeight: 600, color: INK, margin: "4px 0 8px" }}>
          What can we help with? <span style={{ color: "#5A6660", fontWeight: 400 }}>(optional)</span>
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          {SERVICES.map((s) => {
            const on = services.includes(s.key);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleService(s.key)}
                aria-pressed={on}
                style={{
                  ...chip, padding: "10px 14px", fontSize: 14, fontWeight: 600, minHeight: 44,
                  background: on ? G : "#fff", color: on ? "#fff" : INK,
                  borderColor: on ? G : "#E4E0D4",
                }}
              >
                {on ? "✓ " : ""}{s.label}
              </button>
            );
          })}
        </div>

        {/* Preferred day/time — optional, collapsed by default */}
        <button
          type="button"
          onClick={() => setShowWhen((v) => !v)}
          aria-expanded={showWhen}
          aria-controls="sr-when"
          style={{ ...body, background: "none", border: "none", padding: "6px 0", minHeight: 44, color: G, fontWeight: 700, fontSize: 14.5, cursor: "pointer", marginBottom: showWhen ? 8 : 12 }}
        >
          {showWhen ? "− Hide preferred day & time" : "+ Add a preferred day & time (optional)"}
        </button>

        {showWhen && (
          <div id="sr-when">
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6, marginBottom: 12 }}>
              {/* Pre-mount placeholder: no date is ever printed into prerendered HTML. */}
              {!mounted &&
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={`ph-${i}`}
                    aria-hidden="true"
                    style={{
                      ...chip, minWidth: 64, flexDirection: "column", gap: 2,
                      background: "#fff", borderColor: "#E4E0D4", height: 66,
                      opacity: 0.45, pointerEvents: "none",
                    }}
                  />
                ))}
              {availableDays.map((d) => {
                const on = d.iso === activeDate?.iso;
                return (
                  <button key={d.iso} type="button" onClick={() => { setDate(on ? "" : d.iso); setWin(""); }} aria-pressed={on} style={{
                    ...chip, minWidth: 64, flexDirection: "column", gap: 2,
                    background: on ? INK : "#fff", color: on ? "#fff" : INK, borderColor: on ? INK : "#E4E0D4",
                  }}>
                    <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.75 }}>{d.dow}</span>
                    <span style={{ fontSize: 18, fontWeight: 700 }}>{d.day}</span>
                    <span style={{ fontSize: 12, opacity: 0.7 }}>{d.mon}</span>
                  </button>
                );
              })}
            </div>

            {activeDate && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                {availableWindows.map((w) => {
                  const on = w.id === activeWin?.id;
                  return (
                    <button key={w.id} type="button" onClick={() => setWin(on ? "" : w.id)} aria-pressed={on} style={{
                      ...chip, flex: "1 1 140px", flexDirection: "column", gap: 2, padding: "12px 10px",
                      background: on ? GOLD : "#fff", borderColor: on ? GOLD : "#E4E0D4", color: INK,
                      boxShadow: on ? "0 2px 10px rgba(245,168,0,0.35)" : "none",
                    }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{w.label}</span>
                      <span style={{ fontSize: 13, opacity: 0.75 }}>{w.hours}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <button type="submit" disabled={!valid || state === "sending"} style={{
          width: "100%", padding: "15px 24px", borderRadius: 999, border: "none",
          background: valid ? G : "#C9D4CC", color: "#fff", fontWeight: 700, fontSize: 16,
          cursor: valid ? "pointer" : "not-allowed", fontFamily: bodyFont, transition: "background 0.15s",
        }}>
          {state === "sending" ? "Sending…" : "Request my callback"}
        </button>
      </form>

      {(zipOutOfState || state === "outofarea") && (
        <p role="alert" style={{ ...body, color: "#B4231F", fontSize: 13.5, marginTop: 10, textAlign: "center" }}>
          EnviroCare serves Alabama only, and {zip.trim() || "that ZIP"} isn&rsquo;t an Alabama ZIP code. In Alabama? Check the ZIP, or call <a href={office.phoneHref} style={{ color: G, fontWeight: 700 }}>{office.phone}</a>.
        </p>
      )}
      {state === "error" && (
        <p role="alert" style={{ ...body, color: "#B4231F", fontSize: 13.5, marginTop: 10, textAlign: "center" }}>
          That didn&rsquo;t go through. Call <a href={office.phoneHref} style={{ color: G, fontWeight: 700 }}>{office.phone}</a> and we&rsquo;ll set it up directly.
        </p>
      )}
      <p style={{ ...body, fontSize: 12, color: "#6b7280", marginTop: 10, textAlign: "center" }}>
        By submitting, you agree EnviroCare may call or text you about your inquiry at the number provided. Consent is not a condition of purchase. Msg / data rates may apply. Reply STOP to opt out.
      </p>
    </div>
  );
}

const displayFont = "var(--font-serif)";
const bodyFont = "var(--font-sans)";
const display: React.CSSProperties = { fontFamily: displayFont, fontWeight: 500, color: INK };
const body: React.CSSProperties = { fontFamily: bodyFont, color: "#374151", lineHeight: 1.6, fontSize: 15 };
const wrap: React.CSSProperties = {
  background: CREAM, border: "1px solid #E8E2D8", borderRadius: 18,
  padding: "26px 24px", maxWidth: 680, margin: "0 auto",
  boxShadow: "0 8px 30px rgba(14,26,15,0.06)",
};
const chip: React.CSSProperties = {
  display: "flex", alignItems: "center", justifyContent: "center",
  border: "1.5px solid", borderRadius: 12, padding: "10px 12px",
  cursor: "pointer", fontFamily: bodyFont, transition: "all 0.15s",
};
const field: React.CSSProperties = {
  padding: "13px 14px", borderRadius: 10, border: "1px solid #E4E0D4",
  fontFamily: bodyFont, fontSize: 15, color: INK, background: "#fff", outline: "none",
};
