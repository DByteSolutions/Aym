"use client";
/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/app/lib/roleAuth";
import { useRef, createContext, useContext } from "react";
import { modules } from "../modules";
import css from "../editor.module.css";
import SignatureReveal from "@/app/components/home/SignatureReveal/SignatureReveal";
const root = "/admin/cms/";
const label = (s: string) =>
  modules[s] ||
  s
    .replace("page:", "")
    .replace(/([A-Z0-9]+)/g, " $1")
    .replaceAll("-", " ");
function Library({ pick }: { pick?: (s: string) => void }) {
  const [assets, set] = useState<any[]>([]),
    [q, search] = useState(""),
    [folderFilter, setFolderFilter] = useState("all"),
    [uploadFolder, setUploadFolder] = useState("cms"),
    [message, notify] = useState("");
  async function load(folder = folderFilter) {
    const query = folder && folder !== "all" ? `?folder=${encodeURIComponent(folder)}` : "";
    const r = await api(root + "media" + query);
    if (r.ok) set(r.data.data);
    else notify(r.data.message);
  }
  useEffect(() => {
    void Promise.resolve().then(() => load(folderFilter));
  }, [folderFilter]);
  async function upload(files: FileList | null, asDocument = false) {
    for (const f of Array.from(files ?? [])) {
      const body = new FormData();
      body.append(asDocument ? "file" : "image", f);
      body.append("folder", asDocument ? "documents" : uploadFolder);
      notify("Uploading " + f.name);
      try {
        const r = await fetch(
          process.env.NEXT_PUBLIC_API_URL +
            root +
            (asDocument ? "media/upload-document" : "media/upload-image"),
          { method: "POST", credentials: "include", body },
        );
        notify(r.ok ? "Uploaded" : (await r.json()).message);
      } catch {
        notify("Upload failed");
      }
    }
    await load();
  }
  return (
    <article
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void upload(e.dataTransfer.files);
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 12 }}>
        <label style={{ margin: 0 }}>
          Upload Folder
          <select value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)}>
            <option value="cms">General / Hero &amp; Gallery</option>
            <option value="banners">Banners</option>
            <option value="courses">Courses</option>
            <option value="instructors">Instructors</option>
            <option value="logos">Logos</option>
            <option value="certificates">Certificates</option>
            <option value="documents">Documents</option>
          </select>
        </label>
        <label style={{ margin: 0 }}>
          Drop or Upload Images
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            onChange={(e) => upload(e.target.files, false)}
          />
        </label>
        <label style={{ margin: 0 }}>
          Upload Documents / Certificates (PDF)
          <input
            type="file"
            accept="application/pdf,.pdf,.docx,.txt,image/*"
            multiple
            onChange={(e) => upload(e.target.files, true)}
          />
        </label>
      </div>
      {message && <p style={{ fontWeight: 600, color: "#913e00" }}>{message}</p>}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 12 }}>
        <input
          placeholder="Search by filename, folder or alt text"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select value={folderFilter} onChange={(e) => setFolderFilter(e.target.value)}>
          <option value="all">All Folders</option>
          <option value="cms">Hero &amp; Gallery (cms)</option>
          <option value="banners">Banners</option>
          <option value="courses">Courses</option>
          <option value="instructors">Instructors</option>
          <option value="logos">Logos</option>
          <option value="certificates">Certificates</option>
          <option value="documents">Documents</option>
        </select>
      </div>
      <div className={css.grid}>
        {assets
          .filter((a) =>
            [a.filename, a.folder, a.alt]
              .join(" ")
              .toLowerCase()
              .includes(q.toLowerCase()),
          )
          .map((a) => (
            <article key={a._id}>
              {String(a.mimeType || "").startsWith("image/") ? (
                <img src={a.url} alt={a.alt} />
              ) : (
                <div style={{ padding: 16, background: "#fff4e8", borderRadius: 8, textAlign: "center", fontWeight: 600 }}>
                  Document ({a.mimeType || "file"})
                </div>
              )}
              <small>
                {a.width ? `${a.width} × ${a.height} · ` : ""}
                {Math.ceil((a.size || 0) / 1024)} KB · {String(a.createdAt || "").slice(0, 10)}
                <br />
                {a.usage?.length ? `In use: ${a.usage.join(", ")}` : "Unused"}
              </small>
              {pick && <button onClick={() => pick(a.url)}>Use image</button>}
              {["filename", "folder", "alt"].map((k) => (
                <label key={k}>
                  {k}
                  <input
                    defaultValue={a[k]}
                    onBlur={async (e) => {
                      const r = await api(root + "media/" + a._id, {
                        method: "PATCH",
                        body: { [k]: e.target.value },
                      });
                      notify(r.ok ? "Updated" : r.data.message);
                    }}
                  />
                </label>
              ))}
              <button
                onClick={async () => {
                  if (confirm("Archive image?")) {
                    const r = await api(root + "media/" + a._id, {
                      method: "DELETE",
                    });
                    notify(r.ok ? "Archived" : r.data.message);
                    load();
                  }
                }}
              >
                Archive
              </button>
            </article>
          ))}
      </div>
    </article>
  );
}
const Options = createContext<{
  block: Record<string, string>;
  courses: { _id: string; title: string }[];
}>({ block: {}, courses: [] });
function Field({ name, value, change, sample, banner }: any) {
  const options = useContext(Options);
  const [picker, show] = useState(false);
  if (Array.isArray(value)) {
    const row =
      sample?.[0] ??
      (name === "blocks"
        ? options.block
        : name === "children"
          ? { label: "", href: "", visible: true }
          : banner);
    return (
      <article>
        <b>{label(name)}</b>
        {value.map((item, i) => (
          <details
            key={item.id ?? i}
            draggable
            onDragStart={(e) => {
              e.stopPropagation();
              e.dataTransfer.setData("text/plain", name + "|" + i);
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.stopPropagation();
              e.preventDefault();
              const [k, j] = e.dataTransfer.getData("text/plain").split("|");
              if (k !== name || !value[+j]) return;
              const a = [...value];
              a.splice(i, 0, ...a.splice(+j, 1));
              change(a);
            }}
          >
            <summary>
              ⠿ {i + 1} ·{" "}
              {item.name || item.title || item.question || item.label || name}{" "}
              {item.visible === false ? " · Hidden" : ""}
            </summary>
            <Field
              name={name + " row"}
              value={item}
              sample={row}
              banner={banner}
              change={(x: any) =>
                change(value.map((v, j) => (i === j ? x : v)))
              }
            />
            {name === "sections" ? (
              <a href={root + item.name}>Edit content</a>
            ) : (
              <>
                <button
                  onClick={() => {
                    if (confirm("Remove from draft?"))
                      change(value.filter((_, j) => i !== j));
                  }}
                >
                  Remove
                </button>
                {typeof item === "object" && typeof item.id !== "number" && (
                  <button
                    onClick={() =>
                      change([
                        ...value,
                        {
                          ...item,
                          ...(item.id ? { id: crypto.randomUUID() } : {}),
                          ...("visible" in item ? { visible: false } : {}),
                        },
                      ])
                    }
                  >
                    Duplicate
                  </button>
                )}
              </>
            )}
          </details>
        ))}
        {name !== "sections" && typeof row.id !== "number" && (
          <button
            onClick={() => {
              const next =
                typeof row === "string"
                  ? ""
                  : Object.fromEntries(
                      Object.entries(row).map(([k, v]) => [
                        k,
                        k === "id"
                          ? crypto.randomUUID()
                          : k === "visible"
                            ? false
                            : Array.isArray(v)
                              ? []
                              : typeof v === "string"
                                ? ""
                                : v,
                      ]),
                    );
              change([...value, next]);
            }}
          >
            + Add {label(name)}
          </button>
        )}
      </article>
    );
  }
  if (typeof value === "object")
    return (
      <>
        {Object.entries(value).map(([key, v]) => {
          if (
            key === "id" ||
            key === "order" ||
            key === "bg" ||
            (key === "name" && name === "sections row")
          )
            return null;
          const child = (
            <Field
              name={key}
              value={v}
              sample={sample?.[key]}
              banner={banner}
              change={(x: any) => change({ ...value, [key]: x })}
            />
          );
          return typeof v === "object" && !Array.isArray(v) ? (
            <details key={key}>
              <summary>{label(key)}</summary>
              {child}
            </details>
          ) : (
            <div key={key}>{child}</div>
          );
        })}
      </>
    );
  if (name === "courseId")
    return (
      <label>
        Associated course
        <select value={value} onChange={(e) => change(e.target.value)}>
          <option value="">None</option>
          {options.courses.map((c) => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>
      </label>
    );
  if (name === "placement" || name === "page")
    return (
      <label>
        {label(name)}
        <select value={value} onChange={(e) => change(e.target.value)}>
          <option value="">Select page</option>
          {[
            "home",
            "about-us",
            "contact-us",
            "course",
            "all-courses",
            "free-courses",
            "blog",
            "faq",
            "privacy-policy",
            "terms-of-service",
            "wishlist",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
    );
  const image =
    /image$|^src\d+|^poster|^logo$|^favicon$/i.test(name) &&
    !String(value).includes(".webm");
  return (
    <div>
      <label>
        {label(name)}{" "}
        {typeof value === "boolean" ? (
          <input
            type="checkbox"
            checked={value}
            onChange={(e) => change(e.target.checked)}
          />
        ) : name === "easing" ? (
          <select value={value} onChange={(e) => change(e.target.value)}>
            {["spatial", "linear", "ease-in-out"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ) : name === "playbackMode" ? (
          <select value={value} onChange={(e) => change(e.target.value)}>
            <option value="once-per-session">Once per page load (no replay while browsing)</option>
            <option value="every-visit">Every time the homepage appears</option>
          </select>
        ) : name === "backgroundColor" || name === "accentColor" ? (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="color"
              value={/^#[0-9a-fA-F]{6}$/.test(String(value)) ? value : "#faf4e9"}
              onChange={(e) => change(e.target.value)}
              style={{ width: 52, height: 38, padding: 2, cursor: "pointer" }}
            />
            <input
              type="text"
              value={value}
              onChange={(e) => change(e.target.value)}
              placeholder="#faf4e9"
            />
          </div>
        ) : typeof value === "number" ? (
          <input
            type="number"
            value={value}
            onChange={(e) => change(Number(e.target.value))}
          />
        ) : (
          <textarea
            rows={Math.min(8, 1 + Math.floor(value.length / 80))}
            value={value}
            onChange={(e) => change(e.target.value)}
          />
        )}
      </label>
      {image && (
        <>
          {value && <img width="140" src={value} alt="Preview" />}
          <button onClick={() => show(!picker)}>
            {picker ? "Close" : "Choose or upload image"}
          </button>
          {picker && (
            <Library
              pick={(url) => {
                change(url);
                show(false);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
export default function Editor() {
  const key = decodeURIComponent(useParams<{ module: string }>().module);
  const [info, set] = useState<any>(),
    [doc, update] = useState<any>(),
    [draft, edit] = useState<any>(),
    [history, list] = useState<any[]>([]),
    [msg, notify] = useState(""),
    [busy, lock] = useState(false),
    [preview, view] = useState(false),
    [width, size] = useState(1200),
    [q, search] = useState("");
  const path = root + "documents/" + encodeURIComponent(key);
  const dirty = JSON.stringify(draft) !== JSON.stringify(doc?.data?.draft);
  useEffect(() => {
    let live = true;
    async function load() {
      const r = await api(root + "overview");
      if (!live) return;
      if (!r.ok) {
        notify(r.data.message);
        return;
      }
      set(r.data.data);
      if (key === "history" || r.data.data.keys.includes(key)) {
        const d = await api(key === "history" ? root + "audit-logs" : path);
        if (!live) return;
        if (!d.ok) notify(d.data.message);
        else if (key === "history") list(d.data.data);
        else {
          update(d.data);
          edit(d.data.data.draft);
        }
      }
    }
    void load();
    return () => {
      live = false;
    };
  }, [key, path]);
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function save(action: string, version?: number) {
    if (action !== "draft" && !confirm(action + " " + key + "?")) return;
    lock(true);
    const r = await api(path + (action === "draft" ? "" : "/" + action), {
      method: action === "draft" ? "PUT" : "POST",
      body: {
        expected: doc.data.draftVersion,
        data: draft,
        version,
        summary: q,
      },
    });
    lock(false);
    if (!r.ok) {
      notify(r.data.message);
      return;
    }
    update({ ...doc, data: r.data.data });
    edit(r.data.data.draft);
    notify("Saved · revision " + r.data.data.draftVersion);
    list([]);
    search("");
  }
  const a = draft?.animation;
  const invalid =
    a &&
    (a.interval <= a.duration ||
      a.duration < 100 ||
      a.duration > 5000 ||
      a.interval < 1000 ||
      a.interval > 60000 ||
      a.initial < 0 ||
      a.initial >=
        Math.max(1, draft.galleryItems.filter((x: any) => x.visible).length));
  const [animPreviewNonce, setAnimPreviewNonce] = useState<number | null>(null);
  return (
    <main className={css.cms}>
      {animPreviewNonce !== null && key === "openingAnimation" && draft && (
        <SignatureReveal
          config={draft}
          previewNonce={animPreviewNonce}
          onComplete={() => setAnimPreviewNonce(null)}
        />
      )}
      <small>AYM / Content Management</small>
      <h1>{label(key)}</h1>
      <div role="status">{msg || (!info ? "Loading…" : "")}</div>
      {info && ["overview", "pages"].includes(key) && (
        <>
          {key === "overview" && (
            <div className={css.grid}>
              {Object.entries(info.stats).map(([k, v]) => (
                <article key={k}>
                  {label(k)}
                  <strong>{String(v)}</strong>
                </article>
              ))}
            </div>
          )}
          {[
            "homepage",
            "openingAnimation",
            "hero",
            "media",
            "banners",
            "navigation",
            "history",
            "contact",
            "seo",
            "footer",
          ].map((k) => (
            <a href={root + k} key={k}>
              {label(k)}
            </a>
          ))}
          <a href="/" target="_blank">
            Preview website ↗
          </a>
          <Link href="/admin/courses">Edit courses</Link>
          {key === "overview" && (
            <div className={css.grid}>
              <article>
                <b>Recently edited</b>
                {[...info.documents]
                  .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
                  .slice(0, 6)
                  .map((d) => (
                    <div key={d.key}>
                      <a href={root + d.key}>{label(d.key)}</a>
                      <small>{new Date(d.updatedAt).toLocaleString()}</small>
                    </div>
                  ))}
              </article>
              <article>
                <b>Recent publications</b>
                {info.activity.map((d: any) => (
                  <div key={d._id}>
                    <a href={root + d.entityId}>{label(d.entityId)}</a>
                    <small>{new Date(d.createdAt).toLocaleString()}</small>
                  </div>
                ))}
              </article>
              <article>
                <b>Drafts to review</b>
                {info.documents
                  .filter(
                    (d: any) =>
                      !d.archived && d.draftVersion !== d.publishedVersion,
                  )
                  .map((d: any) => (
                    <div key={d.key}>
                      <a href={root + d.key}>{label(d.key)}</a>
                    </div>
                  ))}
              </article>
            </div>
          )}
          <input
            placeholder="Search content"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          {info.keys
            .filter(
              (k: string) =>
                (key !== "pages" || k.startsWith("page:")) &&
                label(k).toLowerCase().includes(q.toLowerCase()),
            )
            .map((k: string) => {
              const d = info.documents.find((x: any) => x.key === k);
              return (
                <article key={k}>
                  <a href={root + k}>{label(k)}</a>{" "}
                  {d?.archived
                    ? "Archived"
                    : !d
                      ? "Unmanaged"
                      : d.draftVersion === d.publishedVersion
                        ? "Published"
                        : "Draft"}{" "}
                  <small>{d?.updatedAt}</small>
                </article>
              );
            })}
        </>
      )}
      {key === "media" && <Library />}
      {doc && draft && (
        <>
          <div className={css.bar}>
            <small>
              {dirty
                ? "Unsaved changes"
                : doc.data.archived
                  ? "Archived"
                  : "Revision " +
                    doc.data.draftVersion +
                    " · Live " +
                    (doc.data.publishedVersion || "none")}
            </small>
            <button disabled={busy || invalid} onClick={() => save("draft")}>
              Save draft
            </button>
            <button disabled={invalid} onClick={() => view(!preview)}>
              Preview
            </button>
            {key === "openingAnimation" && (
              <button
                type="button"
                onClick={() => setAnimPreviewNonce((n) => (n ?? 0) + 1)}
              >
                Play opening preview
              </button>
            )}
            <button
              className={css.primary}
              disabled={dirty || busy || !doc.data.draftVersion}
              onClick={() => save("publish")}
            >
              Publish
            </button>
            <button disabled={dirty || busy} onClick={() => save("archive")}>
              Archive
            </button>
            <button
              onClick={async () => {
                const r = await api(path + "/revisions");
                if (r.ok) list(r.data.data);
                else notify(r.data.message);
              }}
            >
              History
            </button>
            {invalid && "Check interval, duration and initial position."}
            {msg}
          </div>
          {preview && (
            <PreviewFrame name={key} draft={draft} width={width} size={size} />
          )}
          <input
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="Change summary"
          />
          <Options.Provider value={doc}>
            <Field
              name={key}
              value={draft}
              sample={doc.template}
              change={edit}
              banner={doc.banner}
            />
          </Options.Provider>
        </>
      )}
      {history.map((h) => (
        <details key={h._id}>
          <summary>
            {h.entityId} {h.action} {h.version} · {h.createdAt} · {h.summary}
          </summary>
          {h.actor || h.createdBy?.email}
          {h.snapshot && (
            <>
              <b>
                {h.version === doc?.data.publishedVersion && !doc?.data.archived
                  ? "Currently published"
                  : "Changes compared with live"}
              </b>
              <div className={css.grid}>
                {Object.keys(h.snapshot.draft)
                  .filter(
                    (k) =>
                      JSON.stringify(h.snapshot.draft[k]) !==
                      JSON.stringify(doc?.data.published?.[k]),
                  )
                  .map((k) => (
                    <article key={k}>
                      {label(k)}
                      <small>Live</small>
                      <pre>
                        {JSON.stringify(doc?.data.published?.[k], null, 2)}
                      </pre>
                      <small>Revision</small>
                      <pre>{JSON.stringify(h.snapshot.draft[k], null, 2)}</pre>
                    </article>
                  ))}
              </div>
              <pre>{JSON.stringify(h.snapshot.draft, null, 2)}</pre>
              <button
                disabled={busy || dirty}
                onClick={() => save("restore", h.version)}
              >
                Restore as draft
              </button>
            </>
          )}
        </details>
      ))}
    </main>
  );
}

function PreviewFrame({ name, draft, width, size }: any) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, set] = useState(false),
    [error, report] = useState("");
  const route = name.startsWith("page:")
    ? name.slice(5)
    : name === "faqs"
      ? "faq"
      : name === "contact"
        ? "contact-us"
        : name === "banners"
          ? draft.items[0]?.placement
          : "";
  const slug =
    route && route !== "home" && /^[a-z-]+$/.test(route) ? route : "";
  useEffect(() => {
    function listen(e: MessageEvent) {
      if (
        e.origin === location.origin &&
        e.source === frame.current?.contentWindow &&
        e.data === "aym-ready"
      )
        set(true);
    }
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);
  useEffect(() => {
    if (!ready) return;
    let current = true;
    const timer = setTimeout(async () => {
      const r = await api(
        root + "documents/" + encodeURIComponent(name) + "/preview",
        { method: "POST", body: { data: draft } },
      );
      if (!current) return;
      report(r.ok ? "" : r.data.message);
      if (r.ok)
        frame.current?.contentWindow?.postMessage(
          { type: "aym-preview", key: name, value: r.data.data },
          location.origin,
        );
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [draft, name, ready]);
  return (
    <article style={{ overflow: "auto" }}>
      {[1200, 768, 375].map((w) => (
        <button key={w} onClick={() => size(w)}>
          {w}px
        </button>
      ))}
      {error}
      <iframe
        title="Website draft"
        ref={frame}
        src={"/" + slug + "?cms-preview"}
        style={{ display: "block", width, height: 800, border: 0 }}
      />
    </article>
  );
}
