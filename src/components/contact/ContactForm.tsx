"use client";

import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import type { Dictionary } from "@/content";
import { useInquiry } from "@/components/providers/Inquiry";
import { CopyButton } from "@/components/ui/Bits";
import { RollLabel } from "@/components/ui/Button";
import { Magnetic } from "@/components/ui/Magnetic";
import type { Locale } from "@/lib/i18n";
import {
  budgets,
  inquiryFields,
  inquiryLimits,
  inquiryProjectTypes,
  validateField,
  validateValues,
  type InquiryErrors,
  type InquiryField,
  type InquiryValues,
} from "@/lib/inquiry";
import { contactMode } from "@/lib/site";
import { buttonClass } from "@/lib/styles";
import { cn, fill } from "@/lib/utils";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "invalid" }
  | { kind: "success"; name: string; email: string }
  | { kind: "static" }
  | { kind: "error"; reason: "notConfigured" | "network" | "server" | "rateLimited" };

const EMPTY: InquiryValues = { name: "", email: "", projectType: "", budget: "", description: "" };

const fieldBase =
  "w-full rounded-none border border-line-strong bg-ink-raised/60 px-4 py-3.5 text-base text-paper placeholder:text-paper-faint transition-colors duration-200 hover:border-paper-faint focus:border-marker focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker aria-[invalid=true]:border-marker";

export function ContactForm({
  locale,
  email,
  t,
  common,
}: {
  locale: Locale;
  email: string;
  t: Dictionary["contact"];
  common: Pick<Dictionary["common"], "copied" | "copyFailed">;
}) {
  const uid = useId();
  const [values, setValues] = useState<InquiryValues>(EMPTY);
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [touched, setTouched] = useState<Partial<Record<InquiryField, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [prefilled, setPrefilled] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const refs = useRef<Partial<Record<InquiryField, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null>>>({});
  const statusRef = useRef<HTMLDivElement>(null);
  const { prefill } = useInquiry();

  // A brief handed over from Project Blueprint (applied once per hand-off, during render).
  const [appliedPrefill, setAppliedPrefill] = useState<number | null>(null);
  if (prefill && prefill.id !== appliedPrefill) {
    setAppliedPrefill(prefill.id);
    setValues((current) => ({
      ...current,
      projectType: prefill.projectType ?? current.projectType,
      description: prefill.description ?? current.description,
    }));
    setErrors((current) => ({ ...current, projectType: undefined, description: undefined }));
    setStatus({ kind: "idle" });
    setPrefilled(true);
  }

  const id = (field: InquiryField) => `${uid}-${field}`;
  const errorText = (field: InquiryField) => {
    const code = errors[field];
    if (!code) return undefined;
    const messages: Partial<Record<string, string>> = t.errors[field];
    return messages[code] ?? t.errors.summary;
  };

  const update = (field: InquiryField) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    if (touched[field] || errors[field]) {
      setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
    }
  };

  const blur = (field: InquiryField) => () => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors((current) => ({ ...current, [field]: validateField(field, values[field]) }));
  };

  const message = [
    `${t.form.name}: ${values.name.trim()}`,
    `${t.form.email}: ${values.email.trim()}`,
    `${t.form.projectType}: ${t.projectTypes[values.projectType as keyof typeof t.projectTypes] ?? "—"}`,
    `${t.form.budget}: ${t.budgets[values.budget as keyof typeof t.budgets] ?? "—"}`,
    "",
    values.description.trim(),
  ].join("\n");
  const mailto = `mailto:${email}?subject=${encodeURIComponent(fill(t.form.mailSubject, { name: values.name.trim() }))}&body=${encodeURIComponent(message)}`;

  const focusStatus = () => window.requestAnimationFrame(() => statusRef.current?.focus({ preventScroll: false }));

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === "sending") return;

    const nextErrors = validateValues(values);
    setErrors(nextErrors);
    setTouched({ name: true, email: true, projectType: true, budget: true, description: true });
    const firstInvalid = inquiryFields.find((field) => nextErrors[field]);
    if (firstInvalid) {
      setStatus({ kind: "invalid" });
      refs.current[firstInvalid]?.focus();
      return;
    }

    if (honeypot) {
      setStatus({ kind: "success", name: values.name.trim(), email: values.email.trim() });
      return;
    }

    if (contactMode === "static") {
      setStatus({ kind: "static" });
      focusStatus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, locale, company: honeypot }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; errors?: InquiryErrors };
      if (response.ok && data.ok) {
        setStatus({ kind: "success", name: values.name.trim(), email: values.email.trim() });
        setValues(EMPTY);
        setTouched({});
        setPrefilled(false);
        focusStatus();
        return;
      }
      if (response.status === 400 && data.errors) {
        setErrors(data.errors);
        setStatus({ kind: "invalid" });
        const first = inquiryFields.find((field) => data.errors?.[field]);
        if (first) refs.current[first]?.focus();
        return;
      }
      const reason = response.status === 503 ? "notConfigured" : response.status === 429 ? "rateLimited" : "server";
      setStatus({ kind: "error", reason });
      focusStatus();
    } catch {
      setStatus({ kind: "error", reason: "network" });
      focusStatus();
    }
  };

  if (status.kind === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="panel-in border border-line-strong p-8 outline-none md:p-12">
        <CircleCheck aria-hidden className="size-8 text-marker" />
        <h3 className="mt-6 font-display text-title font-light text-paper">{t.status.successTitle}</h3>
        <p className="mt-4 max-w-[44ch] text-lead text-paper-dim">
          {fill(t.status.successText, { name: status.name, email: status.email })}
        </p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className={cn(buttonClass("secondary", "sm"), "mt-8")}>
          <RollLabel>{t.status.sendAnother}</RollLabel>
        </button>
      </div>
    );
  }

  const showError = (field: InquiryField) => Boolean(errors[field]) && (touched[field] || status.kind === "invalid");
  const describedBy = (field: InquiryField, hint?: boolean) =>
    [hint ? `${id(field)}-hint` : null, showError(field) ? `${id(field)}-error` : null].filter(Boolean).join(" ") || undefined;

  const renderField = ({ field, label, hint, children }: { field: InquiryField; label: string; hint?: string; children: ReactNode }) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={id(field)} className="flex items-baseline justify-between gap-4 text-sm text-paper-dim">
        <span>{label}</span>
        <span className="text-micro text-paper-faint" aria-hidden="true">
          {t.form.required}
        </span>
      </label>
      {children}
      {hint ? (
        <p id={`${id(field)}-hint`} className="text-micro text-paper-faint">
          {hint}
        </p>
      ) : null}
      {showError(field) ? (
        <p id={`${id(field)}-error`} className="flex items-center gap-1.5 text-sm text-marker">
          <CircleAlert aria-hidden className="size-4 shrink-0" />
          {errorText(field)}
        </p>
      ) : null}
    </div>
  );

  const fallback = status.kind === "static" || status.kind === "error";
  const errorReason = status.kind === "error" ? status.reason : null;

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby={`${uid}-title`} className="flex flex-col gap-7">
      <h3 id={`${uid}-title`} className="sr-only">
        {t.form.title}
      </h3>

      {prefilled ? (
        <p role="status" className="panel-in border-l-2 border-marker bg-ink-raised px-4 py-3 text-sm text-paper">
          {t.status.prefilled}
        </p>
      ) : null}

      <div className="grid gap-7 sm:grid-cols-2">
        {renderField({
          field: "name",
          label: t.form.name,
          children: (
            <input
              ref={(element) => {
                refs.current.name = element;
              }}
              id={id("name")}
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={inquiryLimits.name.max}
              value={values.name}
              onChange={update("name")}
              onBlur={blur("name")}
              aria-invalid={showError("name")}
              aria-describedby={describedBy("name")}
              className={fieldBase}
            />
          ),
        })}
        {renderField({
          field: "email",
          label: t.form.email,
          children: (
            <input
              ref={(element) => {
                refs.current.email = element;
              }}
              id={id("email")}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={inquiryLimits.email.max}
              placeholder={t.form.emailPlaceholder}
              value={values.email}
              onChange={update("email")}
              onBlur={blur("email")}
              aria-invalid={showError("email")}
              aria-describedby={describedBy("email")}
              className={fieldBase}
            />
          ),
        })}
        {renderField({
          field: "projectType",
          label: t.form.projectType,
          children: (
            <SelectField
              refCallback={(element) => {
                refs.current.projectType = element;
              }}
              id={id("projectType")}
              name="projectType"
              value={values.projectType}
              onChange={update("projectType")}
              onBlur={blur("projectType")}
              invalid={showError("projectType")}
              describedBy={describedBy("projectType")}
              placeholder={t.form.select}
              options={inquiryProjectTypes.map((value) => ({ value, label: t.projectTypes[value] }))}
            />
          ),
        })}
        {renderField({
          field: "budget",
          label: t.form.budget,
          children: (
            <SelectField
              refCallback={(element) => {
                refs.current.budget = element;
              }}
              id={id("budget")}
              name="budget"
              value={values.budget}
              onChange={update("budget")}
              onBlur={blur("budget")}
              invalid={showError("budget")}
              describedBy={describedBy("budget")}
              placeholder={t.form.select}
              options={budgets.map((value) => ({ value, label: t.budgets[value] }))}
            />
          ),
        })}
      </div>

      {renderField({
        field: "description",
        label: t.form.description,
        hint: t.form.descriptionHint,
        children: (
          <div className="relative">
            <textarea
              ref={(element) => {
                refs.current.description = element;
              }}
              id={id("description")}
              name="description"
              required
              rows={7}
              maxLength={inquiryLimits.description.max}
              placeholder={t.form.descriptionPlaceholder}
              value={values.description}
              onChange={update("description")}
              onBlur={blur("description")}
              aria-invalid={showError("description")}
              aria-describedby={describedBy("description", true)}
              className={cn(fieldBase, "min-h-44 resize-y pb-9")}
            />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-4 font-mono text-micro text-paper-faint">
              {fill(t.form.counter, { count: values.description.length, max: inquiryLimits.description.max })}
            </span>
          </div>
        ),
      })}

      {/* Spam trap: invisible to people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" name="company" value={honeypot} onChange={(event) => setHoneypot(event.target.value)} />
        </label>
      </div>

      {status.kind === "invalid" ? (
        <p role="alert" className="flex items-center gap-2 text-sm text-marker">
          <CircleAlert aria-hidden className="size-4 shrink-0" />
          {t.errors.summary}
        </p>
      ) : null}

      {fallback ? (
        <div ref={statusRef} tabIndex={-1} role="alert" className="panel-in border border-line-strong p-6 outline-none">
          {status.kind === "static" ? (
            <>
              <p className="font-display text-subtitle font-light text-paper">{t.status.staticTitle}</p>
              <p className="mt-3 text-paper-dim">{fill(t.status.staticText, { email })}</p>
            </>
          ) : (
            <p className="flex items-start gap-2 text-paper">
              <CircleAlert aria-hidden className="mt-1 size-4 shrink-0 text-marker" />
              <span>{errorReason ? fill(t.status[errorReason], { email }) : null}</span>
            </p>
          )}
          {errorReason !== "rateLimited" ? (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <CopyButton text={message} label={t.status.copyMessage} copiedLabel={common.copied} failedLabel={common.copyFailed} />
              <a href={mailto} className="link-line text-sm text-paper">
                {t.status.openEmail}
              </a>
              <span className="font-mono text-micro text-paper-faint">{email}</span>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-5 pt-1">
        <Magnetic>
          <button type="submit" disabled={status.kind === "sending"} className={buttonClass("primary")}>
            {status.kind === "sending" ? (
              <>
                <LoaderCircle aria-hidden className="size-4 animate-spin" />
                <span>{t.form.sending}</span>
              </>
            ) : (
              <RollLabel>{t.form.submit}</RollLabel>
            )}
          </button>
        </Magnetic>
        <span aria-live="polite" className="sr-only">
          {status.kind === "sending" ? t.form.sending : ""}
        </span>
      </div>
    </form>
  );
}

function SelectField({
  refCallback,
  id,
  name,
  value,
  onChange,
  onBlur,
  invalid,
  describedBy,
  placeholder,
  options,
}: {
  refCallback: (element: HTMLSelectElement | null) => void;
  id: string;
  name: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  onBlur: () => void;
  invalid: boolean;
  describedBy?: string;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div className="relative">
      <select
        ref={refCallback}
        id={id}
        name={name}
        required
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={cn(fieldBase, "appearance-none pr-11", value ? "text-paper" : "text-paper-faint")}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-ink text-paper">
            {option.label}
          </option>
        ))}
      </select>
      <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-paper-dim">
        <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
