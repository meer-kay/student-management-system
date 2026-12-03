"use client";

import * as Select from "@radix-ui/react-select";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, Plus, Search, Users, UserCheck, UserMinus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ApiError, createStudent, deleteStudent, getStudents, updateStudent } from "@/lib/api";
import { emptyStudent, type Student, type StudentInput } from "@/lib/types";
import { CountUp } from "./count-up";
import { useToast } from "./providers";
import { RecordTable } from "./record-table";
import { DeleteStudentDialog, StudentDetailDialog, StudentFormDialog } from "./student-dialogs";
import { ThemeToggle } from "./theme-toggle";

type StatusFilter = "All" | "Active" | "Inactive";

const sortOptions = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
] as const;

export function Dashboard() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [sort, setSort] = useState<(typeof sortOptions)[number]["value"]>("createdAt:desc");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formSession, setFormSession] = useState(0);
  const [editing, setEditing] = useState<Student | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();

  useEffect(() => {
    const handle = window.setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(handle);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [search, status, sort]);

  const parsedSort = useMemo(() => {
    const [sortBy, sortOrder] = sort.split(":") as ["name" | "createdAt", "asc" | "desc"];
    return { sortBy, sortOrder };
  }, [sort]);

  const listQuery = useQuery({
    queryKey: ["students", { search, status, sort, page }],
    queryFn: () =>
      getStudents({
        search: search || undefined,
        status: status === "All" ? undefined : status,
        page,
        sortBy: parsedSort.sortBy,
        sortOrder: parsedSort.sortOrder,
      }),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    const totalPages = listQuery.data?.meta.totalPages ?? 1;
    if (page > totalPages) setPage(totalPages);
  }, [listQuery.data?.meta.totalPages, page]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["students"] });

  const saveMutation = useMutation({
    mutationFn: (input: StudentInput) =>
      formMode === "edit" && editing ? updateStudent(editing.id, input) : createStudent(input),
    onSuccess: async (result) => {
      setFormOpen(false);
      setServerErrors({});
      setFormError(undefined);
      await invalidate();
      if (editing) await queryClient.invalidateQueries({ queryKey: ["student", editing.id] });
      toast({
        title: formMode === "edit" ? "Student updated" : "Student added",
        description: result.message ?? `${result.data.name} Student saved successfully.`,
      });
    },
    onError: (error) => {
      const message = error instanceof ApiError ? error.message : "The record could not be saved.";
      setFormError(message);
      setServerErrors(error instanceof ApiError && error.details ? error.details : {});
      toast({ title: "Could not save student", description: message, variant: "error" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (student: Student) => deleteStudent(student.id),
    onSuccess: async (_result, student) => {
      setDeleteTarget(null);
      await invalidate();
      toast({ title: "Student deleted", description: `${student.name} was removed.` });
    },
    onError: (error) => {
      const message = error instanceof ApiError ? error.message : "The record could not be deleted.";
      toast({ title: "Could not delete student", description: message, variant: "error" });
    },
  });

  const meta = listQuery.data?.meta;
  const students = listQuery.data?.data ?? [];
  const filtersActive = Boolean(search) || status !== "All";
  const showEmpty = !listQuery.isLoading && !listQuery.isError && students.length === 0;

  function openCreate() {
    setFormMode("create");
    setEditing(null);
    setServerErrors({});
    setFormError(undefined);
    setFormSession((value) => value + 1);
    setFormOpen(true);
  }

  function openEdit(student: Student) {
    setFormMode("edit");
    setEditing(student);
    setServerErrors({});
    setFormError(undefined);
    setFormSession((value) => value + 1);
    setFormOpen(true);
  }

  const formInitial: StudentInput = editing
    ? {
        name: editing.name,
        email: editing.email,
        phone: editing.phone,
        class: editing.class,
        status: editing.status,
      }
    : emptyStudent();

  return (
    <div className="sd-shell">
      <aside className="sd-sidebar">
        <div className="sd-brand">
          <span className="sd-mark" aria-hidden="true">
            R
          </span>
          <div>
            <p className="sd-brand-kicker">North Hall</p>
            <p className="sd-brand-name">Registrar</p>
          </div>
        </div>
        <nav className="sd-nav" aria-label="Primary">
          <a className="sd-nav-link is-current" href="#records" aria-current="page">
            <Users size={18} />
            Students
          </a>
        </nav>
        <p className="sd-sidebar-note">
          Manage and track all enrolled students from one place.
        </p>
        <div className="sd-sidebar-foot">
          <ThemeToggle />
          <span>Admin</span>
        </div>
      </aside>

      <main className="sd-main" id="records">
        <header className="sd-page-head">
          <div>
            <p className="sd-kicker">Student management</p>
            <h1>Records</h1>
            <p className="sd-tagline">Create <span aria-hidden="true">·</span> Search <span aria-hidden="true">·</span> Manage</p>
          </div>
          <button type="button" className="sd-btn sd-btn-primary sd-add-desktop" onClick={openCreate}>
            <Plus size={18} />
            Add student
          </button>
        </header>

        <section className="sd-stats" aria-label="Student totals">
          <Stat
            label="Total students"
            value={meta?.stats.total}
            loading={listQuery.isLoading}
            icon={<Users size={18} />}
          />
          <Stat
            label="Active"
            value={meta?.stats.active}
            loading={listQuery.isLoading}
            icon={<UserCheck size={18} />}
            tone="active"
          />
          <Stat
            label="Inactive"
            value={meta?.stats.inactive}
            loading={listQuery.isLoading}
            icon={<UserMinus size={18} />}
            tone="inactive"
          />
        </section>

        <div className="sd-toolbar">
          <div className="sd-search sd-search-mobile">
            <Search size={16} aria-hidden="true" />
            <label className="sd-sr" htmlFor="student-search">
              Search students
            </label>
            <input
              id="student-search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name, email, class, or phone"
            />
            {searchInput ? (
              <button type="button" className="sd-search-clear" onClick={() => setSearchInput("")} aria-label="Clear search">
                <X size={14} />
              </button>
            ) : null}
          </div>

          <button type="button" className="sd-btn sd-btn-primary sd-add-mobile" onClick={openCreate}>
            <Plus size={18} />
            Add
          </button>

          <div className="sd-segment" role="radiogroup" aria-label="Filter by status">
            {(["All", "Active", "Inactive"] as const).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={status === option}
                className={status === option ? "is-selected" : undefined}
                onClick={() => setStatus(option)}
              >
                {option}
              </button>
            ))}
          </div>

          <Select.Root value={sort} onValueChange={(value) => setSort(value as typeof sort)}>
            <Select.Trigger className="sd-select" aria-label="Sort students">
              <Select.Value />
              <Select.Icon>
                <ChevronDown size={16} />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className="sd-select-content" position="popper" sideOffset={6}>
                <Select.Viewport>
                  {sortOptions.map((option) => (
                    <Select.Item key={option.value} value={option.value} className="sd-select-item">
                      <Select.ItemText>{option.label}</Select.ItemText>
                      <Select.ItemIndicator className="sd-select-indicator">
                        <Check size={14} />
                      </Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        </div>

        {listQuery.isError ? (
          <div className="sd-banner" role="alert">
            <div>
              <p>The register could not be loaded.</p>
              <p>{listQuery.error instanceof Error ? listQuery.error.message : "Try again in a moment."}</p>
            </div>
            <button type="button" className="sd-btn sd-btn-ghost" onClick={() => listQuery.refetch()}>
              Retry
            </button>
          </div>
        ) : null}

        {listQuery.isError && students.length === 0 ? null : showEmpty ? (
          <div className="sd-empty">
            <div className="sd-empty-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <h2>{filtersActive ? "No students match" : "The register is empty"}</h2>
            <p>
              {filtersActive
                ? "Try a different name, class, or status."
                : "Add the first student to start the register."}
            </p>
            {filtersActive ? (
              <button
                type="button"
                className="sd-btn sd-btn-ghost"
                onClick={() => {
                  setSearchInput("");
                  setStatus("All");
                  setSort("createdAt:desc");
                }}
              >
                Clear filters
              </button>
            ) : (
              <button type="button" className="sd-btn sd-btn-primary" onClick={openCreate}>
                <Plus size={18} />
                Add student
              </button>
            )}
          </div>
        ) : (
          <div aria-busy={listQuery.isFetching}>
            <RecordTable
              students={students}
              loading={listQuery.isLoading}
              onView={setDetailId}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
            {meta && meta.total > 0 ? (
              <div className="sd-pager">
                <p>
                  Showing {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
                </p>
                <div>
                  <button type="button" className="sd-btn sd-btn-ghost" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                    Previous
                  </button>
                  <span>
                    Page {meta.page} of {meta.totalPages}
                  </span>
                  <button
                    type="button"
                    className="sd-btn sd-btn-ghost"
                    disabled={page >= meta.totalPages}
                    onClick={() => setPage((value) => value + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </main>

      <StudentFormDialog
        open={formOpen}
        mode={formMode}
        session={formSession}
        initial={formInitial}
        pending={saveMutation.isPending}
        serverErrors={serverErrors}
        formError={formError}
        onOpenChange={setFormOpen}
        onSubmit={(input) => saveMutation.mutate(input)}
      />
      <StudentDetailDialog
        studentId={detailId}
        onOpenChange={(open) => !open && setDetailId(null)}
        onEdit={(student) => { setDetailId(null); openEdit(student); }}
        onDelete={(student) => { setDetailId(null); setDeleteTarget(student); }}
      />
      <DeleteStudentDialog
        student={deleteTarget}
        pending={deleteMutation.isPending}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget)}
      />
    </div>
  );
}

function Stat({
  label,
  value,
  loading,
  icon,
  tone,
}: {
  label: string;
  value?: number;
  loading: boolean;
  icon: React.ReactNode;
  tone?: "active" | "inactive";
}) {
  return (
    <article className={`sd-stat${tone ? ` is-${tone}` : ""}`}>
      <div className="sd-stat-icon">{icon}</div>
      <p className="sd-stat-label">{label}</p>
      <p className="sd-stat-value">
        {loading ? <span className="sd-skeleton sd-skeleton-num" /> : value == null ? "—" : <CountUp value={value} />}
      </p>
    </article>
  );
}
