import { isValidPhoneNumber } from "react-phone-number-input";
import * as yup from "yup";

export function isValidPhoneValue(value: string | null | undefined): boolean {
  if (!value?.trim()) return false;
  return isValidPhoneNumber(value);
}

/** Optional phone — empty is allowed; non-empty must be valid E.164. */
export function yupPhoneOptional() {
  return yup
    .string()
    .default("")
    .test("valid-phone", "Enter a valid phone number", (value) => {
      if (!value?.trim()) return true;
      return isValidPhoneNumber(value);
    });
}

/** Required phone with E.164 validation. */
export function yupPhoneRequired(message = "Phone number is required") {
  return yup
    .string()
    .required(message)
    .test("valid-phone", "Enter a valid phone number", (value) =>
      Boolean(value && isValidPhoneNumber(value)),
    );
}

/**
 * Phone for edit forms: optional, and a value left unchanged from what is on
 * record always passes (records may hold legacy formats). Provide the original
 * through the form `context`: `useForm({ context: { originalPhone } })`.
 */
export function yupPhoneEditable() {
  return yup
    .string()
    .default("")
    .test("valid-phone", "Enter a valid phone number", function (value) {
      const trimmed = value?.trim();
      if (!trimmed) return true;
      const original = (this.options.context as { originalPhone?: string } | undefined)
        ?.originalPhone;
      if (original && trimmed === original.trim()) return true;
      return isValidPhoneNumber(trimmed);
    });
}

/** Phone to send on update: omitted when empty or unchanged. */
export function changedPhoneOrUndefined(
  next: string | null | undefined,
  original: string | null | undefined,
): string | undefined {
  const value = next?.trim();
  if (!value || value === (original ?? "").trim()) return undefined;
  return value;
}
