import React from "react";

export function Card({ children, className = "" }: any) {
  return (
    <div
      className={`rounded-2xl border border-border-default bg-surface-raised p-4 shadow-sm transition-all duration-300 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardContent({ children, className = "" }: any) {
  return <div className={`p-4 ${className}`}>{children}</div>;
}
