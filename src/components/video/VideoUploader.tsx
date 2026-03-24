"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Video, X, CheckCircle, AlertCircle } from "lucide-react";
import { formatNumber } from "@/lib/utils";

interface UploadState {
  status: "idle" | "uploading" | "done" | "error";
  progress: number;
  cloudinaryId?: string;
  cloudinaryUrl?: string;
  thumbnailUrl?: string;
  duration?: number;
  error?: string;
}

interface VideoUploaderProps {
  onUploadComplete: (data: { cloudinaryId: string; cloudinaryUrl: string; thumbnailUrl?: string; duration?: number }) => void;
  onReset: () => void;
}

export function VideoUploader({ onUploadComplete, onReset }: VideoUploaderProps) {
  const [state, setState] = useState<UploadState>({ status: "idle", progress: 0 });
  const [file, setFile] = useState<File | null>(null);

  const uploadToCloudinary = async (file: File) => {
    setState({ status: "uploading", progress: 0 });

    try {
      // Get signed upload params from our API
      const sigRes = await fetch("/api/upload", { method: "POST" });
      const { signature, timestamp, cloudName, apiKey, folder } = await sigRes.json();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("signature", signature);
      formData.append("timestamp", timestamp.toString());
      formData.append("api_key", apiKey);
      formData.append("folder", folder);
      formData.append("resource_type", "video");

      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setState(s => ({ ...s, progress: Math.round((e.loaded / e.total) * 100) }));
        }
      };

      const result = await new Promise<any>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status === 200) resolve(JSON.parse(xhr.responseText));
          else reject(new Error("Upload failed"));
        };
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`);
        xhr.send(formData);
      });

      const data = {
        cloudinaryId: result.public_id,
        cloudinaryUrl: result.secure_url,
        thumbnailUrl: result.secure_url.replace("/upload/", "/upload/so_0,f_jpg/"),
        duration: result.duration,
      };

      setState({ status: "done", progress: 100, ...data });
      onUploadComplete(data);
    } catch (err: any) {
      setState({ status: "error", progress: 0, error: err.message });
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const f = acceptedFiles[0];
    if (!f) return;
    setFile(f);
    uploadToCloudinary(f);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "video/*": [".mp4", ".mov", ".avi", ".webm", ".mkv"] },
    maxFiles: 1,
    maxSize: 500 * 1024 * 1024, // 500MB
    disabled: state.status === "uploading" || state.status === "done",
  });

  if (state.status === "done") {
    return (
      <div style={{
        border: "1px solid var(--border)", borderRadius: "var(--radius)",
        padding: 20, display: "flex", alignItems: "center", gap: 12,
        background: "var(--green-light)",
      }}>
        <CheckCircle size={20} color="var(--green)" style={{ flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <p style={{ fontWeight: 500, fontSize: 14 }}>{file?.name}</p>
          <p style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : ""} · Upload complete
          </p>
        </div>
        <button onClick={() => { setState({ status: "idle", progress: 0 }); setFile(null); onReset(); }}
          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}>
          <X size={16} />
        </button>
      </div>
    );
  }

  if (state.status === "uploading") {
    return (
      <div style={{
        border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: 20,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <Video size={18} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{file?.name}</p>
            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Uploading… {state.progress}%</p>
          </div>
        </div>
        <div style={{ height: 4, background: "var(--bg-secondary)", borderRadius: 99, overflow: "hidden" }}>
          <div style={{
            height: "100%", background: "var(--accent)", borderRadius: 99,
            width: `${state.progress}%`, transition: "width 0.3s",
          }} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div {...getRootProps()} style={{
        border: `2px dashed ${isDragActive ? "var(--accent)" : "var(--border)"}`,
        borderRadius: "var(--radius)", padding: "40px 24px",
        textAlign: "center", cursor: "pointer", transition: "all 0.2s",
        background: isDragActive ? "var(--bg-secondary)" : "transparent",
      }}>
        <input {...getInputProps()} />
        <div style={{
          width: 48, height: 48, background: "var(--bg-secondary)", borderRadius: "var(--radius)",
          display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px",
        }}>
          <Upload size={22} color="var(--text-secondary)" />
        </div>
        <p style={{ fontWeight: 500, fontSize: 15, marginBottom: 4 }}>
          {isDragActive ? "Drop your video here" : "Drag & drop your video"}
        </p>
        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 12 }}>
          MP4, MOV, AVI, WebM, MKV · Up to 500 MB
        </p>
        <span style={{
          display: "inline-block", padding: "7px 16px", fontSize: 13,
          background: "var(--bg-secondary)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)", fontWeight: 500,
        }}>
          Browse files
        </span>
      </div>

      {state.status === "error" && (
        <div style={{
          marginTop: 10, display: "flex", alignItems: "center", gap: 8,
          padding: "10px 12px", background: "var(--red-light)", borderRadius: "var(--radius-sm)",
          color: "var(--red)", fontSize: 13,
        }}>
          <AlertCircle size={14} /> {state.error ?? "Upload failed. Please try again."}
        </div>
      )}
    </div>
  );
}
