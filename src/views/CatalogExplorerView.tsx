import { useStringLab } from '@/hooks/use-string-lab';
import { href } from '@/lib/router';
import type { BassString, TrebleString } from '@/domain/types';

function Entry({ brandId, kind, string }: { brandId: string; kind: 'c' | 'b'; string: TrebleString | BassString }) {
  const specs = Object.entries(string.specs ?? {});
  return (
    <li className="grid gap-x-8 gap-y-2 border-t py-5 md:grid-cols-[16rem_1fr]">
      <div>
        <h3 className="text-lg font-extrabold">{string.name}</h3>
        <p className="text-sm font-semibold text-primary">{string.material}</p>
      </div>
      <div className="min-w-0">
        <p className="max-w-prose text-muted-foreground">{string.tone}</p>
        <div className="mt-2 flex flex-wrap items-start gap-x-6 gap-y-1 text-sm font-bold">
          <a href={href('/componi', { m: brandId, [kind]: string.id })} className="py-2 text-primary underline-offset-4 hover:underline">
            Usa nel set
          </a>
          {specs.length > 0 && (
            <details className="min-w-0 open:w-full">
              <summary className="cursor-pointer py-2 text-primary">Diametri e tensioni</summary>
              <div className="grid gap-4 pt-2 font-normal xl:grid-cols-2">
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
            </details>
          )}
        </div>
      </div>
    </li>
  );
}

export function CatalogExplorerView({ params }: { params: URLSearchParams }) {
  const lab = useStringLab();
  const brand = lab.brands.find((b) => b.id === params.get('m')) ?? lab.brands[0];
  if (!brand) return <p className="py-20 text-muted-foreground">Carico il catalogo…</p>;

  return (
    <div>
      <h1 className="page-title">Catalogo</h1>
      <nav aria-label="Marche" className="mt-6 flex flex-wrap gap-2">
        {lab.brands.map((b) => (
          <a
            key={b.id}
            href={href('/catalogo', { m: b.id })}
            aria-current={b.id === brand.id ? 'true' : undefined}
            className="choice aria-[current]:border-primary aria-[current]:bg-primary aria-[current]:text-primary-foreground"
          >
            {b.name}
          </a>
        ))}
      </nav>

      <p className="mt-6 text-muted-foreground">
        Tensioni disponibili: {brand.tensions.map((t) => t.label).join(', ') || 'nessuna'}.
      </p>

      {(
        [
          ['Cantini', 'c', brand.trebles],
          ['Bassi', 'b', brand.basses],
        ] as const
      ).map(([title, kind, strings]) => (
        <section key={`${brand.id}-${kind}`} className="mt-10">
          <h2 className="display mb-3 text-2xl">{title}</h2>
          <ul>
            {strings.map((s) => (
              <Entry key={s.id} brandId={brand.id} kind={kind} string={s} />
            ))}
          </ul>
          {!strings.length && <p className="text-muted-foreground">Nessuna corda inserita.</p>}
        </section>
      ))}
    </div>
  );
}
