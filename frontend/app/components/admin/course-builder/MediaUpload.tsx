"use client";

import { useRef, useState } from "react";
import { UploadCloud, ImageIcon, Video, RefreshCw, X, Link2 } from "lucide-react";
import styles from "./MediaUpload.module.css";

interface Props {
  label: string;
  value: string;
  onChange: (url: string, fileName?: string) => void;
  type: "image" | "video";
  hint?: string;
}

const MAX_SIZE_MB = { image: 5, video: 100 };

export default function MediaUpload({ label, value, onChange, type, hint }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const accept = type === "image" ? "image/*" : "video/*";
  const maxSizeMb = MAX_SIZE_MB[type];

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const isRightType = type === "image" ? file.type.startsWith("image/") : file.type.startsWith("video/");
    if (!isRightType) {
      setError(`Please upload a ${type} file.`);
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`File is too large — max ${maxSizeMb}MB.`);
      return;
    }

    const url = URL.createObjectURL(file);
    setFileName(file.name);
    onChange(url, file.name);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleRemove = () => {
    setFileName(null);
    setError(null);
    onChange("");
  };

  const Icon = type === "image" ? ImageIcon : Video;

  return (
    <div className={styles.wrap}>
      <span className={styles.label}>{label}</span>

      {value ? (
        <div className={styles.preview}>
          {type === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={label} className={styles.previewImage} />
          ) : (
            <video src={value} controls className={styles.previewVideo} />
          )}
          <div className={styles.previewActions}>
            <button
              type="button"
              className={styles.previewBtn}
              onClick={() => inputRef.current?.click()}
              aria-label="Replace"
              title="Replace"
            >
              <RefreshCw size={14} />
            </button>
            <button
              type="button"
              className={`${styles.previewBtn} ${styles.previewBtnDanger}`}
              onClick={handleRemove}
              aria-label="Remove"
              title="Remove"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`${styles.dropzone} ${dragActive ? styles.dropzoneActive : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
        >
          <UploadCloud size={22} className={styles.dropzoneIcon} />
          <span className={styles.dropzoneText}>
            <Icon size={12} style={{ display: "inline", marginRight: 4, verticalAlign: -2 }} />
            Click or drag {type} to upload
          </span>
          <span className={styles.dropzoneHint}>{hint ?? `Max ${maxSizeMb}MB`}</span>
        </div>
      )}

      {fileName && <span className={styles.fileName}>{fileName}</span>}
      {error && <span className={styles.errorText}>{error}</span>}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <button type="button" className={styles.urlToggle} onClick={() => setShowUrlInput((v) => !v)}>
        <Link2 size={11} style={{ display: "inline", marginRight: 4, verticalAlign: -1 }} />
        {showUrlInput ? "Cancel" : "or paste a URL instead"}
      </button>

      {showUrlInput && (
        <input
          className={styles.urlInput}
          placeholder={`Paste ${type} URL`}
          defaultValue={value}
          onBlur={(e) => {
            setFileName(null);
            onChange(e.target.value);
          }}
        />
      )}
    </div>
  );
}
