import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Save } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { useToast } from '@/hooks/use-toast';
import { StringBed } from '@/components/StringBed';
import { BrandPicker, Picker } from '@/components/Picker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { href } from '@/lib/router';
import { defaultTensionIndex } from '@/lib/presets';

// L'ultima scelta sopravvive al passaggio tra le pagine.
let lastQuery = '';

export function SetBuilderView({ params }: { params: URLSearchParams }) {
  const lab = useStringLab();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const query = params.toString() || lastQuery;
  const q = new URLSearchParams(query);

  useEffect(() => {
    lastQuery = query;
  }, [query]);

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

  const toOption = (x: { id: string; name: string; material: string }) => ({ value: x.id, label: x.name, sub: x.material });

  const share = () => {
    const url = `${window.location.href.split('#')[0]}${href('/componi', { m: brand.id, c: treble!.id, b: bass!.id, t: String(tensionIndex) })}`;
    copy(url, 'Link copiato');
  };

  const copyCode = async () => {
    if (result && (await copy(result.code, 'Codice copiato'))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div>
      <h1 className="page-title">Componi il set</h1>

      <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <BrandPicker brands={lab.brands} value={brand.id} onChange={(m) => window.location.replace(href('/componi', { m }))} />
        <Picker label="Cantini" value={treble?.id ?? ''} options={brand.trebles.map(toOption)} onChange={(c) => select({ c })} />
        <Picker label="Bassi" value={bass?.id ?? ''} options={brand.basses.map(toOption)} onChange={(b) => select({ b })} />
        <Picker
          label="Tensione"
          value={String(tensionIndex)}
          options={brand.tensions.map((t, i) => ({ value: String(i), label: t.label }))}
          onChange={(t) => select({ t })}
        />
      </div>

      {!result ? (
        <p className="mt-6 text-muted-foreground">
          A questa marca mancano cantini, bassi o tensioni. Aggiungili in <a className="underline" href={href('/dati')}>Dati</a>.
        </p>
      ) : (
        <>
          <div className="mt-4 grid overflow-hidden rounded-xl border bg-card lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="flex flex-col justify-center bg-field p-4 text-white sm:p-6">
              {specs.length > 0 && treble && bass ? (
                <StringBed specs={specs} trebleName={treble.name} bassMaterial={bass.material} />
              ) : (
                <p className="text-white/80">Per queste corde non ci sono diametri e tensioni a catalogo.</p>
              )}
            </div>

            <div className="flex flex-col gap-4 p-5">
              <div>
                <p className="text-sm font-semibold text-muted-foreground">Codice {brand.name}</p>
                <p className="display break-words text-3xl text-primary">{result.code}</p>
              </div>
              {specs.length > 0 && (
                <dl className="border-t pt-4">
                  <dt className="text-sm font-semibold text-muted-foreground">Tensione totale</dt>
                  <dd>
                    <span className="display text-4xl">{result.totalTensionKg}</span> kg
                    <span className="ml-2 text-muted-foreground">{result.totalTensionLbs} lbs</span>
                  </dd>
                </dl>
              )}
              {approximate && specs.length > 0 && (
                <p className="rounded-md border border-brass bg-brass/15 p-3 text-sm">
                  Per questa tensione mancano dati specifici: i valori mostrati sono della tensione più vicina disponibile.
                </p>
              )}
              <div className="mt-auto flex flex-wrap gap-2">
                <button onClick={save} className="btn-primary w-full">
                  <Save className="h-4 w-4" /> Salva set
                </button>
                <button onClick={copyCode} className="btn-line flex-1">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copia codice
                </button>
                <button onClick={share} className="btn-line" aria-label="Copia il link a questo set">
                  <Link2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <Tabs defaultValue="corde" className="mt-8 flex flex-col">
            <TabsList className="tabs-list">
              <TabsTrigger value="corde" className="tab">Le corde scelte</TabsTrigger>
              <TabsTrigger value="tabella" className="tab">Tabella</TabsTrigger>
              <TabsTrigger value="codice" className="tab">Il codice</TabsTrigger>
            </TabsList>

            <TabsContent value="corde" className="mt-5 grid gap-6 md:grid-cols-2">
              {[treble, bass].map(
                (x, i) =>
                  x && (
                    <div key={x.id}>
                      <h2 className="text-lg font-extrabold">{x.name}</h2>
                      <p className="text-sm font-semibold text-primary">{i === 0 ? 'Cantini' : 'Bassi'}, {x.material}</p>
                      <p className="mt-2 max-w-prose text-muted-foreground">{x.tone}</p>
                    </div>
                  )
              )}
            </TabsContent>

            <TabsContent value="tabella" className="mt-5">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[19rem] max-w-2xl text-right text-sm">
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
              <p className="mt-3 text-sm text-muted-foreground">Valori riferiti a diapason 650 mm, La 440 Hz.</p>
            </TabsContent>

            <TabsContent value="codice" className="mt-5">
              <p className="max-w-prose text-muted-foreground">{result.explanation}</p>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
