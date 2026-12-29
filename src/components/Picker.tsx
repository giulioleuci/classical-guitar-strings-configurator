import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Brand } from '@/domain/types';

export interface Option {
  value: string;
  label: string;
  sub?: string;
}

/** Menu di scelta: etichetta sempre visibile, voci su due righe. */
export function Picker({
  label,
  value,
  options,
  onChange,
  placeholder = 'Scegli…',
  className,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const selected = options.find((o) => o.value === value);
  return (
    <Select value={selected ? value : ''} onValueChange={onChange}>
      <SelectTrigger
        aria-label={label}
        className={cn('h-auto min-h-[3.75rem] gap-3 bg-card px-3 text-left text-foreground hover:border-primary', className)}
      >
        {/* div, non span: SelectTrigger tronca a una riga i suoi span diretti. */}
        <div className="min-w-0">
          <span className="block text-xs font-medium text-muted-foreground">{label}</span>
          <span className="block truncate text-base font-bold">
            <SelectValue placeholder={placeholder}>{selected?.label}</SelectValue>
          </span>
        </div>
      </SelectTrigger>
      <SelectContent className="max-w-[calc(100vw-2rem)]">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} textValue={o.label} className="min-h-11">
            <span className="block font-semibold">{o.label}</span>
            {o.sub && <span className="block text-xs text-muted-foreground">{o.sub}</span>}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function BrandPicker({
  brands,
  value,
  onChange,
  className,
}: {
  brands: Brand[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <Picker
      label="Marca"
      value={value}
      onChange={onChange}
      className={className}
      options={brands.map((b) => ({ value: b.id, label: b.name, sub: `${b.trebles.length} cantini, ${b.basses.length} bassi` }))}
    />
  );
}
