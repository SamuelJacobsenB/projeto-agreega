import type { LucideIcon } from "lucide-react";

export type NavigationItem<T extends string> = {
  value: T;
  label: string;
  icon: LucideIcon;
};

type NavigationProps<T extends string> = {
  items: readonly NavigationItem<T>[];
  activeSection: T;
  onChange: (section: T) => void;
};

export function Navigation<T extends string>({
  items,
  activeSection,
  onChange,
}: NavigationProps<T>) {
  return (
    <nav
      aria-label="Seções"
      className="rounded-xl border border-border bg-card p-2"
    >
      <div className="grid grid-cols-3 gap-2">
        {items.map((item) => {
          const isActive = activeSection === item.value;
          const Icon = item.icon;

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onChange(item.value)}
              aria-label={item.label}
              aria-pressed={isActive}
              title={item.label}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon size={17} className="shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
