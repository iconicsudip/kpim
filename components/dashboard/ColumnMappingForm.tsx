import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ColumnMapping } from "@/lib/csv/types";

const NONE = "__none__";

export function ColumnMappingForm({
  columns,
  mapping,
  onChange,
}: {
  columns: string[];
  mapping: ColumnMapping;
  onChange: (mapping: ColumnMapping) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground font-semibold">Which column is your date?</Label>
        <Select
          value={mapping.dateColumn ?? NONE}
          onValueChange={(v) => onChange({ ...mapping, dateColumn: v === NONE ? null : v })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>None</SelectItem>
            {columns.map((col) => (
              <SelectItem key={col} value={col}>
                {col}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground font-semibold">Which column is the category/grouping? (optional)</Label>
        <Select
          value={mapping.categoryColumn ?? NONE}
          onValueChange={(v) => onChange({ ...mapping, categoryColumn: v === NONE ? null : v })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>None</SelectItem>
            {columns.map((col) => (
              <SelectItem key={col} value={col}>
                {col}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground font-semibold">Which column(s) are the value(s) you want to track?</Label>
        <div className="flex flex-wrap gap-3 rounded-md border border-border/40 p-3 bg-muted/5">
          {columns.map((col) => {
            const checked = mapping.valueColumns.includes(col);
            return (
              <label key={col} className="flex items-center gap-2 text-sm text-white font-medium cursor-pointer">
                <Checkbox
                  checked={checked}
                  onCheckedChange={(v) => {
                    const next = v
                      ? [...mapping.valueColumns, col]
                      : mapping.valueColumns.filter((c) => c !== col);
                    onChange({ ...mapping, valueColumns: next });
                  }}
                />
                {col}
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
