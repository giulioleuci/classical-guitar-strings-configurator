import { Trash2 } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { useToast } from '@/hooks/use-toast';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import { href } from '@/lib/router';

export function SavedSetsView() {
  const lab = useStringLab();
  const { toast } = useToast();
  const sets = lab.savedSets;

  return (
    <div>
      <h1 className="page-title">Set salvati</h1>

      {!sets.length ? (
        <div className="mt-8 border-t pt-8">
          <p className="max-w-md text-muted-foreground">Non hai ancora salvato set. Componine uno e premi «Salva set».</p>
          <a href={href('/componi')} className="btn-primary mt-4">
            Componi un set
          </a>
        </div>
      ) : (
        <ul className="mt-8 border-t">
          {sets.map((s) => {
            const tensions = lab.brands.find((b) => b.id === s.brandId)?.tensions ?? [];
            const t = String(tensions.findIndex((x) => x.label === s.tensionLabel));
            return (
              <li key={s.id} className="flex items-start justify-between gap-4 border-b py-5">
                <div className="min-w-0">
                  <p className="display break-words text-xl text-primary">{s.generatedCode}</p>
                  <p className="mt-1 font-semibold">
                    {s.brandName}: {s.trebleName} e {s.bassName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {s.tensionLabel}
                    {!!s.totalTensionKg && `, ${s.totalTensionKg} kg (${s.totalTensionLbs} lbs)`}
                    {`. Salvato il ${new Date(s.createdAt).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' })}`}
                  </p>
                  <a
                    href={href('/componi', { m: s.brandId, c: s.trebleId, b: s.bassId, t })}
                    className="inline-block py-2 text-sm font-bold text-primary underline-offset-4 hover:underline"
                  >
                    Riapri
                  </a>
                </div>
                <ConfirmDelete
                  title="Eliminare il set?"
                  description={`«${s.generatedCode}» (${s.brandName}) verrà rimosso da questo dispositivo.`}
                  onConfirm={() => {
                    lab.deleteSet(s.id!);
                    toast({ title: 'Set eliminato' });
                  }}
                >
                  <button className="btn-line !px-3 text-destructive" aria-label={`Elimina il set ${s.generatedCode}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </ConfirmDelete>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
