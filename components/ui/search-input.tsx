"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react"; // Opsional: icon search

interface SearchInputProps {
  placeholder?: string;
  initialValue?: string;
  onChange: (value: string) => void;
}

export function SearchInput({
  placeholder = "Cari...",
  initialValue = "",
  onChange,
}: SearchInputProps) {
  const [value, setValue] = useState(initialValue);

  // Sync jika initialValue dari parent berubah
  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
    onChange(newValue); // Lempar value ke parent
  };

  // WAJIB RETURN JSX (Tag HTML)
  return (
    <div className="relative flex items-center w-full max-w-sm">
      <Search className="absolute left-3 h-4 w-4 text-muted" aria-hidden />
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-full border border-line bg-surface py-2 pl-9 pr-4 text-sm text-ink placeholder:text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand shadow-sm"
      />
    </div>
  );
}
