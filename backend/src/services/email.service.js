import nodemailer from "nodemailer";
import env from "../config/env.js";

const hasSmtp = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
const useResend = Boolean(env.resend.apiKey);

// Render free tier blocks outbound SMTP ports (25/465/587), so when
// RESEND_API_KEY is set we send over Resend's HTTPS API (port 443) instead.
const transporter = !useResend && hasSmtp
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    })
  : null;

if (useResend) {
  console.log("✅ Resend API configured — emails will be sent over HTTPS");
} else if (transporter) {
  transporter.verify()
    .then(() => console.log("✅ SMTP configured and ready"))
    .catch((err) => console.error("❌ SMTP verification failed:", err.message));
} else {
  console.warn("⚠️  SMTP not configured — emails will only be logged to console");
}

const sendViaResend = async ({ to, subject, html, text }) => {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.resend.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.smtp.from,
      to,
      subject,
      html,
      text,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API error ${res.status}: ${body}`);
  }
  return res.json();
};

export const sendMail = async ({ to, subject, html, text }) => {
  if (useResend) return sendViaResend({ to, subject, html, text });
  if (!transporter) {
    if (env.isProd) {
      throw new Error("SMTP is not configured — cannot send email in production");
    }
    // Dev fallback: no SMTP configured — log instead of sending
    console.log(`\n📧 [EMAIL DEV] To: ${to} | Subject: ${subject}\n${text}\n`);
    return { dev: true };
  }
  return transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    html,
    text,
  });
};

export const sendOtpEmail = async (email, otp, purpose = "signup") => {
  const isReset = purpose === "password_reset";
  const subject = isReset
    ? "AYM Yoga School — Password Reset Code"
    : "AYM Yoga School — Verify Your Email";
  const text = `Your verification code is ${otp}. It expires in 10 minutes.`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
      <h2 style="color:#4a5568">AYM Yoga School</h2>
      <p>Your verification code is:</p>
      <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#2d3748">${otp}</p>
      <p>This code expires in <strong>10 minutes</strong>. If you did not request it, ignore this email.</p>
    </div>`;
  return sendMail({ to: email, subject, html, text });
};

export const sendWelcomeEmail = async (email, name) => {
  return sendMail({
    to: email,
    subject: "Welcome to AYM Yoga School",
    text: `Hi ${name}, your account has been created successfully.`,
    html: `<p>Hi ${name},</p><p>Your AYM Yoga School account is ready. Happy learning!</p>`,
  });
};

const layout = (title, body) => `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#2d3748">
    <h2 style="color:#4a5568">AYM Yoga School</h2>
    <h3>${title}</h3>
    ${body}
    <hr style="border:none;border-top:1px solid #e2e8f0"/>
    <p style="font-size:12px;color:#718096">AYM Yoga School LMS — you received this because you have an account.</p>
  </div>`;

export const sendEnrollmentEmail = async ({ to, name, courseTitle, isPaid = false }) => {
  return sendMail({
    to,
    subject: `You're enrolled: ${courseTitle}`,
    text: `Hi ${name}, you are now enrolled in ${courseTitle}. Start learning today!`,
    html: layout(
      "Enrollment confirmed",
      `<p>Hi ${name},</p><p>Your enrollment in <strong>${courseTitle}</strong> is confirmed.${isPaid ? " Payment received — thank you!" : ""}</p><p>Log in to your dashboard to start learning.</p>`
    ),
  });
};

export const sendPaymentReceiptEmail = async ({ to, name, courseTitle, amount, currency }) => {
  return sendMail({
    to,
    subject: `Payment received — ${courseTitle}`,
    text: `Hi ${name}, we received your payment of ${currency} ${amount} for ${courseTitle}.`,
    html: layout(
      "Payment receipt",
      `<p>Hi ${name},</p><p>We received your payment of <strong>${currency} ${amount}</strong> for <strong>${courseTitle}</strong>.</p><p>Your enrollment is now active.</p>`
    ),
  });
};

export const sendAssignmentFeedbackEmail = async ({ to, name, assignmentTitle, courseTitle, score, feedback }) => {
  return sendMail({
    to,
    subject: `Assignment reviewed: ${assignmentTitle}`,
    text: `Hi ${name}, your submission for ${assignmentTitle} (${courseTitle}) has been reviewed.${score != null ? ` Score: ${score}.` : ""}${feedback ? ` Feedback: ${feedback}` : ""}`,
    html: layout(
      "Assignment reviewed",
      `<p>Hi ${name},</p><p>Your submission for <strong>${assignmentTitle}</strong> in <strong>${courseTitle}</strong> has been reviewed.${score != null ? ` Score: <strong>${score}</strong>.` : ""}</p>${feedback ? `<p>Feedback: ${feedback}</p>` : ""}`
    ),
  });
};

export const sendCertificateEmail = async ({ to, name, courseTitle, certificateNumber }) => {
  return sendMail({
    to,
    subject: `Certificate issued: ${courseTitle}`,
    text: `Congratulations ${name}! Your certificate for ${courseTitle} (${certificateNumber}) is ready.`,
    html: layout(
      "Certificate issued",
      `<p>Congratulations ${name}!</p><p>Your certificate for <strong>${courseTitle}</strong> has been issued.</p><p>Certificate number: <strong>${certificateNumber}</strong></p><p>Download it from your dashboard.</p>`
    ),
  });
};

export const sendClassScheduledEmail = async ({
  to,
  name,
  title,
  courseTitle,
  scheduledAt,
  joinUrl,
  instructorName,
}) => {
  const when = new Date(scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  return sendMail({
    to,
    subject: `New live class: ${title} — ${when}`,
    text: `Hi ${name}, a new live class "${title}"${courseTitle ? ` for ${courseTitle}` : ""} is scheduled on ${when}${instructorName ? ` with ${instructorName}` : ""}. Join: ${joinUrl}`,
    html: layout(
      "New live class scheduled",
      `<p>Hi ${name},</p><p>A new live class <strong>${title}</strong>${courseTitle ? ` for <strong>${courseTitle}</strong>` : ""} is scheduled on <strong>${when}</strong>${instructorName ? ` with ${instructorName}` : ""}.</p><p><a href="${joinUrl}">Join the class</a></p>`
    ),
  });
};

export const sendClassStartingEmail = async ({ to, name, title, courseTitle, scheduledAt, joinUrl }) => {
  const when = new Date(scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  return sendMail({
    to,
    subject: `Starting soon: ${title} — ${when}`,
    text: `Hi ${name}, "${title}"${courseTitle ? ` (${courseTitle})` : ""} starts in about 5 minutes at ${when}. Join: ${joinUrl}`,
    html: layout(
      "Class starting soon",
      `<p>Hi ${name},</p><p><strong>${title}</strong>${courseTitle ? ` for <strong>${courseTitle}</strong>` : ""} starts in about <strong>5 minutes</strong> (${when}).</p><p><a href="${joinUrl}">Join the class</a></p>`
    ),
  });
};

export const sendClassStartedEmail = async ({ to, name, title, courseTitle, joinUrl }) => {
  return sendMail({
    to,
    subject: `Live now: ${title}`,
    text: `Hi ${name}, "${title}"${courseTitle ? ` (${courseTitle})` : ""} has started — join now: ${joinUrl}`,
    html: layout(
      "Class started",
      `<p>Hi ${name},</p><p><strong>${title}</strong>${courseTitle ? ` for <strong>${courseTitle}</strong>` : ""} has started.</p><p><a href="${joinUrl}">Join the class</a></p>`
    ),
  });
};

export const sendClassApprovedEmail = async ({ to, name, title, courseTitle, scheduledAt, joinUrl }) => {
  const when = scheduledAt
    ? new Date(scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "";
  return sendMail({
    to,
    subject: `Class approved: ${title}`,
    text: `Hi ${name}, your class "${title}"${courseTitle ? ` for ${courseTitle}` : ""} scheduled on ${when} has been approved.${joinUrl ? ` Join: ${joinUrl}` : ""}`,
    html: layout(
      "Class approved",
      `<p>Hi ${name},</p><p>Your class <strong>${title}</strong>${courseTitle ? ` for <strong>${courseTitle}</strong>` : ""} scheduled on <strong>${when}</strong> has been <strong>approved</strong>.</p>${joinUrl ? `<p><a href="${joinUrl}">Join the class</a></p>` : ""}`
    ),
  });
};

export const sendClassRejectedEmail = async ({ to, name, title, courseTitle, scheduledAt }) => {
  const when = scheduledAt
    ? new Date(scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "";
  return sendMail({
    to,
    subject: `Class not approved: ${title}`,
    text: `Hi ${name}, your class "${title}"${courseTitle ? ` for ${courseTitle}` : ""} scheduled on ${when} was not approved by the admin.`,
    html: layout(
      "Class not approved",
      `<p>Hi ${name},</p><p>Your class <strong>${title}</strong>${courseTitle ? ` for <strong>${courseTitle}</strong>` : ""} scheduled on <strong>${when}</strong> was not approved by the admin.</p>`
    ),
  });
};

export const sendClassAcceptedEmail = async ({ to, name, title, courseTitle, scheduledAt }) => {
  const when = scheduledAt
    ? new Date(scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "";
  return sendMail({
    to,
    subject: `Class accepted: ${title}`,
    text: `Hi ${name}, the instructor has accepted "${title}"${courseTitle ? ` for ${courseTitle}` : ""} scheduled on ${when}.`,
    html: layout(
      "Class accepted",
      `<p>Hi ${name},</p><p>The instructor has <strong>accepted</strong> <strong>${title}</strong>${courseTitle ? ` for <strong>${courseTitle}</strong>` : ""} scheduled on <strong>${when}</strong>.</p>`
    ),
  });
};

export const sendContactAdminEmail = async ({ to, name, email, subject, message }) => {
  return sendMail({
    to,
    subject: `New contact message${subject ? `: ${subject}` : ""}`,
    text: `${name} <${email}> sent a message${subject ? ` (${subject})` : ""}:\n\n${message}`,
    html: layout(
      "New contact message",
      `<p><strong>${name}</strong> &lt;${email}&gt; sent a message${subject ? ` — <strong>${subject}</strong>` : ""}:</p><p style="white-space:pre-wrap">${message}</p>`
    ),
  });
};

export const sendContactAutoReplyEmail = async ({ to, name }) => {
  return sendMail({
    to,
    subject: "We received your message — AYM Yoga School",
    text: `Hi ${name}, thanks for reaching out! We've received your message and will get back to you within one business day.`,
    html: layout(
      "Message received",
      `<p>Hi ${name},</p><p>Thanks for reaching out! We've received your message and will get back to you within <strong>one business day</strong>.</p><p>— Team AYM Yoga School</p>`
    ),
  });
};

export const sendMeetingReminderEmail = async ({ to, name, title, courseTitle, scheduledAt, joinUrl }) => {
  const when = new Date(scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  return sendMail({
    to,
    subject: `Reminder: ${title} — ${when}`,
    text: `Hi ${name}, reminder: "${title}" (${courseTitle}) starts at ${when}. Join: ${joinUrl}`,
    html: layout(
      "Class reminder",
      `<p>Hi ${name},</p><p>Reminder: <strong>${title}</strong> for <strong>${courseTitle}</strong> starts at <strong>${when}</strong>.</p><p><a href="${joinUrl}">Join the class</a></p>`
    ),
  });
};

export const sendNewsletterWelcomeEmail = async (email) => {
  return sendMail({
    to: email,
    subject: "Welcome to AYM Yoga School",
    text: "Thanks for subscribing! You'll get yoga tips, new courses, and blog updates from AYM Yoga School.",
    html: layout(
      "Welcome aboard",
      `<p>Hi there,</p><p>Thanks for subscribing to <strong>AYM Yoga School</strong>!</p><p>You'll get yoga tips, new course announcements, and blog updates — no spam, unsubscribe anytime.</p><p>— Team AYM Yoga School</p>`
    ),
  });
};

export const sendCourseAnnouncementEmail = async ({ to, name, courseTitle, courseUrl, shortDescription }) => {
  return sendMail({
    to,
    subject: `New course: ${courseTitle} — AYM Yoga School`,
    text: `${courseTitle} — ${shortDescription || ""} Enroll here: ${courseUrl}`,
    html: layout(
      "New course alert",
      `<p>Hi ${name || "there"},</p><p>A new course is now open for enrollment at <strong>AYM Yoga School</strong>:</p><p><strong>${courseTitle}</strong></p><p>${shortDescription || ""}</p><p><a href="${courseUrl}">View course & enroll</a></p>`
    ),
  });
};
