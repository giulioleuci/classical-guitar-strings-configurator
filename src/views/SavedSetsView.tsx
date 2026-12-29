import { useState } from 'react';
import { Copy, MoreHorizontal, Trash2 } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { useToast } from '@/hooks/use-toast';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { href } from '@/lib/router';
import type { CustomSet } from '@/domain/types';

export function SavedSetsView() {
  const lab = useStringLab();
  const { toast } = useToast();
  const [doomed, setDoomed] = useState<CustomSet | null>(null);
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
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {sets.map((s) => {
            const tensions = lab.brands.find((b) => b.id === s.brandId)?.tensions ?? [];
            const t = String(tensions.findIndex((x) => x.label === s.tensionLabel));
            return (
              <li key={s.id} className="flex flex-col rounded-xl border bg-card p-5">
                <p className="display break-words text-2xl text-primary">{s.generatedCode}</p>
                <p className="mt-2 font-semibold">
                  {s.brandName}: {s.trebleName} e {s.bassName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {s.tensionLabel}
                  {!!s.totalTensionKg && `, ${s.totalTensionKg} kg (${s.totalTensionLbs} lbs)`}
                </p>
                <p className="mb-4 text-sm text-muted-foreground">
                  Salvato il {new Date(s.createdAt).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
                <div className="mt-auto flex gap-2">
                  <a href={href('/componi', { m: s.brandId, c: s.trebleId, b: s.bassId, t })} className="btn-primary flex-1">
                    Riapri
                  </a>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="btn-line !px-3" aria-label={`Azioni per ${s.generatedCode}`}>
                      <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="min-h-11 gap-2"
                        onSelect={() =>
                          navigator.clipboard.writeText(s.generatedCode).then(
                            () => toast({ title: 'Codice copiato', description: s.generatedCode }),
                            () => toast({ title: 'Copia non riuscita', variant: 'destructive' })
                          )
                        }
                      >
                        <Copy className="h-4 w-4" /> Copia codice
                      </DropdownMenuItem>
                      <DropdownMenuItem className="min-h-11 gap-2 text-destructive" onSelect={() => setDoomed(s)}>
                        <Trash2 className="h-4 w-4" /> Elimina
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDelete
        open={doomed !== null}
        onOpenChange={(open) => !open && setDoomed(null)}
        title="Eliminare il set?"
        description={`«${doomed?.generatedCode}» (${doomed?.brandName}) verrà rimosso da questo dispositivo.`}
        onConfirm={() => {
          lab.deleteSet(doomed!.id!);
          toast({ title: 'Set eliminato' });
        }}
      />
    </div>
  );
}
