"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingSkeleton } from "@/components/shared/loading-skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SimpleTable } from "@/components/ui/table";
import { createAnnouncement, getAnnouncements } from "@/services/announcement.service";
import type { AnnouncementRecord } from "@/types/contracts";
import toast from "react-hot-toast";

type DraftState = {
  title: string;
  body: string;
  audience: string;
  priority: AnnouncementRecord["priority"];
  published: boolean;
};

const initialDraft: DraftState = {
  title: "",
  body: "",
  audience: "All students",
  priority: "normal",
  published: true,
};

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<AnnouncementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [draft, setDraft] = useState<DraftState>(initialDraft);

  useEffect(() => {
    let active = true;

    async function loadAnnouncements() {
      try {
        const response = await getAnnouncements({ page: 1, limit: 20, sortBy: "createdAt", sortOrder: "desc" });
        if (!active) {
          return;
        }

        setItems(response.data);
      } catch {
        if (active) {
          setItems([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadAnnouncements();

    return () => {
      active = false;
    };
  }, []);

  const highPriorityCount = useMemo(() => items.filter((item) => item.priority === "high").length, [items]);
  const publishedCount = useMemo(() => items.filter((item) => item.published).length, [items]);

  async function handleCreate() {
    setSubmitting(true);
    try {
      const record = await createAnnouncement(draft);
      setItems((current) => [record, ...current]);
      toast.success("Announcement published.");
      setDialogOpen(false);
      setDraft(initialDraft);
    } catch (error) {
      toast.error("Failed to create announcement.");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingSkeleton rows={3} />;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-slate-500">Published notices</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{publishedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-slate-500">High priority</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{highPriorityCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-slate-500">Audience coverage</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">ERP-wide</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-slate-500">Announcements</p>
            <h1 className="text-2xl font-semibold text-slate-950">Publish notices and internal updates</h1>
          </div>
          <Button onClick={() => setDialogOpen(true)}>Create notice</Button>
        </CardContent>
      </Card>

      {items.length ? (
        <Card>
          <CardContent className="p-6">
            <SimpleTable
              headers={["Title", "Audience", "Priority", "Status", "Created"]}
              rows={items.map((item) => [
                item.title,
                item.audience,
                <Badge key={`${item.id}-priority`} variant={item.priority === "high" ? "destructive" : item.priority === "low" ? "secondary" : "warning"}>{item.priority}</Badge>,
                <Badge key={`${item.id}-status`} variant={item.published ? "success" : "secondary"}>{item.published ? "Published" : "Draft"}</Badge>,
                item.createdAt,
              ])}
            />
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No announcements yet"
          description="Use the create dialog to publish official notices, parent updates, exam reminders, or urgent campus alerts."
          actionLabel="Create notice"
          onAction={() => setDialogOpen(true)}
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Create announcement" description="Prepare a campus notice with publication controls and priority flags.">
        <div className="space-y-4">
          <Input placeholder="Title" value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} />
          <Input placeholder="Audience" value={draft.audience} onChange={(event) => setDraft((current) => ({ ...current, audience: event.target.value }))} />
          <Input placeholder="Priority: low | normal | high" value={draft.priority} onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value as DraftState["priority"] }))} />
          <Textarea placeholder="Announcement body" rows={6} value={draft.body} onChange={(event) => setDraft((current) => ({ ...current, body: event.target.value }))} />
          <label className="flex items-center gap-3 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(event) => setDraft((current) => ({ ...current, published: event.target.checked }))}
              className="rounded border-slate-300 bg-white"
            />
            Publish immediately
          </label>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} icon={submitting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500/60 border-t-transparent" /> : null}>
            Save notice
          </Button>
        </div>
      </Dialog>
    </div>
  );
}