"use client";

import { Phone, Mail, FileText, Video, CheckSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useCRMStore } from "@/store/crm-store";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { FormInputController, FormSelectController } from "@/components/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

const typeIcons = {
  call: Phone,
  email: Mail,
  note: FileText,
  meeting: Video,
  task: CheckSquare
};

const typeColors = {
  call: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30",
  email: "bg-blue-100 text-blue-700 dark:bg-blue-900/30",
  note: "bg-amber-100 text-amber-700 dark:bg-amber-900/30",
  meeting: "bg-purple-100 text-purple-700 dark:bg-purple-900/30",
  task: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30"
};

const schema = z.object({
  type: z.enum(["call", "email", "note", "meeting", "task"]),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional()
});

export function ActivityTimeline({ entityType, entityId }) {
  const activities = useCRMStore((s) => s.getActivitiesByEntity(entityType, entityId));
  const addActivity = useCRMStore((s) => s.addActivity);
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { type: "note", title: "", description: "" }
  });

  const onSubmit = (data) => {
    addActivity({
      type: data.type,
      title: data.title,
      description: data.description,
      entityType,
      entityId
    });
    toast.success("Activity logged");
    setOpen(false);
    form.reset();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Activity Timeline</h3>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Log Activity
        </Button>
      </div>

      <div className="space-y-0">
        {activities.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-sm">
            No activities yet. Log a call, email, or note.
          </p>
        ) : (
          activities.map((a) => {
            const Icon = typeIcons[a.type] || FileText;
            const colorClass = typeColors[a.type] || typeColors.note;
            return (
              <div
                key={a.id}
                className="border-muted relative flex gap-4 border-l-2 pb-6 pl-6 last:pb-0">
                <div
                  className={`border-background absolute top-0 -left-[9px] flex h-4 w-4 items-center justify-center rounded-full border-2 ${colorClass}`}>
                  <Icon className="h-2.5 w-2.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{a.title}</p>
                  {a.description && (
                    <p className="text-muted-foreground mt-1 text-sm">{a.description}</p>
                  )}
                  <p className="text-muted-foreground mt-1 text-xs">
                    {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Activity</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormSelectController
              name="type"
              form={form}
              label="Type"
              options={[
                { value: "call", label: "Call" },
                { value: "email", label: "Email" },
                { value: "note", label: "Note" },
                { value: "meeting", label: "Meeting" },
                { value: "task", label: "Task" }
              ]}
            />
            <FormInputController name="title" form={form} label="Title" required />
            <FormInputController name="description" form={form} label="Description" />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Activity</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
