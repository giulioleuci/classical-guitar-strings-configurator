import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { href } from '@/lib/router';
import { presetFor } from '@/lib/presets';

function Question({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-extrabold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o} className="choice">
            <input type="radio" name={name} checked={o === value} onChange={() => onChange(o)} />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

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

  const choose = (patch: Partial<typeof manual>) => {
    setManual({ trebleMat: wanted.trebleMat, bassMat: wanted.bassMat, tension: wanted.tension, ...patch });
    if (rule) window.location.replace(href('/guida'));
  };

  return (
    <div>
      <h1 className="page-title">Guida alla scelta</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Parti da un suono, oppure indica materiali e tensione.
      </p>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <div className="space-y-9">
          <ul className="grid gap-2 sm:grid-cols-2">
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
          <div className="space-y-6 border-t pt-8">
            <h2 className="text-xl font-extrabold">Oppure a mano</h2>
            <Question legend="Cantini" name="tm" options={lab.macroMaterials?.trebles ?? []} value={wanted.trebleMat} onChange={(v) => choose({ trebleMat: v })} />
            <Question legend="Bassi" name="bm" options={lab.macroMaterials?.basses ?? []} value={wanted.bassMat} onChange={(v) => choose({ bassMat: v })} />
            <Question legend="Tensione" name="tn" options={lab.standardTensions} value={wanted.tension} onChange={(v) => choose({ tension: v })} />
          </div>
        </div>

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
