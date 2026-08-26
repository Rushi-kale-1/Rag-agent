"use client";

import { useEffect, useState } from "react";
import {
  Check,
  X,
  AlertCircle,
  AlertTriangle,
  Info,
} from "lucide-react";

const notificationConfig = {
  success: {
    icon: Check,
    label: "Success",
    color: "#477A5A",
  },

  error: {
    icon: AlertCircle,
    label: "Error",
    color: "#B84A45",
  },

  warning: {
    icon: AlertTriangle,
    label: "Warning",
    color: "#B8863B",
  },

  info: {
    icon: Info,
    label: "Information",
    color: "#6B6A64",
  },
};

export default function Notification({
  type = "success",
  title,
  message,
  duration = 3500,
  onClose,
}) {
  const [visible, setVisible] = useState(false);

  const config =
    notificationConfig[type] ||
    notificationConfig.success;

  const Icon = config.icon;

  useEffect(() => {
    const showTimer = requestAnimationFrame(() => {
      setVisible(true);
    });

    return () => cancelAnimationFrame(showTimer);
  }, []);

  useEffect(() => {
    if (!duration) return;

    const timer = setTimeout(() => {
      closeNotification();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  function closeNotification() {
    setVisible(false);

    setTimeout(() => {
      onClose?.();
    }, 300);
  }

  return (
    <div
      className={`fixed right-5 top-5 z-[9999] w-[360px] max-w-[calc(100vw-40px)] transform transition-all duration-300 ease-out ${
        visible
          ? "translate-x-0 opacity-100"
          : "translate-x-[120%] opacity-0"
      }`}
    >
      <div className="relative overflow-hidden border border-[#D8D5CC] bg-[#FAF9F5] shadow-[0_14px_40px_rgba(23,23,23,0.14)]">

        {/* Left status line */}
        <div
          className="absolute left-0 top-0 h-full w-[3px]"
          style={{
            backgroundColor: config.color,
          }}
        />

        <div className="flex items-start gap-3 px-4 py-4">

          {/* Icon */}
          <div
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border"
            style={{
              borderColor: `${config.color}4D`,
              backgroundColor: `${config.color}12`,
            }}
          >
            <Icon
              className="h-4 w-4"
              style={{
                color: config.color,
              }}
              strokeWidth={2.5}
            />
          </div>

          {/* Content */}
          <div className="min-w-0 flex-1 pr-5">

            <div className="flex items-center gap-2">
              <p
                className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em]"
                style={{
                  color: config.color,
                }}
              >
                {config.label}
              </p>

              <span
                className="h-1 w-1 rounded-full"
                style={{
                  backgroundColor: config.color,
                }}
              />
            </div>

            {title && (
              <p className="mt-1 text-[14px] font-semibold text-[#171717]">
                {title}
              </p>
            )}

            {message && (
              <p className="mt-1 text-[12px] leading-5 text-[#6B6A64]">
                {message}
              </p>
            )}

          </div>

          {/* Close */}
          <button
            type="button"
            onClick={closeNotification}
            aria-label="Close notification"
            className="absolute right-3 top-3 text-[#96938A] transition hover:text-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress bar */}
        {duration > 0 && (
          <div className="absolute bottom-0 left-0 h-[2px] w-full bg-[#D8D5CC]">
            <div
              className="h-full origin-left"
              style={{
                backgroundColor: config.color,
                animation: `notificationProgress ${duration}ms linear forwards`,
              }}
            />
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes notificationProgress {
          from {
            transform: scaleX(1);
          }

          to {
            transform: scaleX(0);
          }
        }
      `}</style>
    </div>
  );
}