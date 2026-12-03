/**
 * ============================================================
 *  Submission controller — leads, meetings, job applications,
 *  live-chat handoffs and message feedback.
 *
 *  Enhanced for CRM:
 *   - Duplicate detection (email/phone)
 *   - Auto-capture: IP, device, browser, page URL, language
 *   - Customer confirmation emails
 *   - Complete conversation storage
 * ============================================================
 */
const db = require("../config/database");
const { validate, clientIp } = require("../middleware/validate");
const { notifyAdmin, sendCustomerConfirmation } = require("../services/notify");
const blueprintLeadModel = require("../models/blueprintLeadModel");

function ok(res, record) {
  return res.json({ ok: true, id: record.id });
}
function bad(res, errors) {
  return res.status(400).json({ ok: false, errors });
}

/* ---------------- helper: find duplicate lead ---------------- */
function findDuplicateLead(email, phone) {
  if (!email && !phone) return null;
  const leads = db.read("leads");
  return leads.find((l) => {
    if (email && l.email && l.email.toLowerCase() === email.toLowerCase()) return true;
    if (phone && l.phone && l.phone.replace(/\D/g, "") === phone.replace(/\D/g, "")) return true;
    return false;
  }) || null;
}

/* ---------------- helper: extract client info ---------------- */

/* "Which service are you looking for?" dropdown options (Christmas page;
   pages/Christmas.jsx SERVICE_GROUPS). A submitted `service` value, when
   present, must match one of these. Empty is allowed for compatibility
   with submissions that omit the field. */
const BLUEPRINT_SERVICES = new Set([
  "Email Marketing",
  "Lead Generation",
  "Content Marketing",
  "Affiliate Marketing",
  "HTML & WEB App",
  "Social Media Marketing",
  "Web Design & Development",
  "SEO Marketing",
  "E-Commerce Marketing",
  "CRM & Graphic Designing",
  "Data Analytics & Research",
  "Mobile Marketing",
]);

function clientInfo(req) {
  return {
    /* SECURITY: `req.ip` (proxy-aware, bounded) instead of the raw, fully
       client-controlled `x-forwarded-for` header — a visitor could otherwise
       store an arbitrary string / fake IP in the lead record. */
    ip: clientIp(req),
    userAgent: String(req.headers["user-agent"] || "").slice(0, 300),
    referrer: String(req.headers.referer || req.headers.referrer || "").slice(0, 300),
  };
}

/* ---------------- LEAD ---------------- */
exports.createLead = async (req, res) => {
  const { ok: valid, data, errors } = validate(req.body, {
    name: { required: true, minLen: 2, label: "Name" },
    email: { required: true, email: true, label: "Email" },
    phone: { required: true, phone: true, label: "Phone" },
    company: { maxLen: 120 },
    country: { required: true, maxLen: 80, label: "Country" },
    budget: { maxLen: 80 },
    requirements: { required: true, minLen: 5, maxLen: 3000, label: "Requirements" },
    service: { maxLen: 120 },
    lang: { maxLen: 8 },
    sessionId: { maxLen: 64 },
    page: { maxLen: 300 },
    device: { maxLen: 60 },
    browser: { maxLen: 60 },
    website: { maxLen: 0 }, // honeypot — must be empty
    websiteUrl: { maxLen: 200 }, // optional website URL (Blueprint campaign)
    leadSource: { maxLen: 60 }, // optional campaign source identifier
  });
  if (!valid) return bad(res, errors);

  const info = clientInfo(req);
  const isBlueprint = data.leadSource === "blueprint_campaign";
  const duplicate = findDuplicateLead(data.email, data.phone);

  /* Validate Blueprint campaign `service` against the dropdown options.
     Empty (omitted) stays allowed for compatibility with older submissions. */
  const service = data.service || "";
  if (isBlueprint && service !== "" && !BLUEPRINT_SERVICES.has(service)) {
    return bad(res, ["Please select a valid service"]);
  }

  let mysqlRecord = null;

  /* Blueprint Campaign: MySQL storage is mandatory. MySQL is always checked
     FIRST, before leads.json. If a matching MySQL record exists, update it;
     otherwise insert it. Every MySQL lookup/insert/update is wrapped in
     try/catch — on failure we return HTTP 500, never write to leads.json
     only, and never report success to the visitor. */
  if (isBlueprint) {
    try {
      const mysqlDuplicate = await blueprintLeadModel.findDuplicateBlueprintLead(data.email, data.phone);
      if (mysqlDuplicate) {
        mysqlRecord = await blueprintLeadModel.updateBlueprintLead(mysqlDuplicate.id, {
          name: data.name,
          email: data.email,
          websiteUrl: data.websiteUrl,
          phone: data.phone,
          country: data.country,
          service: data.service,
        });
      } else {
        mysqlRecord = await blueprintLeadModel.insertBlueprintLead({
          name: data.name,
          email: data.email,
          websiteUrl: data.websiteUrl,
          phone: data.phone,
          country: data.country,
          service: data.service,
        });
      }
    } catch (mysqlErr) {
      console.error("[lead] Blueprint MySQL operation failed:", mysqlErr.message);
      return res.status(500).json({
        ok: false,
        error: "Blueprint lead storage failed. Please try again.",
      });
    }
  }

  if (duplicate) {
    // Update existing lead with new info (leads.json — CRM storage)
    const updated = db.update("leads", duplicate.id, {
      ...data,
      ip: info.ip,
      userAgent: info.userAgent,
      referrer: info.referrer,
      leadSource: data.leadSource || "AI Chat",
      status: "updated",
      updatedAt: new Date().toISOString(),
    });
    if (isBlueprint) {
      notifyAdmin("lead", { ...updated, isUpdate: true, mysqlId: mysqlRecord?.id }, {
        subject: "New Blueprint Campaign Lead – BluConnet Media",
      });
    } else {
      notifyAdmin("lead", { ...updated, isUpdate: true });
    }
    return ok(res, updated);
  }

  const record = db.insert("leads", {
    ...data,
    ip: info.ip,
    userAgent: info.userAgent,
    referrer: info.referrer,
    leadSource: data.leadSource || "AI Chat",
    status: "new",
  });

  // Send notifications only after successful MySQL + leads.json storage.
  if (isBlueprint) {
    notifyAdmin("lead", { ...record, mysqlId: mysqlRecord?.id }, {
      subject: "New Blueprint Campaign Lead – BluConnet Media",
    });
  } else {
    notifyAdmin("lead", record);
  }
  sendCustomerConfirmation("lead", record);

  return ok(res, record);
};

/* ---------------- MEETING ---------------- */
exports.createMeeting = (req, res) => {
  const { ok: valid, data, errors } = validate(req.body, {
    name: { required: true, minLen: 2, label: "Name" },
    email: { required: true, email: true, label: "Email" },
    phone: { required: true, phone: true, label: "Phone" },
    date: { required: true, maxLen: 40, label: "Preferred date" },
    time: { required: true, maxLen: 40, label: "Preferred time" },
    timezone: { required: true, maxLen: 60, label: "Time zone" },
    // `purpose` OR `requirements` accepted (chatbot collects `requirements`)
    purpose: { maxLen: 1000 },
    requirements: { maxLen: 3000 },
    service: { maxLen: 120 },
    lang: { maxLen: 8 },
    sessionId: { maxLen: 64 },
    page: { maxLen: 300 },
    device: { maxLen: 60 },
    browser: { maxLen: 60 },
    website: { maxLen: 0 },
  });
  if (!valid) return bad(res, errors);
  // Union check: `purpose` OR `requirements` (chatbot collects `requirements`)
  data.purpose = String(data.purpose || data.requirements || "").trim();
  if (data.purpose.length < 3) return bad(res, ["Purpose is required"]);

  const info = clientInfo(req);

  // Check for duplicate meeting request
  const meetings = db.read("meetings");
  const duplicate = meetings.find(
    (m) => m.email?.toLowerCase() === data.email?.toLowerCase() && m.date === data.date && m.time === data.time
  );

  if (duplicate) {
    const updated = db.update("meetings", duplicate.id, {
      ...data,
      ip: info.ip,
      userAgent: info.userAgent,
      referrer: info.referrer,
      status: "rescheduled",
      updatedAt: new Date().toISOString(),
    });
    notifyAdmin("meeting", { ...updated, isUpdate: true });
    return ok(res, updated);
  }

  const record = db.insert("meetings", {
    ...data,
    ip: info.ip,
    userAgent: info.userAgent,
    referrer: info.referrer,
    leadSource: "AI Chat",
    status: "new",
  });

  notifyAdmin("meeting", record);
  sendCustomerConfirmation("meeting", record);

  return ok(res, record);
};

/* ---------------- APPLICATION ---------------- */
exports.createApplication = (req, res) => {
  const { ok: valid, data, errors } = validate(req.body, {
    name: { required: true, minLen: 2, label: "Name" },
    email: { required: true, email: true, label: "Email" },
    phone: { required: true, phone: true, label: "Phone" },
    role: { required: true, maxLen: 120, label: "Role" },
    experience: { required: true, maxLen: 60, label: "Experience" },
    portfolio: { maxLen: 500 },
    country: { maxLen: 80 },
    lang: { maxLen: 8 },
    sessionId: { maxLen: 64 },
    page: { maxLen: 300 },
    device: { maxLen: 60 },
    browser: { maxLen: 60 },
    website: { maxLen: 0 },
  });
  if (!valid) return bad(res, errors);

  const info = clientInfo(req);
  const record = db.insert("applications", {
    ...data,
    ip: info.ip,
    userAgent: info.userAgent,
    referrer: info.referrer,
    leadSource: "AI Chat",
    status: "new",
  });

  notifyAdmin("application", record);
  return ok(res, record);
};

/* ---------------- HANDOFF ---------------- */
exports.createHandoff = (req, res) => {
  const { ok: valid, data, errors } = validate(req.body, {
    name: { required: true, minLen: 2, label: "Name" },
    email: { required: true, email: true, label: "Email" },
    message: { required: true, minLen: 3, maxLen: 3000, label: "Message" },
    reason: { maxLen: 120 },
    lang: { maxLen: 8 },
    sessionId: { maxLen: 64 },
    page: { maxLen: 300 },
    device: { maxLen: 60 },
    browser: { maxLen: 60 },
    website: { maxLen: 0 },
  });
  if (!valid) return bad(res, errors);

  const info = clientInfo(req);
  const record = db.insert("handoffs", {
    ...data,
    ip: info.ip,
    userAgent: info.userAgent,
    referrer: info.referrer,
    leadSource: "AI Chat",
    status: "new",
  });

  notifyAdmin("handoff", record);
  return ok(res, record);
};

exports.createFeedback = (req, res) => {
  const { ok: valid, data } = validate(req.body, {
    value: { required: true, maxLen: 12, label: "Feedback" },
    messageId: { maxLen: 64 },
    messageText: { maxLen: 1500 },
    intent: { maxLen: 60 },
    sessionId: { maxLen: 64 },
  });
  if (!valid) return res.status(400).json({ ok: false });
  const record = db.insert("feedback", data);
  return ok(res, record);
};
