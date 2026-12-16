import styles from "./StatusBadge.module.css";

export type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral";

interface StatusBadgeProps {
  label: string;
  variant: BadgeVariant;
}

export default function StatusBadge({ label, variant }: StatusBadgeProps) {
  return <span className={`${styles.badge} ${styles[variant]}`}>{label}</span>;
}

// ---- Domain status -> variant mappers ----
// Centralizing these here avoids re-deriving badge colors per page.

export function getCourseStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "active":
      return "success";
    case "draft":
      return "neutral";
    case "inactive":
      return "danger";
    default:
      return "neutral";
  }
}

export function getSubmissionStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "approved":
    case "completed":
      return "success";
    case "submitted":
    case "under-review":
    case "resubmitted":
      return "info";
    case "revision-required":
      return "danger";
    case "not-submitted":
    default:
      return "neutral";
  }
}

export function getPaymentStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "paid":
      return "success";
    case "pending":
      return "warning";
    case "refunded":
    case "failed":
      return "danger";
    default:
      return "neutral";
  }
}

export function getPerformanceStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "on-track":
    case "course-completed":
      return "success";
    case "assignment-pending":
      return "warning";
    case "needs-attention":
    case "revision-required":
      return "danger";
    default:
      return "neutral";
  }
}

export function getEnrollmentStatusVariant(status: string): BadgeVariant {
  return status === "completed" ? "success" : "info";
}

export function getAccountStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case "active":
      return "success";
    case "suspended":
      return "danger";
    case "inactive":
      return "neutral";
    default:
      return "neutral";
  }
}

export function formatStatusLabel(status: string): string {
  return status
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
