
/**
 * BlueprintForm.jsx
 * -----------------
 * Reusable "claim your free blueprint" form used by the Black Friday page
 * (and reusable by any future campaign, e.g. Christmas, by passing a
 * different `config`).
 *
 * Submits to the EXISTING POST /api/lead endpoint — the same endpoint and
 * JSON file lead storage used by the other lead flows. No new endpoint, no
 * new storage, no new email recipient.
 *
 * Campaign-specific design (colors, headings, text) is passed through the
 * `config` prop, so only that needs to change for the next campaign.
 */

import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { getRecaptchaToken } from "./RecaptchaProtection";
import API_BASE from "../services/apiConfig";

const LEAD_ENDPOINT = `${API_BASE}/lead`;

const COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Singapore",
  "UAE",
  "South Africa",
];

const DEFAULT_CONFIG = {
  title: "Claim Your Free Blueprint",
  kicker: "Claim Your",
  highlight: "Free Blueprint",
  highlightColor: "#ef2d23",
  subtitle: "Fill in your details and our team will get in touch shortly.",
  buttonText: "Claim My Free Blueprint",
  buttonGradientFrom: "#ff2a1f",
  buttonGradientTo: "#b50f08",
  borderColor: "#f5bd55",
  glowColor: "#f5bd55",
  privacyText:
    "By submitting, you agree to be contacted by BluConnet Media. See our ",
  privacyLink: "/privacy-policy",
  privacyTextEnd: ".",
  // Payload sent to POST /api/lead (never changed by campaign design).
  leadSource: "blueprint_campaign",
  requirements: "Free Blueprint Request",
  successType: "contact",
};

/* ---------- shared outline icons (same style as the page) ---------- */

const Icon = ({ children, className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const UserIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
  </Icon>
);
const MailIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </Icon>
);
const LinkIcon = (p) => (
  <Icon {...p}>
    <path d="M10 14a4 4 0 0 0 5.7 0l3.3-3.3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0L5 13.3A4 4 0 0 0 10.7 19l1-1" />
  </Icon>
);
const PhoneIcon = (p) => (
  <Icon {...p}>
    <path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />
  </Icon>
);
const GlobeIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3c2.6 2.6 4 5.7 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.7-4-9s1.4-6.4 4-9z" />
  </Icon>
);
const ChevronIcon = (p) => (
  <Icon {...p}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);

/* ---------- component ---------- */

export default function BlueprintForm({ config = {}, service: serviceProp = "" }) {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const navigate = useNavigate();
  const formRef = useRef(null);
  const submittingRef = useRef(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    websiteUrl: "",
    phone: "",
    country: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    setErrorMsg("");

    try {
      // Action "lead" matches backend/middleware/recaptcha on POST /api/lead.
      const recaptchaToken = await getRecaptchaToken("lead");

      const response = await fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email,
          websiteUrl: form.websiteUrl,
          phone: form.phone,
          country: form.country,
          service: serviceProp,
          requirements: cfg.requirements,
          leadSource: cfg.leadSource,
          // `website` is the honeypot — always sent empty, never the real URL.
          website: "",
          recaptchaToken: recaptchaToken || undefined,
        }),
      });

      if (!response.ok) {
        let message = "Something went wrong. Please try again.";
        try {
          const body = await response.json();
          if (body && body.message) message = body.message;
        } catch (parseError) {
          /* non-JSON error body */
        }
        throw new Error(message);
      }

      navigate(`/form-success?type=${cfg.successType}`, {
        state: { type: cfg.successType, email: form.email },
      });
      setForm({
        name: "",
        email: "",
        websiteUrl: "",
        phone: "",
        country: "",
      });
    } catch (error) {
      setErrorMsg(
        error && error.message
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const inputClass = `w-full rounded-lg border border-white/20 bg-[#0b0b0b] py-3 pl-11 pr-3 text-sm text-white placeholder-gray-400 outline-none transition focus:border-[${cfg.glowColor}] focus:ring-2 focus:ring-[${cfg.glowColor}]/25`;

  const selectClass = (value) =>
    `${inputClass.replace("text-white", value ? "text-white" : "text-gray-400")} cursor-pointer appearance-none truncate pr-10`;

  return (
    <form ref={formRef} onSubmit={handleSubmit} aria-busy={submitting} className="mt-5 space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Your Name */}
        <div className="relative">
          <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your Name *"
            autoComplete="name"
            required
            className={inputClass}
          />
        </div>

        {/* Business Email */}
        <div className="relative">
          <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-400" />
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Business Email *"
            autoComplete="email"
            required
            className={inputClass}
          />
        </div>

        {/* Website URL (optional — stored in its own `websiteUrl` field, NOT the honeypot `website` field) */}
        <div className="relative">
          <LinkIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-400" />
          <input
            type="url"
            name="websiteUrl"
            value={form.websiteUrl}
            onChange={handleChange}
            placeholder="Website URL"
            autoComplete="url"
            inputMode="url"
            className={inputClass}
          />
        </div>

        {/* Phone Number */}
        <div className="relative">
          <PhoneIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-400" />
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Phone Number *"
            autoComplete="tel"
            inputMode="tel"
            minLength={7}
            required
            className={inputClass}
          />
        </div>
      </div>

      <div className="relative w-full sm:col-span-2">
        <GlobeIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-400" />
        <select
          name="country"
          value={form.country}
          onChange={handleChange}
          required
          className={selectClass(form.country)}
        >
          <option value="" disabled className="bg-[#0b0b0b] text-gray-500">
            What country are you located in? *
          </option>
          {COUNTRIES.map((country) => (
            <option key={country} value={country} className="bg-[#0b0b0b] text-white">
              {country}
            </option>
          ))}
        </select>
        <ChevronIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      </div>

      <button
        type="submit"
        disabled={submitting}
        style={{
          backgroundImage: `linear-gradient(to bottom, ${cfg.buttonGradientFrom}, ${cfg.buttonGradientTo})`,
        }}
        className="group relative flex w-full items-center justify-center gap-3 rounded-full border border-red-400/70 py-3.5 text-base font-bold text-white shadow-[0_0_26px_rgba(239,45,35,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(239,45,35,0.8)] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
      >
        {submitting ? "Sending..." : cfg.buttonText}
        {!submitting && (
          <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        )}
      </button>

      {errorMsg && (
        <p role="alert" className="text-center text-sm text-red-400">
          {errorMsg}
        </p>
      )}

      <p className="text-center text-[11px] leading-relaxed text-gray-500">
        {cfg.privacyText}
        <Link to={cfg.privacyLink} className={`text-[${cfg.glowColor}] hover:underline`}>
          privacy policy
        </Link>
        {cfg.privacyTextEnd}
      </p>
    </form>
  );
}
