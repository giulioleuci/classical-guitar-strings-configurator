import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Save } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { useToast } from '@/hooks/use-toast';
import { StringBed } from '@/components/StringBed';
import { href } from '@/lib/router';
import { defaultTensionIndex } from '@/lib/presets';
import type { BassString, TrebleString } from '@/domain/types';

// L'ultima scelta sopravvive al passaggio tra le pagine.
let lastQuery = '';

function StringChoices({
  legend,
  name,
  strings,
  selected,
  onSelect,
}: {
  legend: string;
  name: string;
  strings: (TrebleString | BassString)[];
  selected?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-extrabold">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {strings.map((s) => (
          <label key={s.id} className="choice flex-col !items-start">
            <input type="radio" name={name} checked={s.id === selected} onChange={() => onSelect(s.id)} />
            <span>{s.name}</span>
            <span className="sub text-xs font-medium">{s.material}</span>
          </label>
        ))}
      </div>
      {strings.map(
        (s) =>
          s.id === selected &&
          s.tone && (
            <p key={s.id} className="mt-3 max-w-prose text-sm text-muted-foreground">
              {s.tone}
            </p>
          )
      )}
    </fieldset>
  );
}

export function SetBuilderView({ params }: { params: URLSearchParams }) {
  const lab = useStringLab();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const [panelVisible, setPanelVisible] = useState(false);
  const query = params.toString() || lastQuery;
  const q = new URLSearchParams(query);

  useEffect(() => {
    lastQuery = query;
  }, [query]);

  useEffect(() => {
    if (!panel) return;
    const observer = new IntersectionObserver(([entry]) => setPanelVisible(entry.isIntersecting));
    observer.observe(panel);
    return () => observer.disconnect();
  }, [panel]);

  const brand = lab.brands.find((b) => b.id === q.get('m')) ?? lab.brands[0];
  if (!brand) return <p className="py-20 text-muted-foreground">Carico il catalogo…</p>;

  const treble = brand.trebles.find((t) => t.id === q.get('c')) ?? brand.trebles[0];
  const bass = brand.basses.find((b) => b.id === q.get('b')) ?? brand.basses[0];
  const tensionIndex = brand.tensions[Number(q.get('t') ?? NaN)] ? Number(q.get('t')) : defaultTensionIndex(brand);
  const tension = brand.tensions[tensionIndex];
  const result = treble && bass && tension ? lab.generateSetCode(brand, treble, bass, tension) : null;
  const specs = result?.specs ?? [];
  // La libreria di dominio ripiega su un'altra tensione se quella scelta non ha dati: diciamolo.
  const approximate = [treble, bass].some((s) => s?.specs && !s.specs[tension?.code] && !s.specs[tension?.label]);

  const select = (patch: Record<string, string>) => {
    const next = { m: brand.id, c: treble?.id ?? '', b: bass?.id ?? '', t: String(tensionIndex), ...patch };
    window.location.replace(href('/componi', next));
  };

  const copy = async (text: string, title: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title, description: text });
      return true;
    } catch {
      toast({ title: 'Copia non riuscita', description: 'Il browser ha negato l’accesso agli appunti.', variant: 'destructive' });
      return false;
    }
  };

  const save = async () => {
    if (!result || !treble || !bass || !tension) return;
    await lab.saveSet({
      brandId: brand.id,
      brandName: brand.name,
      trebleId: treble.id,
      trebleName: treble.name,
      bassId: bass.id,
      bassName: bass.name,
      tensionLabel: tension.label,
      generatedCode: result.code,
      explanation: result.explanation,
      totalTensionKg: result.totalTensionKg,
      totalTensionLbs: result.totalTensionLbs,
      createdAt: Date.now(),
    });
    toast({ title: 'Set salvato', description: 'Lo trovi in Salvati.' });
  };

  return (
    <div>
      <h1 className="page-title">Componi il set</h1>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
        <div className="space-y-9">
          <fieldset>
            <legend className="mb-3 text-lg font-extrabold">Marca</legend>
            <div className="flex flex-wrap gap-2">
              {lab.brands.map((b) => (
                <label key={b.id} className="choice">
                  <input
                    type="radio"
                    name="brand"
                    checked={b.id === brand.id}
                    onChange={() => window.location.replace(href('/componi', { m: b.id }))}
                  />
                  {b.name}
                </label>
              ))}
            </div>
          </fieldset>

          <StringChoices legend="Cantini" name="treble" strings={brand.trebles} selected={treble?.id} onSelect={(c) => select({ c })} />
          <StringChoices legend="Bassi" name="bass" strings={brand.basses} selected={bass?.id} onSelect={(b) => select({ b })} />

          <fieldset>
            <legend className="mb-3 text-lg font-extrabold">Tensione</legend>
            <div className="flex flex-wrap gap-2">
              {brand.tensions.map((t, i) => (
                <label key={`${t.label}-${i}`} className="choice">
                  <input type="radio" name="tension" checked={i === tensionIndex} onChange={() => select({ t: String(i) })} />
                  {t.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <section ref={setPanel} aria-label="Il tuo set" className="scroll-mt-20 overflow-hidden rounded-xl border bg-card lg:sticky lg:top-20">
          {!result ? (
            <p className="p-5 text-muted-foreground">
              A questa marca mancano cantini, bassi o tensioni. Aggiungili in <a className="underline" href={href('/dati')}>Dati</a>.
            </p>
          ) : (
            <>
              <div className="bg-field p-5 text-white">
                <p className="text-sm font-semibold text-white/75">{brand.name}</p>
                <p className="display mt-1 break-words text-3xl text-brass">{result.code}</p>
                {specs.length > 0 && treble && bass && (
                  <div className="mt-5">
                    <StringBed specs={specs} trebleName={treble.name} bassMaterial={bass.material} />
                  </div>
                )}
              </div>

              <div className="space-y-4 p-5">
                {specs.length > 0 ? (
                  <dl className="flex items-baseline justify-between gap-3">
                    <dt className="font-bold">Tensione totale</dt>
                    <dd className="text-right">
                      <span className="display text-3xl">{result.totalTensionKg}</span> kg
                      <span className="ml-2 text-muted-foreground">{result.totalTensionLbs} lbs</span>
                    </dd>
                  </dl>
                ) : (
                  <p className="text-sm text-muted-foreground">Per queste corde non ci sono diametri e tensioni a catalogo.</p>
                )}
                {approximate && specs.length > 0 && (
                  <p className="rounded-md border border-brass bg-brass/15 p-3 text-sm">
                    Per questa tensione mancano dati specifici: i valori mostrati sono della tensione più vicina disponibile.
                  </p>
                )}
                {specs.length > 0 && (
                  <details className="text-sm">
                    <summary className="cursor-pointer py-2 font-bold text-primary">Tabella in mm, pollici, kg e lbs</summary>
                    <div className="overflow-x-auto">
                      <table className="mt-2 w-full min-w-[19rem] text-right">
                        <thead>
                          <tr className="border-b text-muted-foreground">
                            <th className="py-2 text-left">Corda</th>
                            <th>mm</th>
                            <th>pollici</th>
                            <th>kg</th>
                            <th>lbs</th>
                          </tr>
                        </thead>
                        <tbody>
                          {specs.map((s) => (
                            <tr key={s.stringNumber} className="border-b last:border-0">
                              <th className="py-2 text-left font-semibold">{s.note}</th>
                              <td>{s.gaugeMm.toFixed(2)}</td>
                              <td>{s.gaugeInch.toFixed(4)}</td>
                              <td>{s.tensionKg.toFixed(1)}</td>
                              <td>{s.tensionLbs.toFixed(1)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                )}
                <p className="text-sm text-muted-foreground">{result.explanation}</p>
                <p className="text-sm text-muted-foreground">Valori riferiti a diapason 650 mm, La 440 Hz.</p>

                <div className="flex flex-wrap gap-2">
                  <button onClick={save} className="btn-primary flex-1">
                    <Save className="h-4 w-4" /> Salva set
                  </button>
                  <button
                    onClick={async () => {
                      if (await copy(result.code, 'Codice copiato')) {
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }
                    }}
                    className="btn-line flex-1"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copia codice
                  </button>
                  <button
                    onClick={() => {
                      const url = `${window.location.href.split('#')[0]}${href('/componi', { m: brand.id, c: treble!.id, b: bass!.id, t: String(tensionIndex) })}`;
                      copy(url, 'Link copiato');
                    }}
                    className="btn-line"
                    aria-label="Copia il link a questo set"
                  >
                    <Link2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Su telefono il risultato resta sempre in vista. */}
      {result && !panelVisible && (
        <button
          onClick={() => panel?.scrollIntoView({ behavior: 'smooth' })}
          className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mt-6 flex w-full items-center justify-between gap-3 rounded-xl bg-field px-4 py-3 text-left text-white shadow-lg md:bottom-4 lg:hidden"
        >
          <span className="min-w-0 truncate font-bold text-brass">{result.code}</span>
          <span className="shrink-0 text-sm font-semibold">
            {specs.length > 0 && `${result.totalTensionKg} kg · `}Vedi il set
          </span>
        </button>
      )}
    </div>
  );
}
