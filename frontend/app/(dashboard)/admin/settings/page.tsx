"use client";

import { useEffect, useState } from "react";
import sectionStyles from "@/app/components/admin/course-builder/sections/Section.module.css";
import panelStyles from "@/app/components/admin/course-detail/TabPanel.module.css";
import pageStyles from "@/app/components/admin/course-builder/CourseBuilderPage.module.css";
import { getAdminSettings, updateAdminSettings, type AdminSettings } from "@/app/lib/adminApi";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getAdminSettings()
      .then(setSettings)
      .catch(() => setError("Failed to load settings"));
  }, []);

  const set = (patch: Partial<AdminSettings>) => {
    setSaved(false);
    setSettings((s) => (s ? { ...s, ...patch } : s));
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminSettings(settings);
      setSettings(updated);
      setSaved(true);
    } catch {
      setError("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className={pageStyles.page}>
        <p>{error || "Loading settings…"}</p>
      </div>
    );
  }

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.header}>
        <div>
          <p className={pageStyles.eyebrow}>Admin</p>
          <h1 className={pageStyles.title}>Settings</h1>
        </div>
        <button
          className={pageStyles.primaryBtn}
          onClick={save}
          disabled={saving}
        >
          {saving ? "Saving…" : saved ? "Saved ✓" : "Save Changes"}
        </button>
      </div>
      {error && <p style={{ color: "#c0392b" }}>{error}</p>}

      <div className={panelStyles.panel}>
        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>General</h4>
          <div className={sectionStyles.formRow2}>
            <label className={sectionStyles.formLabel}>
              School Name
              <input
                className={sectionStyles.formInput}
                value={settings.schoolName}
                onChange={(e) => set({ schoolName: e.target.value })}
              />
            </label>
            <label className={sectionStyles.formLabel}>
              Support Email
              <input
                className={sectionStyles.formInput}
                type="email"
                value={settings.supportEmail}
                onChange={(e) => set({ supportEmail: e.target.value })}
              />
            </label>
          </div>
          <div className={sectionStyles.formRow2}>
            <label className={sectionStyles.formLabel}>
              Default Currency
              <select
                className={sectionStyles.formSelect}
                value={settings.currency}
                onChange={(e) => set({ currency: e.target.value })}
              >
                <option value="USD">USD</option>
                <option value="INR">INR</option>
                <option value="EUR">EUR</option>
              </select>
            </label>
            <label className={sectionStyles.formLabel}>
              Timezone
              <input
                className={sectionStyles.formInput}
                value={settings.timezone}
                onChange={(e) => set({ timezone: e.target.value })}
              />
            </label>
          </div>
        </div>

        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>Notifications</h4>
          <div className={sectionStyles.formRow2}>
            <label className={sectionStyles.formLabel}>
              New Enrollment Alerts
              <select
                className={sectionStyles.formSelect}
                value={settings.enrollmentAlerts ? "on" : "off"}
                onChange={(e) => set({ enrollmentAlerts: e.target.value === "on" })}
              >
                <option value="on">Enabled</option>
                <option value="off">Disabled</option>
              </select>
            </label>
            <label className={sectionStyles.formLabel}>
              Assignment Submission Alerts
              <select
                className={sectionStyles.formSelect}
                value={settings.assignmentAlerts ? "on" : "off"}
                onChange={(e) => set({ assignmentAlerts: e.target.value === "on" })}
              >
                <option value="on">Enabled</option>
                <option value="off">Disabled</option>
              </select>
            </label>
          </div>
        </div>

        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>Payment Gateway</h4>
          <p className={panelStyles.description} style={{ marginBottom: 12 }}>
            API keys are configured via server environment variables (.env) — they are never stored
            in the database. The active provider below is used for checkout order creation.
          </p>
          <div className={sectionStyles.formRow2}>
            <label className={sectionStyles.formLabel}>
              Provider
              <select
                className={sectionStyles.formSelect}
                value={settings.paymentProvider}
                onChange={(e) => set({ paymentProvider: e.target.value })}
              >
                <option value="stripe">Stripe</option>
                <option value="razorpay">Razorpay</option>
              </select>
            </label>
            <label className={sectionStyles.formLabel}>
              API Key
              <input
                className={sectionStyles.formInput}
                placeholder="Configured via .env"
                disabled
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
