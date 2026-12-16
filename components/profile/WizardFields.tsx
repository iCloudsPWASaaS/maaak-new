"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

export type WizardOption = {
  value: string;
  label: string;
  group?: string;
};

function groupOptions(options: WizardOption[]) {
  const groups = new Map<string, WizardOption[]>();
  const plain: WizardOption[] = [];

  for (const option of options) {
    if (!option.group) {
      plain.push(option);
      continue;
    }
    const current = groups.get(option.group) || [];
    current.push(option);
    groups.set(option.group, current);
  }

  return { plain, groups };
}

export function WizardSection({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex h-full flex-col rounded-2xl border border-[#E8E0D4] bg-white p-5 shadow-[0_8px_24px_rgba(64,45,22,0.05)]">
      <div className="mb-4 flex items-start gap-3 border-b border-[#E8E0D4] pb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F2EBE0] text-[#9C743C]">
          <Icon className="h-[18px] w-[18px]" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-lg font-bold leading-tight break-words text-[#201A14]">
            {title}
          </h2>
          <p className="mt-1.5 text-xs leading-5 break-words text-[#6B6155]">
            {description}
          </p>
        </div>
      </div>
      <div className="grid content-start gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function WizardFieldShell({
  id,
  label,
  hint,
  required,
  counter,
  full,
  children,
}: {
  id?: string;
  label: string;
  hint?: string;
  required?: boolean;
  counter?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={full ? "sm:col-span-2" : undefined}>
      <div className="mb-2 flex items-start justify-between gap-3">
        <label
          id={id}
          htmlFor={id}
          className="text-[13px] font-semibold text-[#201A14]"
        >
          {label} {required && <span className="text-[#A97C3F]">*</span>}
        </label>
        {counter && (
          <span className="shrink-0 text-[11px] font-medium text-[#9C743C]">
            {counter}
          </span>
        )}
      </div>
      {hint && <p className="mb-2 text-[11px] text-[#6B6155]">{hint}</p>}
      {children}
    </div>
  );
}

const controlClass =
  "w-full rounded-xl border border-[#E8E0D4] bg-[#FBF7F2] px-3.5 py-2.5 text-sm text-[#201A14] outline-none transition placeholder:text-[#8B8072] focus:border-[#A97C3F] focus:bg-white focus:ring-2 focus:ring-[#A97C3F]/15";

export function WizardSelect({
  label,
  value,
  options,
  onChange,
  hint,
  required,
  placeholder = "Select an option",
  full,
}: {
  label: string;
  value: string;
  options: WizardOption[];
  onChange: (value: string) => void;
  hint?: string;
  required?: boolean;
  placeholder?: string;
  full?: boolean;
}) {
  const { plain, groups } = groupOptions(options);
  const id = useId();

  return (
    <WizardFieldShell
      id={id}
      label={label}
      hint={hint}
      required={required}
      full={full}
    >
      <select
        id={id}
        aria-required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={controlClass}
      >
        <option value="">{placeholder}</option>
        {plain.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {Array.from(groups.entries()).map(([group, items]) => (
          <optgroup key={group} label={group}>
            {items.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </WizardFieldShell>
  );
}

export function WizardInput({
  label,
  value,
  onChange,
  placeholder,
  hint,
  required,
  full,
  maxLength,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  full?: boolean;
  maxLength?: number;
  type?: string;
}) {
  const id = useId();
  return (
    <WizardFieldShell
      id={id}
      label={label}
      hint={hint}
      required={required}
      full={full}
    >
      <input
        id={id}
        aria-required={required}
        type={type}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={controlClass}
      />
    </WizardFieldShell>
  );
}

export function WizardTextarea({
  label,
  value,
  onChange,
  placeholder,
  hint,
  required,
  maxLength = 300,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <WizardFieldShell
      id={id}
      label={label}
      hint={hint}
      required={required}
      full
      counter={`${value.length} / ${maxLength} characters`}
    >
      <textarea
        id={id}
        aria-required={required}
        rows={4}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${controlClass} resize-none`}
      />
    </WizardFieldShell>
  );
}

export function WizardChips({
  label,
  values,
  options,
  max,
  onChange,
  hint,
  required,
}: {
  label: string;
  values: string[];
  options: WizardOption[];
  max: number;
  onChange: (values: string[]) => void;
  hint?: string;
  required?: boolean;
}) {
  const id = useId();
  function toggle(value: string) {
    if (values.includes(value)) {
      onChange(values.filter((item) => item !== value));
      return;
    }
    if (values.length >= max) return;
    onChange([...values, value]);
  }

  return (
    <WizardFieldShell
      id={id}
      label={label}
      hint={hint}
      required={required}
      full
      counter={`${values.length} / ${max} selected`}
    >
      <div
        role="group"
        aria-labelledby={id}
        className="flex max-h-56 flex-wrap gap-2 overflow-y-auto rounded-xl border border-[#E8E0D4] bg-[#FBF7F2] p-3"
      >
        {options.map((option) => {
          const active = values.includes(option.value);
          const disabled = !active && values.length >= max;
          return (
            <button
              key={option.value}
              type="button"
              disabled={disabled}
              onClick={() => toggle(option.value)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                active
                  ? "border-[#14110E] bg-[#14110E] text-[#9C743C]"
                  : "border-[#E8E0D4] bg-white text-[#201A14] hover:border-[#A97C3F] disabled:cursor-not-allowed disabled:opacity-40"
              }`}
            >
              {active && <Check className="h-3 w-3" />}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </WizardFieldShell>
  );
}

export function WizardSearchableSelect({
  label,
  value,
  options,
  onChange,
  hint,
  required,
  placeholder = "Select an option",
  full = true,
}: {
  label: string;
  value: string;
  options: WizardOption[];
  onChange: (value: string) => void;
  hint?: string;
  required?: boolean;
  placeholder?: string;
  full?: boolean;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return options.filter(
      (option) =>
        !needle ||
        option.label.toLowerCase().includes(needle) ||
        (option.group || "").toLowerCase().includes(needle),
    );
  }, [options, query]);

  const selected = options.find((option) => option.value === value);

  function choose(option: WizardOption) {
    onChange(option.value);
    setQuery("");
    setOpen(false);
  }

  return (
    <WizardFieldShell
      id={id}
      label={label}
      hint={hint}
      required={required}
      full={full}
    >
      <div ref={containerRef} className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={id}
          onClick={() => setOpen((current) => !current)}
          className={`${controlClass} flex items-center justify-between gap-3 text-left`}
        >
          <span className={selected ? undefined : "text-[#8B8072]"}>
            {selected?.label || placeholder}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#6B6155] transition ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-[#E8E0D4] bg-white shadow-[0_12px_32px_rgba(32,26,20,0.16)]">
            <div className="relative border-b border-[#E8E0D4] p-2">
              <Search className="absolute top-1/2 left-5 h-3.5 w-3.5 -translate-y-1/2 text-[#6B6155]" />
              <input
                autoFocus
                value={query}
                aria-label={`Search ${label}`}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Type to filter..."
                className="w-full rounded-lg border border-[#E8E0D4] bg-[#FBF7F2] py-2 pr-3 pl-9 text-xs outline-none focus:border-[#A97C3F] focus:bg-white"
              />
            </div>
            <div
              role="listbox"
              aria-labelledby={id}
              className="max-h-56 overflow-y-auto p-1.5"
            >
              {filtered.map((option) => {
                const active = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => choose(option)}
                    className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      active
                        ? "bg-[#F2EBE0] text-[#201A14]"
                        : "text-[#201A14] hover:bg-[#FBF7F2]"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block leading-4">{option.label}</span>
                      {option.group && (
                        <span className="mt-0.5 block text-[10px] text-[#8B8072]">
                          {option.group}
                        </span>
                      )}
                    </span>
                    {active && (
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A97C3F]" />
                    )}
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <span className="block px-2.5 py-3 text-[11px] text-[#6B6155]">
                  No options found.
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </WizardFieldShell>
  );
}

export function WizardSearchableChips({
  label,
  values,
  options,
  max,
  onChange,
  hint,
  required,
}: {
  label: string;
  values: string[];
  options: WizardOption[];
  max?: number;
  onChange: (values: string[]) => void;
  hint?: string;
  required?: boolean;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return options.filter(
      (option) =>
        !needle ||
        option.label.toLowerCase().includes(needle) ||
        (option.group || "").toLowerCase().includes(needle),
    );
  }, [options, query]);

  const atLimit = max !== undefined && values.length >= max;

  function toggle(value: string) {
    if (values.includes(value)) {
      onChange(values.filter((item) => item !== value));
      return;
    }
    if (atLimit) return;
    onChange([...values, value]);
  }

  function renderOption(option: WizardOption) {
    const active = values.includes(option.value);
    const disabled = !active && atLimit;
    return (
      <button
        key={option.value}
        type="button"
        role="option"
        aria-selected={active}
        disabled={disabled}
        onClick={() => toggle(option.value)}
        className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
          active
            ? "bg-[#F2EBE0] text-[#201A14]"
            : "text-[#201A14] hover:bg-[#FBF7F2]"
        } disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <span
          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
            active
              ? "border-[#A97C3F] bg-[#A97C3F] text-white"
              : "border-[#C9BDAA] bg-white"
          }`}
        >
          {active && <Check className="h-3 w-3" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block leading-4">{option.label}</span>
        </span>
      </button>
    );
  }

  const filteredGroups = groupOptions(filtered);

  return (
    <WizardFieldShell
      id={id}
      label={label}
      hint={hint}
      required={required}
      full
      counter={
        max === undefined
          ? `${values.length} selected`
          : `${values.length}/${max} selected`
      }
    >
      <div ref={containerRef} className="relative">
        {values.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {values.map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`Remove ${value}`}
                onClick={() => toggle(value)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#14110E] px-3 py-1 text-[11px] font-semibold text-[#9C743C]"
              >
                <span>{value}</span>
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={id}
          onClick={() => setOpen((current) => !current)}
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E8E0D4] bg-[#FBF7F2] px-3.5 py-2.5 text-left text-sm outline-none transition hover:border-[#A97C3F] focus:border-[#A97C3F] focus:bg-white focus:ring-2 focus:ring-[#A97C3F]/15"
        >
          <span className={values.length ? "text-[#201A14]" : "text-[#8B8072]"}>
            {values.length
              ? "Add or remove selections..."
              : "Search and select..."}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#6B6155] transition ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-[#E8E0D4] bg-white shadow-[0_12px_32px_rgba(32,26,20,0.16)]">
            <div className="relative border-b border-[#E8E0D4] p-2">
              <Search className="absolute top-1/2 left-5 h-3.5 w-3.5 -translate-y-1/2 text-[#6B6155]" />
              <input
                autoFocus
                value={query}
                aria-label={`Search ${label}`}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Type to filter..."
                className="w-full rounded-lg border border-[#E8E0D4] bg-[#FBF7F2] py-2 pr-3 pl-9 text-xs outline-none focus:border-[#A97C3F] focus:bg-white"
              />
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-[#E8E0D4] px-3 py-2">
              <span className="text-[11px] font-semibold text-[#6B6155]">
                {max === undefined
                  ? `${values.length} selected`
                  : `${values.length} of ${max} selected`}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[11px] font-semibold text-[#9C743C] hover:text-[#201A14]"
              >
                Close
              </button>
            </div>
            <div
              role="listbox"
              aria-labelledby={id}
              aria-multiselectable="true"
              className="max-h-56 overflow-y-auto p-1.5"
            >
              {filteredGroups.plain.map(renderOption)}
              {Array.from(filteredGroups.groups.entries()).map(
                ([group, items]) => (
                  <div key={group} role="group" aria-label={group}>
                    <span className="block px-2.5 pt-2 pb-1 text-[10px] font-bold tracking-[0.12em] text-[#9C743C] uppercase">
                      {group}
                    </span>
                    {items.map(renderOption)}
                  </div>
                ),
              )}
              {filtered.length === 0 && (
                <span className="block px-2.5 py-3 text-[11px] text-[#6B6155]">
                  No options found.
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </WizardFieldShell>
  );
}
