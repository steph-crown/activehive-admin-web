import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const DELETE_CONFIRMATION_WORD = "DELETE";

export function isDeleteConfirmed(value: string): boolean {
  return value.trim() === DELETE_CONFIRMATION_WORD;
}

type TypedConfirmFieldProps = {
  value: string;
  onChange: (value: string) => void;
};

/** Asks the admin to type DELETE before a permanent delete goes through. */
export function TypedConfirmField({
  value,
  onChange,
}: Readonly<TypedConfirmFieldProps>) {
  return (
    <div className="mt-3 space-y-1.5">
      <Label htmlFor="typed-delete-confirmation" className="text-xs">
        Type {DELETE_CONFIRMATION_WORD} to confirm
      </Label>
      <Input
        id="typed-delete-confirmation"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        placeholder={DELETE_CONFIRMATION_WORD}
      />
    </div>
  );
}
