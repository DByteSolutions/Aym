"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, RefreshCw, ChevronLeft, ChevronRight, ScrollText } from "lucide-react";
import { getAdminLogs, type ActivityLogEntry } from "@/app/lib/adminApi";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import styles from "./CoursesList.module.css";
import logStyles from "./LogsList.module.css";

const PAGE_SIZE = 20;

const statusVariant = (code: number) => {
  if (code >= 500) return logStyles.badgeError;
  if (code >= 400) return logStyles.badgeWarn;
  return logStyles.badgeOk;
};

const methodVariant = (method: string) => {
  if (method === "DELETE") return logStyles.methodDelete;
  if (method === "POST" || method === "PUT" || method === "PATCH") return logStyles.methodWrite;
  return logStyles.methodRead;
};

const roleLabel = (role: string) =>
  role === "admin" ? "Admin" : role === "instructor" ? "Instructor" : role === "user" ? "Student" : "Guest";

export default function LogsList() {
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");

  const load = useCallback(async (p = page) => {
    setLoading(true);
    try {
      const res = await getAdminLogs({
        page: p,
        limit: PAGE_SIZE,
        search: search || undefined,
        role: role || undefined,
        method: method || undefined,
        status: status || undefined,
      });
      setLogs(res.logs ?? []);
      setTotal(res.total ?? 0);
      setTotalPages(res.totalPages ?? 1);
      setPage(res.page ?? p);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, role, method, status]);

  useEffect(() => {
    const t = setTimeout(() => load(1), search ? 350 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, role, method, status]);

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Activity Logs</h2>
          <p className={styles.subtitle}>
            Every API request across the website — who did what, when, and from where.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.addBtn} onClick={() => load(page)} disabled={loading}>
            <RefreshCw size={15} className={loading ? logStyles.spinning : ""} /> Refresh
          </button>
        </div>
      </div>

      <div className={logStyles.filters}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by path or user email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className={logStyles.select} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="instructor">Instructor</option>
          <option value="user">Student</option>
        </select>
        <select className={logStyles.select} value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="">All methods</option>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>
        <select className={logStyles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="success">Success (2xx/3xx)</option>
          <option value="client">Client error (4xx)</option>
          <option value="error">Server error (5xx)</option>
        </select>
      </div>

      <div className={tableStyles.tableWrap}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Time</th>
              <th>User</th>
              <th>Role</th>
              <th>Method</th>
              <th>Path</th>
              <th>Status</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className={logStyles.cellTime}>{formatTime(l.createdAt)}</td>
                <td className={logStyles.cellStrong}>{l.userEmail}</td>
                <td>
                  <span className={logStyles.roleBadge}>{roleLabel(l.userRole)}</span>
                </td>
                <td>
                  <span className={`${logStyles.methodBadge} ${methodVariant(l.method)}`}>{l.method}</span>
                </td>
                <td className={logStyles.cellPath} title={l.path}>{l.path}</td>
                <td>
                  <span className={`${logStyles.statusBadge} ${statusVariant(l.statusCode)}`}>
                    {l.statusCode}
                  </span>
                </td>
                <td className={logStyles.cellMuted}>{l.ip || "—"}</td>
              </tr>
            ))}
            {!loading && logs.length === 0 && (
              <tr>
                <td colSpan={7} className={tableStyles.emptyCell}>
                  <ScrollText size={18} style={{ marginRight: 8, verticalAlign: "middle" }} />
                  No activity recorded yet.
                </td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={7} className={tableStyles.emptyCell}>Loading…</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={logStyles.pagination}>
        <span className={logStyles.pageInfo}>
          {total} entries — page {page} of {Math.max(totalPages, 1)}
        </span>
        <div className={logStyles.pageButtons}>
          <button
            type="button"
            className={logStyles.pageBtn}
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={16} /> Prev
          </button>
          <button
            type="button"
            className={logStyles.pageBtn}
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
