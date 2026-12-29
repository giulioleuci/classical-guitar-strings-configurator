import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { href } from '@/lib/router';
import { presetFor } from '@/lib/presets';
import { Picker } from '@/components/Picker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function DecisionAdvisorView({ params }: { params: URLSearchParams }) {
  const lab = useStringLab();
  const [manual, setManual] = useState({ trebleMat: '', bassMat: '', tension: '' });
  const rule = lab.decisionMatrix.find((r) => r.id === params.get('r'));
  const wanted = rule ?? manual;
  const complete = Boolean(wanted.trebleMat && wanted.bassMat && wanted.tension);
  const match =
    rule ??
    lab.decisionMatrix.find(
      (r) => r.trebleMat === wanted.trebleMat && r.bassMat === wanted.bassMat && r.tension === wanted.tension
    );

  const asOptions = (values: string[] = []) => values.map((v) => ({ value: v, label: v }));

  const choose = (patch: Partial<typeof manual>) => {
    setManual({ trebleMat: wanted.trebleMat, bassMat: wanted.bassMat, tension: wanted.tension, ...patch });
    if (rule) window.location.replace(href('/guida'));
  };

  return (
    <div>
      <h1 className="page-title">Guida alla scelta</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">Parti da un suono, oppure indica materiali e tensione.</p>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <Tabs defaultValue="suono" className="flex flex-col">
          <TabsList className="tabs-list">
            <TabsTrigger value="suono" className="tab">Dal suono</TabsTrigger>
            <TabsTrigger value="materiali" className="tab">Dai materiali</TabsTrigger>
          </TabsList>
          <TabsContent value="suono" className="mt-4">
            <ul className="grid gap-2">
              {lab.decisionMatrix.map((r) => (
                <li key={r.id}>
                  <a
                    href={href('/guida', { r: r.id })}
                    aria-current={r.id === rule?.id ? 'true' : undefined}
                    className="choice h-full aria-[current]:border-primary aria-[current]:bg-primary aria-[current]:text-primary-foreground"
                  >
                    {r.toneGoal}
                  </a>
                </li>
              ))}
            </ul>
          </TabsContent>
          <TabsContent value="materiali" className="mt-4 grid gap-2">
            <Picker label="Cantini" value={wanted.trebleMat} options={asOptions(lab.macroMaterials?.trebles)} onChange={(v) => choose({ trebleMat: v })} />
            <Picker label="Bassi" value={wanted.bassMat} options={asOptions(lab.macroMaterials?.basses)} onChange={(v) => choose({ bassMat: v })} />
            <Picker label="Tensione" value={wanted.tension} options={asOptions(lab.standardTensions)} onChange={(v) => choose({ tension: v })} />
          </TabsContent>
        </Tabs>

        <section aria-live="polite" aria-label="Proposte per marca" className="rounded-xl border bg-card p-5 lg:sticky lg:top-20">
          {!complete ? (
            <p className="text-muted-foreground">Scegli un suono, o cantini, bassi e tensione: qui compaiono le proposte per marca.</p>
          ) : (
            <>
              <h2 className="text-xl font-extrabold">{match?.toneGoal ?? 'La tua combinazione'}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {wanted.trebleMat}, {wanted.bassMat}, {wanted.tension}
              </p>
              {!match && (
                <p className="mt-3 text-sm">Non c’è un abbinamento già pronto. Puoi comporlo per le marche che hanno questi materiali.</p>
              )}
              <ul className="mt-4 divide-y border-t">
                {lab.brands.map((b) => {
                  const preset = presetFor(b, wanted);
                  return (
                    <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="font-bold">{b.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {match?.recommendations[b.id] ?? (preset ? 'Componibile' : 'Materiali non a catalogo')}
                        </p>
                      </div>
                      {preset && (
                        <a href={href('/componi', preset)} className="btn-line shrink-0 !px-3" aria-label={`Componi il set ${b.name}`}>
                          Componi <ArrowRight className="h-4 w-4" />
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
