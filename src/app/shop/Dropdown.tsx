import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import "./dropdown.css";

export type Option = { value: string; label: string };

// Radix keeps "" for "nothing chosen", so an empty option needs a stand-in.
const NONE = "__none";
const wrap = (value: string) => value || NONE;

/** The shop's own dropdown, used instead of the browser's. */
export function Dropdown({ label, value, options, onChange, className = "" }: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Select.Root value={wrap(value)} onValueChange={(next) => onChange(next === NONE ? "" : next)}>
      <Select.Trigger className={`dd ${className}`} aria-label={label}>
        <Select.Value />
        <Select.Icon asChild><ChevronDown size={15} /></Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content className="dd-menu" position="popper" sideOffset={6}>
          <Select.Viewport>
            {options.map((option) => (
              <Select.Item className="dd-item" key={option.value} value={wrap(option.value)}>
                <Select.ItemText>{option.label}</Select.ItemText>
                <Select.ItemIndicator><Check size={15} /></Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
