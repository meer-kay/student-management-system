import type { StudentInput } from "./types";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9+\-().\s]+$/;

export function validateStudent(input: StudentInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const className = input.class.trim();

  if (name.length < 2) errors.name = "Enter at least 2 characters.";
  else if (name.length > 80) errors.name = "Name must be 80 characters or fewer.";

  if (!emailPattern.test(email)) errors.email = "Enter a valid email address.";
  else if (email.length > 120) errors.email = "Email must be 120 characters or fewer.";

  const digits = phone.replace(/\D/g, "");
  if (!phone || digits.length < 7) errors.phone = "Enter a phone number with at least 7 digits.";
  else if (!phonePattern.test(phone)) errors.phone = "Use digits, spaces, and + - ( ) only.";
  else if (phone.length > 30) errors.phone = "Phone must be 30 characters or fewer.";

  if (!className) errors.class = "Enter a class.";
  else if (className.length > 40) errors.class = "Class must be 40 characters or fewer.";

  if (input.status !== "Active" && input.status !== "Inactive") {
    errors.status = "Status must be Active or Inactive.";
  }

  return errors;
}
