import type { TextOptions, TextOperation } from "./types";
import { toNumber, escapeHtml } from "../../utils";

function buildInvoice(options: TextOptions, input: string): string {
  const from = String(options.from ?? "Your Studio");
  const to = String(options.to ?? "Client Name");
  const number = String(options.number ?? "INV-001");
  const amount = toNumber(options.amount, 0);
  const tax = toNumber(options.tax, 0);
  const total = amount * (1 + tax / 100);
  const notes = String(options.notes ?? input ?? "");
  return `<article style="max-width:720px;margin:0 auto;font-family:system-ui,sans-serif;color:#12130f">\n  <header style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12130f;padding-bottom:24px">\n    <div><h1 style="margin:0;font-size:32px">Invoice</h1><p style="margin:8px 0 0">${escapeHtml(number)}</p></div>\n    <div style="text-align:right"><strong>${escapeHtml(from)}</strong><p style="margin:8px 0 0">Issued ${new Date().toLocaleDateString()}</p></div>\n  </header>\n  <p style="margin:32px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Billed to</p>\n  <p style="margin:0"><strong>${escapeHtml(to)}</strong></p>\n  <table style="width:100%;margin:40px 0;border-collapse:collapse"><thead><tr style="text-align:left;border-bottom:1px solid #ddd"><th style="padding:12px 0">Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td style="padding:16px 0">Professional services</td><td style="text-align:right">$${amount.toFixed(2)}</td></tr><tr><td style="padding:8px 0">Tax (${tax}%)</td><td style="text-align:right">$${(total - amount).toFixed(2)}</td></tr><tr style="border-top:2px solid #12130f;font-size:20px"><td style="padding:16px 0"><strong>Total</strong></td><td style="text-align:right"><strong>$${total.toFixed(2)}</strong></td></tr></tbody></table>\n  <p style="color:#666;font-size:14px">${escapeHtml(notes)}</p>\n</article>`;
}

function buildBusinessQuote(options: TextOptions, input: string): string {
  const from = String(options.from ?? "Your Studio");
  const to = String(options.to ?? "Client Name");
  const number = String(options.number ?? "QT-001");
  const amount = toNumber(options.amount, 0);
  const tax = toNumber(options.tax, 0);
  const total = amount * (1 + tax / 100);
  const valid = String(options.valid ?? "30 days");
  const notes = String(options.notes ?? input ?? "");
  return `<article style="max-width:720px;margin:0 auto;font-family:system-ui,sans-serif;color:#12130f">\n  <header style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12130f;padding-bottom:24px">\n    <div><h1 style="margin:0;font-size:32px">Quote</h1><p style="margin:8px 0 0">${escapeHtml(number)}</p></div>\n    <div style="text-align:right"><strong>${escapeHtml(from)}</strong><p style="margin:8px 0 0">Issued ${new Date().toLocaleDateString()}</p><p style="margin:4px 0 0">Valid for ${escapeHtml(valid)}</p></div>\n  </header>\n  <p style="margin:32px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Prepared for</p>\n  <p style="margin:0"><strong>${escapeHtml(to)}</strong></p>\n  <table style="width:100%;margin:40px 0;border-collapse:collapse"><thead><tr style="text-align:left;border-bottom:1px solid #ddd"><th style="padding:12px 0">Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td style="padding:16px 0">Quoted work</td><td style="text-align:right">$${amount.toFixed(2)}</td></tr><tr><td style="padding:8px 0">Tax (${tax}%)</td><td style="text-align:right">$${(total - amount).toFixed(2)}</td></tr><tr style="border-top:2px solid #12130f;font-size:20px"><td style="padding:16px 0"><strong>Total</strong></td><td style="text-align:right"><strong>$${total.toFixed(2)}</strong></td></tr></tbody></table>\n  <p style="color:#666;font-size:14px;white-space:pre-line">${escapeHtml(notes)}</p>\n</article>`;
}

function buildReceipt(options: TextOptions, input: string): string {
  const from = String(options.from ?? "Your Business");
  const to = String(options.to ?? "Customer");
  const number = String(options.number ?? "RCT-001");
  const amount = toNumber(options.amount, 0);
  const tax = toNumber(options.tax, 0);
  const method = String(options.method ?? "Card");
  const notes = String(options.notes ?? input ?? "");
  const taxPortion = tax > 0 ? amount * (tax / (100 + tax)) : 0;
  return `<article style="max-width:720px;margin:0 auto;font-family:system-ui,sans-serif;color:#12130f">\n  <header style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12130f;padding-bottom:24px">\n    <div><h1 style="margin:0;font-size:32px">Receipt</h1><p style="margin:8px 0 0">${escapeHtml(number)}</p></div>\n    <div style="text-align:right"><strong>${escapeHtml(from)}</strong><p style="margin:8px 0 0">${new Date().toLocaleDateString()}</p></div>\n  </header>\n  <p style="margin:32px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Received from</p>\n  <p style="margin:0"><strong>${escapeHtml(to)}</strong></p>\n  <table style="width:100%;margin:40px 0;border-collapse:collapse"><tbody><tr><td style="padding:12px 0">Payment method</td><td style="text-align:right">${escapeHtml(method)}</td></tr>${tax > 0 ? `<tr><td style="padding:8px 0">Tax included (${tax}%)</td><td style="text-align:right">$${taxPortion.toFixed(2)}</td></tr>` : ""}<tr style="border-top:2px solid #12130f;font-size:20px"><td style="padding:16px 0"><strong>Total paid</strong></td><td style="text-align:right"><strong>$${amount.toFixed(2)}</strong></td></tr></tbody></table>\n  <p style="color:#666;font-size:14px;white-space:pre-line">${escapeHtml(notes)}</p>\n</article>`;
}

function buildPurchaseOrder(options: TextOptions, input: string): string {
  const company = String(options.company ?? "Your Company");
  const supplier = String(options.supplier ?? "Supplier");
  const number = String(options.number ?? "PO-001");
  const amount = toNumber(options.amount, 0);
  const tax = toNumber(options.tax, 0);
  const total = amount * (1 + tax / 100);
  const delivery = String(options.delivery ?? "");
  const notes = String(options.notes ?? input ?? "");
  return `<article style="max-width:720px;margin:0 auto;font-family:system-ui,sans-serif;color:#12130f">\n  <header style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12130f;padding-bottom:24px">\n    <div><h1 style="margin:0;font-size:32px">Purchase Order</h1><p style="margin:8px 0 0">${escapeHtml(number)}</p></div>\n    <div style="text-align:right"><strong>${escapeHtml(company)}</strong><p style="margin:8px 0 0">${new Date().toLocaleDateString()}</p></div>\n  </header>\n  <p style="margin:32px 0 8px;font-size:12px;text-transform:uppercase;letter-spacing:.08em">Supplier</p>\n  <p style="margin:0"><strong>${escapeHtml(supplier)}</strong></p>\n  ${delivery ? `<p style="margin:16px 0 0;font-size:14px;color:#666">Deliver to: ${escapeHtml(delivery)}</p>` : ""}\n  <table style="width:100%;margin:40px 0;border-collapse:collapse"><thead><tr style="text-align:left;border-bottom:1px solid #ddd"><th style="padding:12px 0">Description</th><th style="text-align:right">Amount</th></tr></thead><tbody><tr><td style="padding:16px 0">Goods and services</td><td style="text-align:right">$${amount.toFixed(2)}</td></tr><tr><td style="padding:8px 0">Tax (${tax}%)</td><td style="text-align:right">$${(total - amount).toFixed(2)}</td></tr><tr style="border-top:2px solid #12130f;font-size:20px"><td style="padding:16px 0"><strong>Total</strong></td><td style="text-align:right"><strong>$${total.toFixed(2)}</strong></td></tr></tbody></table>\n  <p style="color:#666;font-size:14px;white-space:pre-line">${escapeHtml(notes)}</p>\n</article>`;
}

function buildPaymentReminder(options: TextOptions, input: string): string {
  const from = String(options.from ?? "Your Business");
  const client = String(options.client ?? "Client");
  const invoice = String(options.invoice ?? "INV-001");
  const amount = toNumber(options.amount, 0);
  const due = String(options.due ?? "");
  const tone = String(options.tone ?? "friendly");
  const note = String(options.notes ?? input ?? "").trim();
  const opening =
    tone === "firm"
      ? `I am writing about invoice ${invoice} for $${amount.toFixed(2)}, which was due${due ? ` on ${due}` : ""}. It remains unpaid.`
      : tone === "professional"
        ? `This is a reminder that invoice ${invoice} for $${amount.toFixed(2)} was due${due ? ` on ${due}` : ""}.`
        : `I hope you are well. A quick reminder that invoice ${invoice} for $${amount.toFixed(2)} was due${due ? ` on ${due}` : ""}.`;
  const close =
    tone === "firm"
      ? "Please confirm when payment will be made. If there is an issue with the invoice, let me know so we can resolve it."
      : "If the payment is already on its way, please ignore this note. I am happy to resend the invoice if needed.";
  return `Subject: Payment reminder — Invoice ${invoice}\n\nHello ${client},\n\n${opening}\n\n${note ? `${note}\n\n` : ""}${close}\n\nBest regards,\n${from}`;
}

function buildProposal(options: TextOptions, input: string): string {
  const company = String(options.company ?? "Your Company");
  const client = String(options.client ?? "Client");
  const project = String(options.project ?? "Project");
  const budget = String(options.budget ?? "To be agreed");
  const timeline = String(options.timeline ?? "To be agreed");
  const scope = String(options.notes ?? input ?? "").trim();
  return `# ${project}\n\nPrepared for ${client} by ${company}\n\n## Overview\nThis proposal outlines the work, timeline and investment for ${project}. The goal is a clear, practical process with defined deliverables and a straightforward handoff.\n\n## Scope and deliverables\n${scope || "Discovery, planning, production and final delivery."}\n\n## Timeline\n${timeline}\n\n## Investment\n${budget}\n\n## Next steps\nReview this proposal and reply with any questions. Once approved, we will confirm the schedule and begin with a short kickoff.\n`;
}

function buildSignature(options: TextOptions): string {
  const name = String(options.name ?? "Alex Morgan");
  const role = String(options.role ?? "Product Designer");
  const company = String(options.company ?? "Studio");
  const email = String(options.email ?? "alex@example.com");
  const phone = String(options.phone ?? "");
  const site = String(options.site ?? "");
  return `<table cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;color:#222;font-size:14px">\n  <tr>\n    <td style="padding-right:18px;border-right:2px solid #c6f24e"><strong style="font-size:17px">${escapeHtml(name)}</strong><br>${escapeHtml(role)}<br>${escapeHtml(company)}</td>\n    <td style="padding-left:18px;line-height:1.7">${email ? `<a href="mailto:${escapeHtml(email)}" style="color:#222">${escapeHtml(email)}</a><br>` : ""}${phone ? `${escapeHtml(phone)}<br>` : ""}${site ? `<a href="${escapeHtml(site)}" style="color:#222">${escapeHtml(site)}</a>` : ""}</td>\n  </tr>\n</table>`;
}

function buildResume(options: TextOptions, input: string): string {
  const name = String(options.name ?? input.split("\n")[0] ?? "Your Name");
  const role = String(options.role ?? "Your Role");
  const email = String(options.email ?? "you@example.com");
  const skills = String(
    options.skills ?? "Communication, Problem solving, Project management",
  )
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
  const summary = String(
    options.summary ??
      "Motivated professional with a track record of delivering thoughtful work and improving outcomes.",
  );
  return `${name.toUpperCase()}\n${role}\n${email}\n\nSUMMARY\n${summary}\n\nEXPERIENCE\nCompany — Role (2022–Present)\n• Delivered projects on time and improved key outcomes.\n• Collaborated across teams and communicated clearly.\n\nCompany — Role (2019–2022)\n• Built repeatable processes and documented them.\n• Contributed to measurable growth.\n\nSKILLS\n${skills.join(" · ")}\n\nEDUCATION\nDegree, Institution`;
}

function buildCoverLetter(options: TextOptions, input: string): string {
  const name = String(options.name ?? input.split("\n")[0] ?? "Your Name");
  const role = String(options.role ?? "the role");
  const company = String(options.company ?? "the company");
  const skills = String(
    options.skills ?? "clear communication and careful execution",
  );
  return `Dear Hiring Team,\n\nI am writing to apply for ${role} at ${company}. I have followed your work with interest and believe my experience with ${skills} would help your team move faster.\n\nIn my recent work, I have owned projects end to end, collaborated with cross-functional partners, and focused on outcomes rather than output. I enjoy learning quickly and making complex work feel simple.\n\nI would welcome the chance to discuss how I can contribute to ${company}. Thank you for your time and consideration.\n\nSincerely,\n${name}`;
}

export const businessOperations = {
  signature: ({ options }) => {
    return buildSignature(options);
  },
  invoice: ({ options, text }) => {
    return buildInvoice(options, text);
  },
  "business-quote": ({ options, text }) => {
    return buildBusinessQuote(options, text);
  },
  receipt: ({ options, text }) => {
    return buildReceipt(options, text);
  },
  "purchase-order": ({ options, text }) => {
    return buildPurchaseOrder(options, text);
  },
  "payment-reminder": ({ options, text }) => {
    return buildPaymentReminder(options, text);
  },
  proposal: ({ options, text }) => {
    return buildProposal(options, text);
  },
  "cover-letter": ({ options, text }) => {
    return buildCoverLetter(options, text);
  },
  resume: ({ options, text }) => {
    return buildResume(options, text);
  },
  meeting: ({ text }) => {
    const lines = text.split(/\r?\n/).filter(Boolean);
    return `MEETING SUMMARY\n\nDecisions\n${
      lines
        .slice(0, 3)
        .map((line) => `• ${line}`)
        .join("\n") || "• "
    }\n\nAction items\n${
      lines
        .slice(3)
        .map((line) => `☐ ${line}`)
        .join("\n") || "☐ "
    }\n\nNext step: share this summary with attendees and confirm owners.`;
  },
  notepad: ({ text }) => {
    return text;
  },
} satisfies Record<string, TextOperation>;
