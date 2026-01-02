import { Check } from "lucide-react";

type SectionListProps = {
  items: string[];
};

export function SectionList({ items }: SectionListProps) {
  if (!items?.length) {
    return <p className="text-sm text-muted-foreground">Sin elementos.</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex gap-2">
          <span className="mt-[2px]">
            <Check className="h-4 w-4 opacity-70" />
          </span>
          <span className="text-sm text-foreground">{item}</span>
        </li>
      ))}
    </ul>
  );
}
