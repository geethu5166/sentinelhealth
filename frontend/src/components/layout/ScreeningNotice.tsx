import React from "react";

/** Compact honesty strip — screening decision support, not clinical diagnosis. */
export const ScreeningNotice: React.FC<{ sample?: boolean }> = ({ sample = false }) => {
  return (
    <div
      role="status"
      className="border-b border-border bg-muted/60 px-4 py-1.5 text-center text-[11px] leading-relaxed text-muted-foreground"
    >
      {sample
        ? "Sample screening data · not connected to a live API · not for individual diagnosis or employment actions"
        : "Screening decision support · aggregate signals only · not for individual diagnosis or employment actions"}
    </div>
  );
};
