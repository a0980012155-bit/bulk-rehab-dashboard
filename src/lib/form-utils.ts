"use client";

import { parseDateOnly } from "./dates";

export const numberOrNull = (formData: FormData, key: string) => {
  const value = formData.get(key);
  if (value === null || value === "") return null;
  return Number(value);
};

export const stringOrNull = (formData: FormData, key: string) => {
  const value = formData.get(key);
  if (value === null || value === "") return null;
  return String(value);
};

export const dateFromForm = (formData: FormData, key = "date") => {
  const value = String(formData.get(key));
  return parseDateOnly(value);
};
