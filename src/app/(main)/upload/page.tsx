"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { VideoUploader } from "@/components/video/VideoUploader";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function UploadPage() {
  const { data: session, status } = useSession({ required: true });
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadData, setUploadData] = useState<{
    cloudinaryId: string; cloudinaryUrl: string; thumbnailUrl?: string; duration?: number;
  } | null>(null);
  const [form, setForm] = useState({ title: "", description: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadData) { toast.error("Please upload a video first"); return; }
    if (!form.title.trim()) { setErrors({ title: "Title is required" }); return; }

    setLoading(true);
    try {
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...uploadData }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error ?? "Failed to publish"); return; }
      toast.success("Video published!");
      router.push(`/video/${data.id}`);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") return null;

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 4 }}>
          Upload video
        </h1>
        <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
          Share your knowledge with the Ilearn community
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Upload area */}
        <div style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)", padding: 24,
        }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Video file</h2>
          <VideoUploader
            onUploadComplete={setUploadData}
            onReset={() => setUploadData(null)}
          />
        </div>

        {/* Details */}
        <div style={{
          background: "var(--bg-card)", border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)", padding: 24,
          display: "flex", flexDirection: "column", gap: 16,
        }}>
          <h2 style={{ fontSize: 15, fontWeight: 600 }}>Details</h2>

          <Input
            label="Title *"
            placeholder="What is this video about?"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            error={errors.title}
            maxLength={100}
          />

          <Textarea
            label="Description"
            placeholder="Add more context, links, or notes…"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            maxLength={500}
            rows={4}
          />
          <p style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "right", marginTop: -8 }}>
            {form.description.length}/500
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Button type="button" variant="secondary" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" loading={loading} disabled={!uploadData}>
            Publish video
          </Button>
        </div>
      </form>
    </div>
  );
}
