import { Button } from "@/components/ui/button";

export function GoalPicker({
  value,
  onChange,
}: {
  value: 3 | 5 | 10;
  onChange: (n: 3 | 5 | 10) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {([3, 5, 10] as const).map((n) => (
        <Button
          key={n}
          variant={value === n ? "default" : "outline"}
          className="min-h-12"
          onClick={() => onChange(n)}
        >
          {n} заданий
        </Button>
      ))}
    </div>
  );
}
