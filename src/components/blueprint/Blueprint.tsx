"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Copy,
  Download,
  LayoutDashboard,
  MousePointerClick,
  PanelsTopLeft,
  Plus,
  Rocket,
  Send,
  ShoppingBag,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useId, useMemo, useReducer, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import type { Dictionary } from "@/content";
import { featureOrder, productTypes, suggestedFeatures, timelines } from "@/content/blueprint";
import type { FeatureId, ProductType } from "@/content/types";
import { useInquiry } from "@/components/providers/Inquiry";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { RollLabel } from "@/components/ui/Button";
import type { Locale } from "@/lib/i18n";
import { inquiryLimits } from "@/lib/inquiry";
import { buttonClass } from "@/lib/styles";
import { cn, copyText, fill, pad2 } from "@/lib/utils";
import {
  blueprintReducer,
  briefToMarkdown,
  buildBrief,
  furthestStep,
  initialState,
  isBlueprintState,
  LIMITS,
  STEP_COUNT,
  SUMMARY_MIN,
  SUMMARY_STEP,
  validateStep,
  type Brief,
  type BriefLabels,
  type StepError,
} from "./logic";

const STORAGE_KEY = "project-blueprint:v1";
const EASE = [0.16, 1, 0.3, 1] as const;
/** Sandboxed previews can't start downloads; the copy action covers that case. */
const DOWNLOADS_ENABLED = process.env.NEXT_PUBLIC_SANDBOXED !== "1";

const ICONS: Record<ProductType, LucideIcon> = {
  website: PanelsTopLeft,
  landing: MousePointerClick,
  webapp: LayoutDashboard,
  ecommerce: ShoppingBag,
  mvp: Rocket,
  experience: Sparkles,
};

const fieldClass =
  "w-full rounded-none border border-line-strong bg-ink/70 px-4 py-3.5 text-base text-paper placeholder:text-paper-faint transition-colors hover:border-paper-faint focus:border-marker focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker aria-[invalid=true]:border-marker";

const optionFocus = "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-marker";

type BlueprintT = Dictionary["blueprint"];

function labelsFor(brief: Brief, t: BlueprintT, formattedDate: string): BriefLabels {
  return {
    ...t.brief,
    untitled: t.titleBlock.untitled,
    productLabel: t.type.options[brief.productType].label,
    productHint: t.type.options[brief.productType].hint,
    timelineLabel: t.timeline.options[brief.timeline].label,
    featureLabel: (feature: FeatureId) => t.features.options[feature],
    question: (feature: FeatureId) => t.questions[feature],
    nextStep: t.nextSteps[brief.productType],
    formattedDate,
  };
}

export function Blueprint({ locale, t }: { locale: Locale; t: BlueprintT }) {
  const [state, dispatch] = useReducer(blueprintReducer, initialState);
  const [error, setError] = useState<StepError | null>(null);
  const [restored, setRestored] = useState(false);
  const [today, setToday] = useState("—");
  const [notice, setNotice] = useState("");
  const [interacted, setInteracted] = useState(false);
  const hydrated = useRef(false);
  const previousStep = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const summaryField = useRef<HTMLTextAreaElement>(null);
  const noticeTimer = useRef<number | null>(null);
  const { scrollTo } = useSmoothScroll();
  const { setPrefill } = useInquiry();
  const uid = useId();
  const errorId = `${uid}-error`;

  const dateFormat = useMemo(
    () => new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "short", year: "numeric" }),
    [locale],
  );

  // After hydration, restore a draft saved in this browser and show today's date.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (isBlueprintState(parsed) && (parsed.productType || parsed.summary.trim())) {
            previousStep.current = parsed.step;
            dispatch({ type: "restore", state: parsed });
            setRestored(true);
          }
        }
      } catch {
        // Storage can be unavailable (private mode, sandboxed frames). The tool works without it.
      }
      hydrated.current = true;
      setToday(dateFormat.format(new Date()));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [dateFormat]);

  // Save the draft as it changes.
  useEffect(() => {
    if (!hydrated.current) return;
    const id = window.setTimeout(() => {
      try {
        if (state === initialState) window.localStorage.removeItem(STORAGE_KEY);
        else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore storage failures
      }
    }, 250);
    return () => window.clearTimeout(id);
  }, [state]);

  // Move focus to the new step (only after the visitor acts, never on restore).
  useEffect(() => {
    if (previousStep.current === state.step) return;
    previousStep.current = state.step;
    if (!interacted) return;
    const element = sheet.current;
    if (element && element.getBoundingClientRect().top < 0) scrollTo(element);
    const frame = window.requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, [state.step, interacted, scrollTo]);

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const brief = useMemo(() => buildBrief(state), [state]);
  const formattedDate = brief ? dateFormat.format(new Date(brief.createdAt)) : today;
  const markdown = brief ? briefToMarkdown(brief, labelsFor(brief, t, formattedDate)) : "";
  const furthest = furthestStep(state);

  const flash = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 4000);
  };

  const goTo = (step: number) => {
    setInteracted(true);
    setError(null);
    dispatch({ type: "goTo", step });
  };

  const next = (event: FormEvent) => {
    event.preventDefault();
    const problem = validateStep(state, state.step);
    if (problem) {
      setError(problem);
      return;
    }
    setInteracted(true);
    if (state.step === SUMMARY_STEP - 1) dispatch({ type: "submit", at: new Date() });
    else dispatch({ type: "goTo", step: state.step + 1 });
  };

  const reset = () => {
    setInteracted(true);
    setRestored(false);
    setError(null);
    setNotice("");
    dispatch({ type: "reset" });
  };

  const insertStarter = (starter: string) => {
    const current = state.summary.trimEnd();
    const value = current ? `${current}\n${starter}` : starter;
    dispatch({ type: "setField", field: "summary", value });
    window.requestAnimationFrame(() => {
      const field = summaryField.current;
      if (!field) return;
      field.focus();
      const gap = value.indexOf("…", current ? current.length : 0);
      if (gap >= 0) field.setSelectionRange(gap, gap + 1);
    });
  };

  const send = () => {
    if (!brief) return;
    setPrefill({ projectType: brief.productType, description: markdown.slice(0, inquiryLimits.description.max) });
    flash(t.actions.sent);
    const contact = document.getElementById("contact");
    if (!contact) return;
    scrollTo(contact, {
      onComplete: () => document.querySelector<HTMLInputElement>("#contact input[name='name']")?.focus({ preventScroll: true }),
    });
  };

  const copy = async () => {
    const ok = await copyText(markdown);
    flash(ok ? t.actions.copied : "");
  };

  const download = () => {
    if (!brief) return;
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${brief.id}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // An error stays visible only while it still applies to the current step.
  const activeError = error && validateStep(state, state.step) === error ? error : null;
  const errorMessage = activeError ? fill(t.errors[activeError], { min: SUMMARY_MIN }) : "";
  const announcement = interacted
    ? fill(t.stepAnnouncement, { n: state.step + 1, total: STEP_COUNT, name: t.stepNames[state.step] })
    : "";

  const stepHeading = (text: string) => (
    <h3 ref={heading} tabIndex={-1} className="max-w-[22ch] font-display text-title font-light text-paper outline-none">
      {text}
    </h3>
  );

  const stepNav = (isLast: boolean) => (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
      {state.step > 0 ? (
        <button type="button" onClick={() => goTo(state.step - 1)} className={buttonClass("secondary", "sm")}>
          <ArrowLeft aria-hidden className="size-4" />
          <span>{t.actions.back}</span>
        </button>
      ) : (
        <span />
      )}
      <button type="submit" className={buttonClass("primary", "sm")}>
        <RollLabel>{isLast ? t.actions.generate : t.actions.next}</RollLabel>
        <ArrowRight aria-hidden className="size-4" />
      </button>
    </div>
  );

  const errorLine = activeError ? (
    <p id={errorId} role="alert" className="mt-6 flex items-center gap-2 text-sm text-marker">
      <CircleAlert aria-hidden className="size-4 shrink-0" />
      {errorMessage}
    </p>
  ) : null;

  let body: ReactNode;
  if (state.step === 0) {
    body = (
      <form noValidate onSubmit={next}>
        {stepHeading(t.type.question)}
        <fieldset className="mt-8" aria-describedby={activeError ? errorId : undefined}>
          <legend className="sr-only">{t.type.question}</legend>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {productTypes.map((type) => {
              const Icon = ICONS[type];
              const option = t.type.options[type];
              const checked = state.productType === type;
              return (
                <label
                  key={type}
                  className={cn(
                    "relative flex cursor-pointer flex-row-reverse items-start gap-4 border p-4 transition-colors duration-300 sm:flex-col sm:items-stretch sm:gap-7 sm:p-5",
                    optionFocus,
                    checked ? "border-marker bg-marker/[0.07]" : "border-line-strong bg-ink/60 hover:border-paper-faint",
                  )}
                >
                  <input
                    type="radio"
                    name={`${uid}-type`}
                    value={type}
                    checked={checked}
                    onChange={() => dispatch({ type: "setProductType", value: type })}
                    className="sr-only"
                  />
                  <span className="flex shrink-0 items-start justify-between gap-3 sm:shrink">
                    <Icon aria-hidden className={cn("hidden size-6 transition-colors sm:block", checked ? "text-marker" : "text-paper-dim")} strokeWidth={1.5} />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-5 place-items-center rounded-full border transition-colors",
                        checked ? "border-marker bg-marker text-ink" : "border-line-strong",
                      )}
                    >
                      {checked ? <Check className="size-3" strokeWidth={3} /> : null}
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-1 items-start gap-3">
                    <Icon aria-hidden className={cn("mt-1 size-5 shrink-0 transition-colors sm:hidden", checked ? "text-marker" : "text-paper-dim")} strokeWidth={1.5} />
                    <span>
                      <span className="block font-display text-subtitle font-light text-paper">{option.label}</span>
                      <span className="mt-1.5 block text-sm text-paper-dim">{option.hint}</span>
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        {errorLine}
        {stepNav(false)}
      </form>
    );
  } else if (state.step === 1) {
    body = (
      <form noValidate onSubmit={next}>
        {stepHeading(t.idea.question)}
        <div className="mt-8 grid gap-8">
          <div className="grid gap-2">
            <label htmlFor={`${uid}-summary`} className="text-sm text-paper-dim">
              {t.idea.summaryLabel}
            </label>
            <textarea
              ref={summaryField}
              id={`${uid}-summary`}
              rows={5}
              maxLength={LIMITS.summary}
              value={state.summary}
              placeholder={t.idea.summaryPlaceholder}
              onChange={(event) => dispatch({ type: "setField", field: "summary", value: event.target.value })}
              aria-invalid={activeError === "summary"}
              aria-describedby={cn(`${uid}-summary-hint`, activeError === "summary" && errorId)}
              className={cn(fieldClass, "min-h-36 resize-y")}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-micro text-paper-faint">
              <span id={`${uid}-summary-hint`}>{fill(t.idea.minHint, { min: SUMMARY_MIN })}</span>
              <span className="font-mono">{fill(t.idea.counter, { count: state.summary.trim().length })}</span>
            </div>
          </div>

          <div>
            <p className="text-sm text-paper-faint">{t.idea.starters}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {t.idea.starterList.map((starter) => (
                <li key={starter}>
                  <button
                    type="button"
                    onClick={() => insertStarter(starter)}
                    className="rounded-full border border-line-strong px-3.5 py-1.5 text-left text-sm text-paper-dim transition-colors hover:border-paper hover:text-paper"
                  >
                    {starter}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <div className="grid content-start gap-2">
              <label htmlFor={`${uid}-name`} className="text-sm text-paper-dim">
                {t.idea.nameLabel} <span className="text-paper-faint">({t.idea.optional})</span>
              </label>
              <input
                id={`${uid}-name`}
                type="text"
                maxLength={LIMITS.name}
                value={state.name}
                placeholder={t.idea.namePlaceholder}
                onChange={(event) => dispatch({ type: "setField", field: "name", value: event.target.value })}
                className={fieldClass}
              />
            </div>
            <div className="grid content-start gap-2">
              <label htmlFor={`${uid}-audience`} className="text-sm text-paper-dim">
                {t.idea.audienceLabel} <span className="text-paper-faint">({t.idea.optional})</span>
              </label>
              <input
                id={`${uid}-audience`}
                type="text"
                maxLength={LIMITS.audience}
                value={state.audience}
                placeholder={t.idea.audiencePlaceholder}
                onChange={(event) => dispatch({ type: "setField", field: "audience", value: event.target.value })}
                className={fieldClass}
              />
            </div>
          </div>
        </div>
        {errorLine}
        {stepNav(false)}
      </form>
    );
  } else if (state.step === 2) {
    const suggested = state.productType ? suggestedFeatures[state.productType] : [];
    const others = featureOrder.filter((feature) => !suggested.includes(feature));
    const chip = (feature: FeatureId) => {
      const checked = state.features.includes(feature);
      return (
        <li key={feature}>
          <label
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors duration-300",
              optionFocus,
              checked ? "border-marker bg-marker text-ink" : "border-line-strong text-paper-dim hover:border-paper hover:text-paper",
            )}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => dispatch({ type: "toggleFeature", value: feature })}
              className="sr-only"
            />
            {checked ? <Check aria-hidden className="size-3.5" strokeWidth={2.5} /> : <Plus aria-hidden className="size-3.5" />}
            {t.features.options[feature]}
          </label>
        </li>
      );
    };
    body = (
      <form noValidate onSubmit={next}>
        {stepHeading(t.features.question)}
        <fieldset className="mt-8" aria-describedby={activeError ? errorId : undefined}>
          <legend className="sr-only">{t.features.question}</legend>
          {state.productType ? (
            <div>
              <p className="text-sm text-marker">
                {fill(t.features.suggested, { type: t.type.options[state.productType].label })}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">{suggested.map(chip)}</ul>
            </div>
          ) : null}
          <div className="mt-9">
            <p className="text-sm text-paper-faint">{t.features.other}</p>
            <ul className="mt-3 flex flex-wrap gap-2">{others.map(chip)}</ul>
          </div>
          <p aria-live="polite" className="mt-7 font-mono text-micro text-paper-faint">
            {fill(t.features.selected, { count: state.features.length })}
          </p>
        </fieldset>
        {errorLine}
        {stepNav(false)}
      </form>
    );
  } else if (state.step === 3) {
    body = (
      <form noValidate onSubmit={next}>
        {stepHeading(t.timeline.question)}
        <fieldset className="mt-8" aria-describedby={activeError ? errorId : undefined}>
          <legend className="sr-only">{t.timeline.question}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {timelines.map((id) => {
              const option = t.timeline.options[id];
              const checked = state.timeline === id;
              return (
                <label
                  key={id}
                  className={cn(
                    "flex cursor-pointer items-start gap-4 border p-5 transition-colors duration-300",
                    optionFocus,
                    checked ? "border-marker bg-marker/[0.07]" : "border-line-strong bg-ink/60 hover:border-paper-faint",
                  )}
                >
                  <input
                    type="radio"
                    name={`${uid}-timeline`}
                    value={id}
                    checked={checked}
                    onChange={() => dispatch({ type: "setTimeline", value: id })}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 grid size-4 shrink-0 place-items-center rounded-full border",
                      checked ? "border-marker" : "border-line-strong",
                    )}
                  >
                    {checked ? <span className="size-2 rounded-full bg-marker" /> : null}
                  </span>
                  <span>
                    <span className="block font-display text-subtitle font-light text-paper">{option.label}</span>
                    <span className="mt-1 block text-sm text-paper-dim">{option.hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-6 max-w-[56ch] text-sm text-paper-faint">{t.timeline.note}</p>
        </fieldset>
        {errorLine}
        {stepNav(true)}
      </form>
    );
  } else if (brief) {
    body = (
      <BriefSheet
        brief={brief}
        t={t}
        formattedDate={formattedDate}
        headingRef={heading}
        actions={
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={send} className={buttonClass("primary")}>
              <Send aria-hidden className="size-4" />
              <RollLabel>{t.actions.send}</RollLabel>
            </button>
            <button type="button" onClick={copy} className={buttonClass("secondary", "sm")}>
              <Copy aria-hidden className="size-4" />
              <span>{t.actions.copy}</span>
            </button>
            {DOWNLOADS_ENABLED ? (
              <button type="button" onClick={download} className={buttonClass("secondary", "sm")}>
                <Download aria-hidden className="size-4" />
                <span>{t.actions.download}</span>
              </button>
            ) : null}
            <span className="flex flex-wrap gap-x-5 gap-y-2 pl-1 text-sm">
              <button type="button" onClick={() => goTo(0)} className="link-line text-paper">
                {t.actions.edit}
              </button>
              <button type="button" onClick={reset} className="link-line text-paper-dim">
                {t.actions.restart}
              </button>
            </span>
          </div>
        }
      />
    );
  }

  return (
    <div>
      {restored ? (
        <p className="panel-in mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-l-2 border-marker bg-ink-raised px-4 py-3 text-sm text-paper">
          {t.restored}
          <button type="button" onClick={reset} className="link-line text-paper-dim">
            {t.actions.restart}
          </button>
        </p>
      ) : null}

      <div ref={sheet} className="crop-marks sheet-grid relative border border-line-strong">
        <div className="flex flex-col gap-4 border-b border-line-strong bg-ink/75 px-4 py-3.5 md:flex-row md:items-center md:justify-between md:px-7">
          <ol className="flex flex-wrap items-center gap-1" aria-label={t.title}>
            {t.stepNames.map((name, index) => {
              const current = index === state.step;
              const reachable = index <= furthest;
              const complete = index < SUMMARY_STEP ? !validateStep(state, index) : Boolean(state.briefId);
              return (
                <li key={name}>
                  <button
                    type="button"
                    disabled={!reachable}
                    aria-current={current ? "step" : undefined}
                    onClick={() => !current && goTo(index)}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors duration-300",
                      current
                        ? "bg-paper text-ink"
                        : reachable
                          ? "text-paper-dim hover:bg-ink-high hover:text-paper"
                          : "cursor-not-allowed text-paper-faint",
                    )}
                  >
                    <span className="font-mono text-micro">
                      {complete && !current ? <Check aria-hidden className="size-3.5 text-marker" strokeWidth={2.5} /> : pad2(index + 1)}
                    </span>
                    <span className={cn(!current && "max-sm:sr-only")}>{name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="font-mono text-micro text-paper-faint">
            {t.sheet} {pad2(state.step + 1)} {t.of} {pad2(STEP_COUNT)}
          </p>
        </div>

        <div className="relative min-h-[34rem] px-4 py-8 sm:px-6 md:px-10 md:py-12">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={state.step}
              initial={{ opacity: 0, x: 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -28 }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              {body}
            </m.div>
          </AnimatePresence>
        </div>

        <div className="flex justify-end">
          <dl className="grid w-full grid-cols-2 border-t border-line-strong font-mono text-micro sm:w-auto sm:grid-cols-[minmax(0,14rem)_auto_auto_auto] sm:border-l">
            {[
              { term: t.titleBlock.project, value: state.name.trim() || t.titleBlock.untitled },
              { term: t.titleBlock.sheet, value: `${pad2(state.step + 1)} / ${pad2(STEP_COUNT)}` },
              { term: t.titleBlock.date, value: formattedDate },
              { term: t.titleBlock.revision, value: state.briefId ? "A" : t.titleBlock.draft },
            ].map((cell, index) => (
              <div
                key={cell.term}
                className={cn(
                  "min-w-0 border-line-strong bg-ink/75 px-4 py-3",
                  index % 2 === 0 && "border-r",
                  index < 2 && "border-b sm:border-b-0",
                  index < 3 && "sm:border-r",
                )}
              >
                <dt className="text-paper-faint">{cell.term}</dt>
                <dd className="mt-0.5 truncate text-paper">{cell.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <p role="status" aria-live="polite" className="mt-4 min-h-6 text-sm text-marker">
        {notice}
      </p>
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

function BriefSheet({
  brief,
  t,
  formattedDate,
  headingRef,
  actions,
}: {
  brief: Brief;
  t: BlueprintT;
  formattedDate: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  actions: ReactNode;
}) {
  const product = t.type.options[brief.productType];
  const rows: Array<{ label: string; value: ReactNode }> = [
    {
      label: t.brief.product,
      value: (
        <>
          {product.label}
          <span className="mt-0.5 block text-sm text-ink/60">{product.hint}</span>
        </>
      ),
    },
    { label: t.brief.idea, value: <span className="whitespace-pre-line">{brief.summary}</span> },
    ...(brief.audience ? [{ label: t.brief.audience, value: brief.audience }] : []),
    {
      label: t.brief.features,
      value: (
        <ul className="flex flex-wrap gap-1.5">
          {brief.features.map((feature) => (
            <li key={feature} className="border border-ink/25 px-2 py-0.5 text-sm">
              {t.features.options[feature]}
            </li>
          ))}
        </ul>
      ),
    },
    ...(brief.worthDiscussing.length > 0
      ? [
          {
            label: t.brief.worth,
            value: (
              <ul className="flex flex-wrap gap-1.5">
                {brief.worthDiscussing.map((feature) => (
                  <li key={feature} className="border border-dashed border-ink/35 px-2 py-0.5 text-sm text-ink/75">
                    {t.features.options[feature]}
                  </li>
                ))}
              </ul>
            ),
          },
        ]
      : []),
    { label: t.brief.timeline, value: t.timeline.options[brief.timeline].label },
    ...(brief.questions.length > 0
      ? [
          {
            label: t.brief.questions,
            value: (
              <ol className="list-decimal space-y-1.5 pl-5 marker:font-mono marker:text-ink/50">
                {brief.questions.map((feature) => (
                  <li key={feature}>{t.questions[feature]}</li>
                ))}
              </ol>
            ),
          },
        ]
      : []),
    { label: t.brief.next, value: t.nextSteps[brief.productType] },
  ];

  return (
    <div>
      <m.article
        initial={{ y: 48, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.85, ease: EASE }}
        className="relative overflow-hidden bg-paper p-6 text-ink shadow-[0_40px_90px_-30px_rgba(0,0,0,0.75)] sm:p-8 md:p-11"
      >
        <m.div
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-5 hidden size-24 place-items-center rounded-full border-2 border-marker text-center font-mono text-micro leading-tight text-marker sm:grid md:right-8 md:top-8"
          initial={{ scale: 1.5, opacity: 0, rotate: -24 }}
          animate={{ scale: 1, opacity: 1, rotate: -10 }}
          transition={{ delay: 0.55, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <span>
            {t.titleBlock.revision}
            <br />A
          </span>
        </m.div>

        <header className="border-b border-ink/15 pb-6 sm:pr-28">
          <p className="font-mono text-micro text-ink/60">{t.brief.title}</p>
          <h3 ref={headingRef} tabIndex={-1} className="mt-2 font-display text-title font-light outline-none">
            {brief.title ?? t.titleBlock.untitled}
          </h3>
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-1 font-mono text-micro">
            <div className="flex gap-2">
              <dt className="text-ink/55">{t.brief.id}</dt>
              <dd>{brief.id}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-ink/55">{t.brief.date}</dt>
              <dd>{formattedDate}</dd>
            </div>
          </dl>
        </header>

        <dl className="divide-y divide-ink/10">
          {rows.map((row, index) => (
            <m.div
              key={row.label}
              className="grid gap-2 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + index * 0.06, duration: 0.5, ease: EASE }}
            >
              <dt className="font-mono text-micro text-ink/55 sm:pt-1">{row.label}</dt>
              <dd className="min-w-0 break-words">{row.value}</dd>
            </m.div>
          ))}
        </dl>

        <footer className="mt-4 flex flex-col gap-2 border-t border-ink/15 pt-5 text-sm text-ink/65 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-[48ch]">{t.brief.noEstimate}</p>
          <p className="font-mono text-micro">{t.brief.generatedBy}</p>
        </footer>
      </m.article>
      {actions}
    </div>
  );
}
