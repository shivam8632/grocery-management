"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import FormInputController from "@/components/form/form-input";
import FormDateController from "@/components/form/form-date";
import FormSelectController from "@/components/form/form-select";
import FormCheckboxController from "@/components/form/form-checkbox";
import FormTextareaController from "@/components/form/form-textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TasksService } from "@/services/api/properties.service";
import { UserServices } from "@/services/api";
import { useGlobalConstantsHelpers } from "@/hooks/use-global-constants";
import { toast } from "sonner";
import { FormSelectSearchableController } from "@/components/form";

const taskSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  assignedTo: z.string().min(1, "Assigned to is required"),
  type: z.enum(["Email", "Call", "Meeting", "Notes"]),
  dueDate: z.union([z.string().min(1, "Due date is required"), z.date()]),
  reminderEnabled: z.boolean().default(false),
  reminderDate: z.union([z.string(), z.date()]).optional(),
  reminderTime: z.string().optional(),
  comments: z.string().optional(),
  status: z.string().default("Active"),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
});

const OFFER_STATUS_OPTIONS = [
  { value: "Pending", label: "Pending" },
  { value: "Edit Comment", label: "Edit Comment" },
  { value: "Change Due Date", label: "Change Due Date" },
  { value: "Close & Follow Up", label: "Close & Follow Up" },
  { value: "Done", label: "Done" },
];

const defaultResetValues = {
  subject: "",
  assignedTo: "",
  type: "Email",
  dueDate: undefined,
  reminderEnabled: false,
  reminderDate: undefined,
  reminderTime: "",
  comments: "",
  status: "Pending",
  priority: "Medium",
};

/**
 * Shared Add/Edit Task dialog for Property, Enquiry, and Offer.
 *
 * @param {Object} props
 * @param {"Property" | "Enquiry" | "Offer"} props.module - Module type for API payload
 * @param {Object} props.entity - Entity (listing, enquiry, or offer); entity.id is used as moduleId
 * @param {Function} props.onSave - Callback after save (receives saved task)
 * @param {boolean} [props.open] - Controlled open (use with setOpen)
 * @param {Function} [props.setOpen] - Controlled setOpen
 * @param {string|number|null} [props.taskId] - Task id for edit mode
 * @param {React.ReactNode} [props.children] - Trigger element; when provided and open/setOpen omitted, dialog uses internal state
 */
export default function AddTaskDialog({
  module = "Property",
  entity,
  onSave,
  open: controlledOpen,
  setOpen: setControlledOpen,
  taskId = null,
  children,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pagination] = useState({ page: 1, per_page: 10, total: 0, total_pages: 1 });
  const [users, setUsers] = useState([]);
  const [isNewTaskMode, setIsNewTaskMode] = useState(false);

  const isControlled = controlledOpen !== undefined && setControlledOpen != null;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? setControlledOpen : setInternalOpen;

  const { taskStatus: taskStatusData } = useGlobalConstantsHelpers();
  const statusOptions = module === "Offer" ? OFFER_STATUS_OPTIONS : (taskStatusData ?? OFFER_STATUS_OPTIONS.slice(0, 1));
  const moduleId = entity?.id;

  const fetchContacts = async (search = "") => {
    try {
      setLoading(true);
      const response = await UserServices.GetAllUser(
        pagination.page,
        pagination.per_page,
        search,
        ""
      );
      const list = response?.data?.data ?? response?.data ?? [];
      setUsers(
        (Array.isArray(list) ? list : []).map((u) => ({
          value: String(u.id),
          label: u.name ?? "",
        }))
      );
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const form = useForm({
    resolver: zodResolver(taskSchema),
    mode: "onChange",
    defaultValues: defaultResetValues,
  });

  useEffect(() => {
    if (!open) {
      form.reset(defaultResetValues);
      setIsNewTaskMode(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !taskId || isNewTaskMode) return;
    const fetchTask = async () => {
      try {
        const response = await TasksService.GetTaskById(taskId);
        const task = response?.data?.data ?? response?.data;
        form.reset({
          subject: task.subject || "",
          assignedTo: String(task.assignedTo?.id ?? task.assignedTo ?? ""),
          type: task.type || "Email",
          dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
          reminderEnabled: Boolean(task.reminderEnabled),
          reminderDate: task.reminderDate ? new Date(task.reminderDate) : undefined,
          reminderTime: task.reminderTime || "",
          comments: task.comments || "",
          status: task.status || "Pending",
          priority: task.priority || "Medium",
        });
      } catch (err) {
        toast.error("Failed to load task");
      }
    };
    fetchTask();
  }, [open, taskId, isNewTaskMode]);

  const handleSubmit = async (values, { keepOpen = false } = {}) => {
    if (moduleId == null) {
      toast.error("Missing entity");
      return;
    }
    try {
      const dueDateStr =
        values.dueDate instanceof Date ? format(values.dueDate, "yyyy-MM-dd") : values.dueDate || "";
      const reminderDateStr =
        values.reminderDate instanceof Date
          ? format(values.reminderDate, "yyyy-MM-dd")
          : values.reminderDate || null;

      const basePayload = {
        ...values,
        dueDate: dueDateStr,
        reminderDate: reminderDateStr,
        reminderTime: values.reminderTime || null,
        comments: values.comments || "",
      };

      const payload =
        module === "Offer"
          ? { propertyId: moduleId, listingId: moduleId, ...basePayload }
          : { module, moduleId, ...basePayload };

      const shouldUpdate = taskId && !isNewTaskMode;
      const response = shouldUpdate
        ? await TasksService.UpdateTask(taskId, payload)
        : await TasksService.AddTask(payload);
      const savedTask = response?.data?.data ?? response?.data;

      onSave?.(savedTask);
      toast.success(response?.data?.message || "Task saved successfully");

      if (keepOpen) {
        form.reset(defaultResetValues);
        setIsNewTaskMode(true);
      } else {
        setOpen(false);
        form.reset();
        setIsNewTaskMode(false);
      }
    } catch (error) {
      console.error("Add task failed:", error);
      toast.error("Failed to save task");
    }
  };

  const reminderEnabled = form.watch("reminderEnabled");
  const isEdit = taskId && !isNewTaskMode;
  const descriptionByModule = {
    Property: "Create a task against the listing.",
    Enquiry: "Create a task against the enquiry.",
    Offer: "Create a task against the offer.",
  };

  const dialogContent = (
    <DialogContent className="max-w-125">
      <DialogHeader>
        <DialogTitle>{isEdit ? "Edit Task" : "Add Task"}</DialogTitle>
        <DialogDescription>
          {isEdit ? "Update task details." : descriptionByModule[module] ?? "Create a task."}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
          <FormInputController name="subject" form={form} label="Subject/Title" placeholder="Task subject" />
          <FormSelectSearchableController
            name="assignedTo"
            form={form}
            label="Assigned To"
            options={users}
            onSearch={fetchContacts}
          />
          <FormSelectController
            name="type"
            form={form}
            label="Type"
            options={[
              { value: "Email", label: "Email" },
              { value: "Call", label: "Call" },
              { value: "Meeting", label: "Meeting" },
              { value: "Notes", label: "Notes" },
            ]}
          />
          <FormDateController name="dueDate" form={form} label="Due Date" placeholder="Pick due date" />

          <div className="col-span-1 md:col-span-2">
            <FormCheckboxController name="reminderEnabled" form={form} label="Set Reminder (email & push)" />
          </div>

          {reminderEnabled && (
            <>
              <FormDateController name="reminderDate" form={form} label="Reminder Date" placeholder="Pick reminder date" />
              <FormInputController name="reminderTime" form={form} type="time" label="Reminder Time" />
            </>
          )}

          <FormSelectController name="status" form={form} label="Status" options={statusOptions} />
          <FormSelectController
            name="priority"
            form={form}
            label="Priority"
            options={[
              { value: "Low", label: "Low" },
              { value: "Medium", label: "Medium" },
              { value: "High", label: "High" },
            ]}
          />

          <div className="md:col-span-2">
            <FormTextareaController name="comments" form={form} label="Comments" placeholder="Additional details" />
          </div>
        </div>
      </Form>
      <DialogFooter className="gap-2">
        <Button variant="secondary" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button
          onClick={form.handleSubmit((values) =>
            handleSubmit(values, { keepOpen: true })
          )}
        >
          Save & New
        </Button>

        <Button onClick={form.handleSubmit((values) => handleSubmit(values))}>Save</Button>
      </DialogFooter>
    </DialogContent>
  );

  if (children != null && !isControlled) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{children}</DialogTrigger>
        {dialogContent}
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {dialogContent}
    </Dialog>
  );
}
