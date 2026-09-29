import clsx, { type ClassValue } from "clsx";
import slugify from "slugify";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function createSlug(value: string) {
  return slugify(value, {
    lower: true,
    strict: true,
    trim: true,
  });
}

export function cleanNullableText(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const cleaned = value.trim();
  return cleaned.length ? cleaned : null;
}

export function cleanStringArray(values: string[] | null | undefined) {
  if (!values?.length) {
    return [];
  }

  return Array.from(
    new Set(
      values
        .map((value) => value.trim())
        .filter((value) => value.length > 0),
    ),
  );
}

export function firstSentence(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const [sentence] = value.split(/(?<=[.!?])\s+/);
  return sentence?.trim() || value.trim();
}

export function countBy<T extends string>(values: T[]) {
  return values.reduce<Record<T, number>>((accumulator, value) => {
    accumulator[value] = (accumulator[value] ?? 0) + 1;
    return accumulator;
  }, {} as Record<T, number>);
}
