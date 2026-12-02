"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { avatarTone, formatDate, initials } from "@/lib/format";
import type { Student } from "@/lib/types";

type RecordTableProps = {
  students: Student[];
  loading: boolean;
  onView: (id: string) => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
};

export function RecordTable({ students, loading, onView, onEdit, onDelete }: RecordTableProps) {
  if (loading) {
    return (
      <div className="sd-table-card" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="sd-skeleton-row" key={index}>
            <span className="sd-skeleton sd-skeleton-avatar" />
            <span className="sd-skeleton sd-skeleton-line" />
            <span className="sd-skeleton sd-skeleton-line short" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="sd-table-card">
      <table className="sd-table">
        <caption className="sd-sr">Students</caption>
        <thead>
          <tr>
            <th scope="col">Student</th>
            <th scope="col">Email</th>
            <th scope="col">Phone</th>
            <th scope="col">Class</th>
            <th scope="col">Status</th>
            <th scope="col">Updated</th>
            <th scope="col">
              <span className="sd-sr">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td className="sd-cell-name" data-label="Student">
                <div className="sd-person">
                  <span className={`sd-avatar ${avatarTone(student.name)}`} aria-hidden="true">
                    {initials(student.name)}
                  </span>
                  <span className="sd-person-name">{student.name}</span>
                </div>
              </td>
              <td data-label="Email">
                <span className="sd-ellipsis">{student.email}</span>
              </td>
              <td data-label="Phone">{student.phone}</td>
              <td data-label="Class">{student.class}</td>
              <td data-label="Status">
                <span className={`sd-pill is-${student.status === "Active" ? "active" : "inactive"}`}>
                  {student.status}
                </span>
              </td>
              <td data-label="Updated">{formatDate(student.updatedAt)}</td>
              <td className="sd-cell-actions" data-label="Actions">
                <div className="sd-actions">
                  <IconTip label={`View ${student.name}`} onClick={() => onView(student.id)}>
                    <Eye size={16} />
                  </IconTip>
                  <IconTip label={`Edit ${student.name}`} onClick={() => onEdit(student)}>
                    <Pencil size={16} />
                  </IconTip>
                  <IconTip label={`Delete ${student.name}`} danger onClick={() => onDelete(student)}>
                    <Trash2 size={16} />
                  </IconTip>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function IconTip({
  label,
  danger,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button type="button" className={`sd-icon-btn${danger ? " is-danger" : ""}`} aria-label={label} onClick={onClick}>
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="sd-tooltip" sideOffset={6}>
          {label.replace(/^(View|Edit|Delete)\s/, "$1 · ").split(" · ")[0]}
          <Tooltip.Arrow className="sd-tooltip-arrow" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
