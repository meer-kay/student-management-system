export type StudentStatus = "Active" | "Inactive";

export type Student = {
  id: string;
  name: string;
  email: string;
  phone: string;
  class: string;
  status: StudentStatus;
  createdAt: string;
  updatedAt: string;
};

export type StudentInput = {
  name: string;
  email: string;
  phone: string;
  class: string;
  status: StudentStatus;
};

export type ListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  stats: {
    total: number;
    active: number;
    inactive: number;
  };
};

export type ListResponse = {
  success: true;
  data: Student[];
  meta: ListMeta;
};

export type StudentResponse = {
  success: true;
  data: Student;
  message?: string;
};

export const emptyStudent = (): StudentInput => ({
  name: "",
  email: "",
  phone: "",
  class: "",
  status: "Active",
});
