import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { StringBed } from '@/components/StringBed';
import { BrandPicker } from '@/components/Picker';
import { href } from '@/lib/router';
import { defaultTensionIndex } from '@/lib/presets';

const MATERIALS = [
  ['Nylon', 'cantini', 'Il suono classico: caldo e morbido, con un attacco gentile.'],
  ['Carbonio', 'cantini', 'Fluorocarbonio, più denso: a parità di tensione il diametro è minore e il timbro più brillante.'],
  ['Titanio e nylon rettificato', 'cantini', 'Varianti del nylon, per chi cerca più definizione o una presa diversa sotto le dita.'],
  ['Argentati', 'bassi', 'Il rivestimento più diffuso: brillante da nuovo, si scurisce con l’uso.'],
  ['Levigati', 'bassi', 'Superficie spianata: meno rumore di scorrimento, utile in registrazione.'],
  ['Dorati (ottone)', 'bassi', 'Avvolgimento in ottone, di tono più caldo.'],
];

export function HomeView() {
  const lab = useStringLab();
  const [brandId, setBrandId] = useState('');
  const brands = lab.brands;
  const brand = brands.find((b) => b.id === brandId) ?? brands[0];

  const setOf = (b: typeof brand) => {
    const tension = b?.tensions[defaultTensionIndex(b)];
    if (!b?.trebles[0] || !b.basses[0] || !tension) return null;
    return { tension, ...lab.generateSetCode(b, b.trebles[0], b.basses[0], tension) };
  };
  const current = setOf(brand);
  const totals = brands.flatMap((b) => {
    const set = setOf(b);
    return set?.specs?.length === 6 ? [{ brand: b, set }] : [];
  });
  const max = Math.max(1, ...totals.map((t) => t.set.totalTensionKg ?? 0));

  return (
    <>
      <section className="bg-field text-white">
        <div className="wrap grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-2">
          <div>
            <h1 className="display text-[2.15rem] sm:text-5xl">Sei corde, scelte guardando i numeri.</h1>
            <p className="mt-5 max-w-xl text-base text-white/80 sm:text-lg">
              Componi il set per la tua chitarra classica e confronta diametri e tensioni prima di comprarlo.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={href('/componi')} className="btn bg-brass text-foreground hover:bg-white">
                Componi il tuo set <ArrowRight className="h-4 w-4" />
              </a>
              <a href={href('/guida')} className="btn border border-white/40 hover:bg-white/10">
                Parti dal suono
              </a>
            </div>
          </div>

          <div className="min-h-[24rem] rounded-xl border border-white/20 bg-white/5 p-4 sm:p-5">
            {brand && <BrandPicker brands={brands} value={brand.id} onChange={setBrandId} />}
            {brand && current?.specs && (
              <>
                <div className="mt-4">
                  <StringBed specs={current.specs} trebleName={brand.trebles[0].name} bassMaterial={brand.basses[0].material} />
                </div>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-white/20 pt-3">
                  <p className="max-w-[18rem] text-sm text-white/75">
                    {brand.trebles[0].name} e {brand.basses[0].name}, {current.tension.label}.
                  </p>
                  <a href={href('/componi', { m: brand.id })} className="btn bg-white text-field hover:bg-brass hover:text-foreground">
                    Modifica questo set
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="wrap py-14 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="page-title">Che suono cerchi?</h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              Scegli una descrizione: vedrai il set proposto per ciascuna marca.
            </p>
          </div>
          <ul className="border-t">
            {lab.decisionMatrix.map((rule) => (
              <li key={rule.id} className="border-b">
                <a href={href('/guida', { r: rule.id })} className="group flex items-center justify-between gap-4 py-4 text-lg font-semibold hover:text-primary">
                  {rule.toneGoal}
                  <ArrowRight className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y bg-card py-14 sm:py-20">
        <div className="wrap">
          <h2 className="page-title max-w-2xl">Cosa cambia tra un materiale e l’altro</h2>
          <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {(['cantini', 'bassi'] as const).map((kind) => (
              <div key={kind}>
                <h3 className="text-xl font-extrabold text-primary">
                  {kind === 'cantini' ? 'Cantini: 1ª, 2ª, 3ª' : 'Bassi: 4ª, 5ª, 6ª'}
                </h3>
                <dl className="mt-4 space-y-5">
                  {MATERIALS.filter((m) => m[1] === kind).map(([name, , text]) => (
                    <div key={name}>
                      <dt className="font-bold">{name}</dt>
                      <dd className="mt-1 max-w-prose text-muted-foreground">{text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {totals.length > 0 && (
        <section className="wrap py-14 sm:py-20">
          <h2 className="page-title max-w-2xl">Quanto tira un set completo</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Somma delle sei corde. Per ogni marca la prima combinazione a catalogo, in tensione media dove prevista.
          </p>
          <ul className="mt-8 space-y-4">
            {totals.map(({ brand: b, set }) => (
              <li key={b.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[14rem_1fr_5rem]">
                <a href={href('/componi', { m: b.id })} className="font-bold underline-offset-4 hover:underline">
                  {b.name}
                  <span className="block text-xs font-medium text-muted-foreground">
                    {b.trebles[0].name}, {b.basses[0].name}
                  </span>
                </a>
                <span className="order-3 col-span-2 h-3 rounded-full bg-muted sm:order-none sm:col-span-1">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${((set.totalTensionKg ?? 0) / max) * 100}%` }} />
                </span>
                <span className="text-right font-bold">{set.totalTensionKg} kg</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-field py-14 text-white sm:py-20">
        <div className="wrap flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div>
            <h2 className="page-title max-w-xl">In tasca anche senza rete</h2>
            <p className="mt-3 max-w-xl text-white/80">
              I set che salvi restano nel tuo browser. Puoi esportarli, aggiungere marche e correggere i dati quando vuoi.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={href('/catalogo')} className="btn bg-white text-field hover:bg-brass hover:text-foreground">
              Sfoglia il catalogo
            </a>
            <a href={href('/dati')} className="btn border border-white/40 hover:bg-white/10">
              Gestisci i dati
            </a>
          </div>
        </div>
      </section>

      <footer className="wrap py-8 text-sm text-muted-foreground">
        StringLab è un progetto indipendente, non affiliato ai produttori citati. Diametri e tensioni sono indicativi:
        verificali sulla confezione.
      </footer>
    </>
  );
}
