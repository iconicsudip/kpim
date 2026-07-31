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
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="space-y-2">
        <Label>Which column is your date?</Label>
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
        <Label>Which column is the category/grouping? (optional)</Label>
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

      <div className="space-y-2 sm:col-span-2">
        <Label>Which column(s) are the value(s) you want to track?</Label>
        <div className="flex flex-wrap gap-x-6 gap-y-2 rounded-md border p-3">
          {columns.map((col) => {
            const checked = mapping.valueColumns.includes(col);
            return (
              <label key={col} className="flex items-center gap-2 text-sm">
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
