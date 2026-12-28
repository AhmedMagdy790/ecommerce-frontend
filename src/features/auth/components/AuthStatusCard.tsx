import type { ReactNode } from "react";

const tones = {
  info: "bg-primary-soft text-primary",
  success: "bg-[var(--color-success)]/10 text-[var(--color-success)]",
  error: "bg-error-bg text-error",
};

interface Props {
  title: string;
  description: string;
  icon: ReactNode;
  tone?: keyof typeof tones;
  children?: ReactNode;
}

export default function AuthStatusCard({ title, description, icon, tone = "info", children }: Props) {
  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-text-secondary">{description}</p>
      </div>
      <div className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-8">
        <div className="flex justify-center py-2">
          <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${tones[tone]}`}>{icon}</div>
        </div>
        {children}
      </div>
    </div>
  );
}

export const authButton =
  "flex w-full items-center justify-center gap-2 rounded-xl bg-button-bg px-4 py-3.5 text-sm font-semibold text-button-text shadow-md transition hover:bg-button-bg-hover disabled:cursor-not-allowed disabled:opacity-60";