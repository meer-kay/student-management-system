"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import { ChevronRight } from "lucide-react";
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
            <th scope="col" className="sd-col-num"><span className="sd-sr">Row</span></th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, index) => (
            <tr key={student.id} className="sd-row-clickable" onClick={() => onView(student.id)}>
              <td className="sd-cell-name" data-label="Student">
                <div className="sd-person">
                  <span className={`sd-avatar ${avatarTone(student.name)}`} aria-hidden="true">
                    {initials(student.name)}
                  </span>
                  <span className="sd-person-name">{student.name}</span>
                </div>
                <div className="sd-mobile-meta">
                  <span className={`sd-pill sd-mobile-pill is-${student.status === "Active" ? "active" : "inactive"}`}>
                    {student.status}
                  </span>
                  <ChevronRight size={16} className="sd-mobile-chevron" aria-hidden="true" />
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
              <td className="sd-cell-actions sd-cell-num" data-label="No." onClick={(e) => e.stopPropagation()}>
                <span className="sd-row-num">{index + 1}</span>
                <div className="sd-actions">
                  <IconTip label={`Open ${student.name}`} onClick={() => onView(student.id)}>
                    <ChevronRight size={16} />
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
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button type="button" className="sd-icon-btn" aria-label={label} onClick={onClick}>
          {children}
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="sd-tooltip" sideOffset={6}>
          {label.split(" ")[0]}
          <Tooltip.Arrow className="sd-tooltip-arrow" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
