import { ArrowRight } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { href } from '@/lib/router';
import { BrandPicker } from '@/components/Picker';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { BassString, TrebleString } from '@/domain/types';

function Entry({ brandId, kind, string }: { brandId: string; kind: 'c' | 'b'; string: TrebleString | BassString }) {
  const specs = Object.entries(string.specs ?? {});
  return (
    <AccordionItem value={string.id}>
      <AccordionTrigger className="gap-4 text-left hover:text-primary hover:no-underline">
        <span className="grid flex-1 gap-x-6 sm:grid-cols-[18rem_1fr]">
          <span className="text-lg font-extrabold">{string.name}</span>
          <span className="self-center text-sm font-semibold text-muted-foreground">{string.material}</span>
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <p className="max-w-prose text-base text-muted-foreground">{string.tone}</p>
        <a href={href('/componi', { m: brandId, [kind]: string.id })} className="btn-primary mt-4">
          Usa nel set <ArrowRight className="h-4 w-4" />
        </a>
        {specs.length > 0 && (
          <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            {specs.map(([tension, rows]) => (
              <div key={tension} className="overflow-x-auto">
                <table className="w-full text-right">
                  <caption className="pb-1 text-left font-bold">Tensione {tension}</caption>
                  <thead>
                    <tr className="border-b text-muted-foreground">
                      <th className="py-1 text-left">Corda</th>
                      <th>mm</th>
                      <th>kg</th>
                      <th>lbs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((s) => (
                      <tr key={s.stringNumber} className="border-b last:border-0">
                        <th className="py-1 text-left font-semibold">{s.note}</th>
                        <td>{s.gaugeMm.toFixed(2)}</td>
                        <td>{s.tensionKg.toFixed(1)}</td>
                        <td>{s.tensionLbs.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

export function CatalogExplorerView({ params }: { params: URLSearchParams }) {
  const lab = useStringLab();
  const brand = lab.brands.find((b) => b.id === params.get('m')) ?? lab.brands[0];
  if (!brand) return <p className="py-20 text-muted-foreground">Carico il catalogo…</p>;

  const groups = [
    { kind: 'c', title: 'Cantini', strings: brand.trebles },
    { kind: 'b', title: 'Bassi', strings: brand.basses },
  ] as const;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="page-title">Catalogo</h1>
        <BrandPicker
          brands={lab.brands}
          value={brand.id}
          onChange={(m) => window.location.replace(href('/catalogo', { m }))}
          className="w-full sm:w-72"
        />
      </div>

      <Tabs defaultValue="c" className="mt-6 flex flex-col">
        <TabsList className="tabs-list">
          {groups.map((g) => (
            <TabsTrigger key={g.kind} value={g.kind} className="tab">
              {g.title} ({g.strings.length})
            </TabsTrigger>
          ))}
        </TabsList>
        {groups.map((g) => (
          <TabsContent key={g.kind} value={g.kind}>
            <Accordion key={brand.id} type="single" collapsible className="border-t">
              {g.strings.map((s) => (
                <Entry key={s.id} brandId={brand.id} kind={g.kind} string={s} />
              ))}
            </Accordion>
            {!g.strings.length && <p className="py-5 text-muted-foreground">Nessuna corda inserita.</p>}
          </TabsContent>
        ))}
      </Tabs>

      <p className="mt-6 text-sm text-muted-foreground">
        Tensioni disponibili: {brand.tensions.map((t) => t.label).join(', ') || 'nessuna'}.
      </p>
    </div>
  );
}
