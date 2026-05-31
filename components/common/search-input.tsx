"use client";

import * as React from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Debounce in ms before firing onChange. Default 350. */
  debounce?: number;
  className?: string;
}

/**
 * Debounced search box. Keeps its own local input state for responsiveness and
 * pushes debounced changes up to the parent.
 */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  debounce = 350,
  className,
}: SearchInputProps) {
  const [local, setLocal] = React.useState(value);
  const [prevValue, setPrevValue] = React.useState(value);

  // Keep local in sync when the parent resets the value externally.
  // (Adjusting state during render — the React-recommended alternative to an effect.)
  if (value !== prevValue) {
    setPrevValue(value);
    setLocal(value);
  }

  React.useEffect(() => {
    if (local === value) return;
    const t = setTimeout(() => onChange(local), debounce);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [local, debounce]);

  return (
    <div className={cn("relative w-full max-w-sm", className)}>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        className="pr-9 pl-9"
        aria-label="Search"
      />
      {local ? (
        <button
          type="button"
          onClick={() => {
            setLocal("");
            onChange("");
          }}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
          aria-label="Clear search"
        >
          <XIcon className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
