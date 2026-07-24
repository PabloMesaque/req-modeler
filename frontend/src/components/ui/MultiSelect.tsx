import { cn } from "@/lib/cn";

export interface MultiSelectOption {
  value: number;
  label: string;
  group?: string;
}

interface Props {
  options: MultiSelectOption[];
  selected: number[];
  onChange: (values: number[]) => void;
  emptyLabel?: string;
}

export function MultiSelect({ options, selected, onChange, emptyLabel }: Props) {
  function toggle(value: number) {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  }

  const groups = Array.from(new Set(options.map((o) => o.group ?? "")));

  if (options.length === 0) {
    return <p className="text-sm text-slate-400">{emptyLabel ?? "Nenhuma opção disponível"}</p>;
  }

  return (
    <div className="max-h-56 overflow-y-auto rounded-md border border-slate-300 bg-white p-2">
      {groups.map((group) => (
        <div key={group} className="mb-2 last:mb-0">
          {group && (
            <div className="px-1 py-1 text-xs font-semibold uppercase text-slate-400">{group}</div>
          )}
          {options
            .filter((o) => (o.group ?? "") === group)
            .map((option) => (
              <label
                key={option.value}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm hover:bg-slate-50",
                )}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option.value)}
                  onChange={() => toggle(option.value)}
                  className="rounded border-slate-300"
                />
                {option.label}
              </label>
            ))}
        </div>
      ))}
    </div>
  );
}
