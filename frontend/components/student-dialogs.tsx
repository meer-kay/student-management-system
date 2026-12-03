"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import * as Dialog from "@radix-ui/react-dialog";
import * as Label from "@radix-ui/react-label";
import * as Select from "@radix-ui/react-select";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { getStudent } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Student, StudentInput, StudentStatus } from "@/lib/types";
import { validateStudent } from "@/lib/validators";
import { useToast } from "./providers";

type StudentFormDialogProps = {
  open: boolean;
  mode: "create" | "edit";
  session: number;
  initial: StudentInput;
  pending: boolean;
  serverErrors: Record<string, string>;
  formError?: string;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: StudentInput) => void;
};

export function StudentFormDialog({
  open,
  mode,
  session,
  initial,
  pending,
  serverErrors,
  formError,
  onOpenChange,
  onSubmit,
}: StudentFormDialogProps) {
  const toast = useToast();
  const formId = useId();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setValues(initial);
    setErrors({});
    // Reset only when a dialog session opens. `initial` is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  useEffect(() => {
    if (Object.keys(serverErrors).length > 0) setErrors(serverErrors);
  }, [serverErrors]);

  function update<K extends keyof StudentInput>(key: K, value: StudentInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const next: StudentInput = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      class: values.class.trim(),
      status: values.status,
    };
    const found = validateStudent(next);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast({
        title: "Some fields need attention.",
        description: "Fix the highlighted fields and try again.",
        variant: "error",
      });
      return;
    }
    onSubmit(next);
  }

  const title = mode === "create" ? "Add student" : "Edit student";

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
      <Dialog.Portal>
        <Dialog.Overlay className="sd-overlay" />
        <Dialog.Content className="sd-dialog" aria-describedby={`${formId}-desc`}>
          <Dialog.Title className="sd-dialog-title">{title}</Dialog.Title>
          <Dialog.Description id={`${formId}-desc`} className="sd-dialog-copy">
            {mode === "create"
              ? "Fill in the details below to add a new student."
              : "Update the student's information below."}
          </Dialog.Description>

          {formError ? (
            <p className="sd-form-banner" role="alert">
              {formError}
            </p>
          ) : null}

          <form className="sd-form" onSubmit={handleSubmit}>
            <Field id={`${formId}-name`} label="Full name" error={errors.name}>
              <input
                id={`${formId}-name`}
                className="sd-input"
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
              />
            </Field>
            <Field id={`${formId}-email`} label="Email" error={errors.email}>
              <input
                id={`${formId}-email`}
                className="sd-input"
                type="email"
                value={values.email}
                onChange={(event) => update("email", event.target.value)}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
              />
            </Field>
            <div className="sd-form-grid">
              <Field id={`${formId}-phone`} label="Phone number" error={errors.phone}>
                <input
                  id={`${formId}-phone`}
                  className="sd-input"
                  value={values.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                />
              </Field>
              <Field id={`${formId}-class`} label="Class" error={errors.class}>
                <input
                  id={`${formId}-class`}
                  className="sd-input"
                  value={values.class}
                  onChange={(event) => update("class", event.target.value)}
                  aria-invalid={Boolean(errors.class)}
                />
              </Field>
            </div>
            <Field id={`${formId}-status`} label="Status" error={errors.status}>
              <Select.Root value={values.status} onValueChange={(value) => update("status", value as StudentStatus)}>
                <Select.Trigger id={`${formId}-status`} className="sd-select sd-select-block" aria-label="Status">
                  <Select.Value />
                  <Select.Icon>
                    <ChevronDown size={16} />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className="sd-select-content" position="popper" sideOffset={6}>
                    <Select.Viewport>
                      <StatusItem value="Active">Active</StatusItem>
                      <StatusItem value="Inactive">Inactive</StatusItem>
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
            </Field>
            <div className="sd-dialog-actions">
              <Dialog.Close type="button" className="sd-btn sd-btn-ghost" disabled={pending}>
                Cancel
              </Dialog.Close>
              <button type="submit" className="sd-btn sd-btn-primary" disabled={pending}>
                {pending ? "Saving…" : mode === "create" ? "Create student" : "Save changes"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function StatusItem({ value, children }: { value: string; children: string }) {
  return (
    <Select.Item value={value} className="sd-select-item">
      <Select.ItemText>{children}</Select.ItemText>
      <Select.ItemIndicator className="sd-select-indicator">
        <Check size={14} />
      </Select.ItemIndicator>
    </Select.Item>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="sd-field">
      <Label.Root htmlFor={id} className="sd-label">
        {label}
      </Label.Root>
      {children}
      {error ? (
        <p id={`${id}-error`} className="sd-field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function StudentDetailDialog({
  studentId,
  onOpenChange,
  onEdit,
  onDelete,
}: {
  studentId: string | null;
  onOpenChange: (open: boolean) => void;
  onEdit?: (student: Student) => void;
  onDelete?: (student: Student) => void;
}) {
  const query = useQuery({
    queryKey: ["student", studentId],
    queryFn: () => getStudent(studentId as string),
    enabled: Boolean(studentId),
  });

  const student = query.data?.data;

  return (
    <Dialog.Root open={Boolean(studentId)} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sd-overlay" />
        <Dialog.Content className="sd-dialog">
          <Dialog.Title className="sd-dialog-title">{student?.name ?? "Student details"}</Dialog.Title>
          <Dialog.Description className="sd-dialog-copy">
            Full details for this student record.
          </Dialog.Description>
          {query.isLoading ? <p className="sd-muted">Loading record…</p> : null}
          {query.isError ? (
            <p className="sd-form-banner" role="alert">
              {query.error instanceof Error ? query.error.message : "Could not load this student."}
            </p>
          ) : null}
          {student ? <DetailList student={student} /> : null}
          <div className="sd-dialog-actions" style={{ justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: "8px" }}>
              {student && onDelete && (
                <button
                  type="button"
                  className="sd-btn sd-btn-danger"
                  onClick={() => { onOpenChange(false); onDelete(student); }}
                >
                  Delete
                </button>
              )}
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              {student && onEdit && (
                <button
                  type="button"
                  className="sd-btn"
                  onClick={() => { onOpenChange(false); onEdit(student); }}
                >
                  Edit
                </button>
              )}
              <Dialog.Close className="sd-btn sd-btn-primary">Close</Dialog.Close>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DetailList({ student }: { student: Student }) {
  const rows = [
    ["Email", student.email],
    ["Phone", student.phone],
    ["Class", student.class],
    ["Status", student.status],
    ["Created", formatDateTime(student.createdAt)],
    ["Updated", formatDateTime(student.updatedAt)],
  ];

  return (
    <dl className="sd-detail">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DeleteStudentDialog({
  student,
  pending,
  onOpenChange,
  onConfirm,
}: {
  student: Student | null;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog.Root open={Boolean(student)} onOpenChange={(open) => !pending && onOpenChange(open)}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="sd-overlay" />
        <AlertDialog.Content className="sd-dialog">
          <AlertDialog.Title className="sd-dialog-title">Delete student</AlertDialog.Title>
          <AlertDialog.Description className="sd-dialog-copy">
            {student
              ? `Delete ${student.name}? This action cannot be undone.`
              : "Delete this student?"}
          </AlertDialog.Description>
          <div className="sd-dialog-actions">
            <AlertDialog.Cancel className="sd-btn sd-btn-ghost" disabled={pending}>
              Cancel
            </AlertDialog.Cancel>
            <button type="button" className="sd-btn sd-btn-danger" disabled={pending} onClick={onConfirm}>
              {pending ? "Deleting…" : "Delete record"}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
