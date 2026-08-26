"use client";

import { Loader2 } from "lucide-react";

/**
 * Reusable confirmation dialog for actions that need an explicit user choice.
 */
export default function AlertDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  isConfirming = false,
  tone = "danger",
}) {
  if (!isOpen) return null;

  const isDanger = tone === "danger";
  const accentColor = isDanger ? "#B84A45" : "#E4572E";
  const confirmClassName = isDanger
    ? "bg-[#B84A45] hover:bg-[#9F3733]"
    : "bg-[#171717] hover:bg-[#E4572E]";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#171717]/35 p-4"
      onMouseDown={(event) => event.stopPropagation()}
      role="presentation"
    >
      <section
        className="w-full max-w-[420px] border border-[#D8D5CC] bg-[#FAF9F5] shadow-[0_16px_44px_rgba(23,23,23,0.18)]"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-dialog-title"
      >
        <div className="border-b border-[#D8D5CC] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="h-px w-5" style={{ backgroundColor: accentColor }} />
            <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: accentColor }}>
              {isDanger ? "Destructive action" : "Confirmation required"}
            </span>
          </div>
          <h3 id="alert-dialog-title" className="mt-3 text-[18px] font-bold tracking-[-0.025em] text-[#171717]">
            {title}
          </h3>
        </div>

        <div className="px-5 py-5 text-[12px] leading-5 text-[#6B6A64]">{description}</div>

        <div className="flex justify-end gap-2 border-t border-[#D8D5CC] bg-[#F3F0E8] px-5 py-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isConfirming}
            className="h-9 rounded-[6px] border border-[#D8D5CC] bg-[#FAF9F5] px-3.5 text-[11px] font-semibold text-[#171717] transition hover:border-[#A9A69D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isConfirming}
            className={`flex h-9 items-center gap-2 rounded-[6px] px-3.5 text-[11px] font-semibold text-[#FAF9F5] transition disabled:cursor-not-allowed disabled:opacity-60 ${confirmClassName}`}
          >
            {isConfirming && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
