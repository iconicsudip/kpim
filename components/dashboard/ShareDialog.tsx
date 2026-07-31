"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ShareDialog({
  dashboardId,
  shareEnabled,
  shareToken,
}: {
  dashboardId: string;
  shareEnabled: boolean;
  shareToken: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [enabled, setEnabled] = useState(shareEnabled);
  const [token, setToken] = useState(shareToken);

  const shareUrl = token ? `${window.location.origin}/share/${token}` : "";

  async function rotate() {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboards/${dashboardId}/share`, { method: "POST" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Could not create share link.");
      setToken(body.token);
      setEnabled(true);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function revoke() {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboards/${dashboardId}/share`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not revoke the link.");
      setEnabled(false);
      toast.success("Share link revoked");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (!enabled || !token) {
    return (
      <Button onClick={rotate} disabled={loading}>
        {loading && <Loader2 className="size-4 animate-spin" />}
        Create share link
      </Button>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input readOnly value={shareUrl} className="font-mono text-xs" />
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            navigator.clipboard.writeText(shareUrl);
            toast.success("Link copied");
          }}
          aria-label="Copy link"
        >
          <Copy className="size-4" />
        </Button>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={rotate} disabled={loading}>
          Regenerate link
        </Button>
        <Button variant="outline" size="sm" onClick={revoke} disabled={loading} className="text-destructive">
          Revoke
        </Button>
      </div>
    </div>
  );
}
