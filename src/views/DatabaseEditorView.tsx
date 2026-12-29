import { useRef, useState } from 'react';
import { BrandPicker } from '@/components/Picker';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, Trash2, Pencil, Download, Upload, ChevronDown } from 'lucide-react';
import { useStringLab } from '@/hooks/use-string-lab';
import { useToast } from '@/hooks/use-toast';
import { ConfirmDelete } from '@/components/ConfirmDelete';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import type { Brand, TensionOption } from '@/domain/types';

function genId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function StringEditDialog({
  title,
  initial,
  materials,
  onSave,
  trigger,
}: {
  title: string;
  initial: { name: string; code: string; material: string; tone: string };
  materials: string[];
  onSave: (data: { name: string; code: string; material: string; tone: string }) => void;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(initial.name);
  const [code, setCode] = useState(initial.code);
  const [material, setMaterial] = useState(initial.material || materials[0] || '');
  const [tone, setTone] = useState(initial.tone);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), code: code.trim(), material, tone: tone.trim() });
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            Inserisci o modifica i dettagli del modello di corda.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="mb-1 block text-xs font-semibold">Nome modello</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="es. Alliance / Cantiga" />
          </div>
          <div>
            <Label className="mb-1 block text-xs font-semibold">Codice identificativo</Label>
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="es. A / 510" />
          </div>
          <div>
            <Label className="mb-1 block text-xs font-semibold">Materiale standardizzato</Label>
            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-2xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {materials.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <Label className="mb-1 block text-xs font-semibold">Descrizione timbrica</Label>
            <Input value={tone} onChange={(e) => setTone(e.target.value)} placeholder="es. Brillante, grande sustain" />
          </div>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Annulla</AlertDialogCancel>
          <AlertDialogAction onClick={handleSave}>Salva</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function TensionEditDialog({
  onSave,
  trigger,
}: {
  onSave: (data: TensionOption) => void;
  trigger: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [code, setCode] = useState('');

  const handleSave = () => {
    if (!label.trim()) return;
    onSave({ label: label.trim(), code: code.trim(), standardLevel: 'Normal' });
    setLabel('');
    setCode('');
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Nuova Tensione</AlertDialogTitle>
          <AlertDialogDescription>
            Aggiungi un'opzione di tensione per questa marca.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="mb-1 block text-xs font-semibold">Etichetta</Label>
            <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="es. Alta (High Tension - 46)" />
          </div>
          <div>
            <Label className="mb-1 block text-xs font-semibold">Codice</Label>
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="es. 46 / J / High" />
          </div>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Annulla</AlertDialogCancel>
          <AlertDialogAction onClick={handleSave}>Salva</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function StringList({
  brand,
  kind,
  materials,
}: {
  brand: Brand;
  kind: 'treble' | 'bass';
  materials: string[];
}) {
  const lab = useStringLab();
  const { toast } = useToast();
  const treble = kind === 'treble';
  const noun = treble ? 'cantino' : 'basso';
  const strings = treble ? brand.trebles : brand.basses;
  const add = treble ? lab.addTrebleString : lab.addBassString;
  const update = treble ? lab.updateTrebleString : lab.updateBassString;
  const remove = treble ? lab.deleteTrebleString : lab.deleteBassString;

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-xl font-extrabold">{treble ? 'Cantini' : 'Bassi'}</h3>
        <StringEditDialog
          title={`Nuovo ${noun}`}
          initial={{ name: '', code: '', material: materials[0] || '', tone: '' }}
          materials={materials}
          onSave={(data) => {
            add(brand.id, { id: genId(kind[0]), ...data });
            toast({ title: `Aggiunto: ${data.name}` });
          }}
          trigger={<button className="btn-line"><Plus className="h-4 w-4" />Aggiungi {noun}</button>}
        />
      </div>
      <ul className="border-t">
        {strings.map((s) => (
          <li key={s.id} className="flex items-center gap-2 border-b py-3">
            <div className="min-w-0 flex-1">
              <p className="font-bold">{s.name} {s.code && <span className="font-medium text-muted-foreground">({s.code})</span>}</p>
              <p className="text-sm text-muted-foreground">{s.material}</p>
            </div>
            <StringEditDialog
              title={`Modifica ${noun}`}
              initial={s}
              materials={materials}
              onSave={(data) => {
                update(brand.id, { id: s.id, ...data, specs: s.specs });
                toast({ title: `Aggiornato: ${data.name}` });
              }}
              trigger={<button className="btn-line !px-3" aria-label={`Modifica ${s.name}`}><Pencil className="h-4 w-4" /></button>}
            />
            <ConfirmDelete
              title={`Eliminare ${s.name}?`}
              description="La corda e i suoi dati tecnici verranno rimossi."
              onConfirm={() => {
                remove(brand.id, s.id);
                toast({ title: `Eliminato: ${s.name}` });
              }}
            >
              <button className="btn-line !px-3 text-destructive" aria-label={`Elimina ${s.name}`}><Trash2 className="h-4 w-4" /></button>
            </ConfirmDelete>
          </li>
        ))}
      </ul>
    </section>
  );
}

function BrandEditor({ brand }: { brand: Brand }) {
  const lab = useStringLab();
  const { toast } = useToast();
  const materials = lab.macroMaterials || { basses: [], trebles: [] };

  return (
    <Tabs defaultValue="treble" className="flex flex-col">
      <TabsList className="tabs-list">
        <TabsTrigger value="treble" className="tab">Cantini ({brand.trebles.length})</TabsTrigger>
        <TabsTrigger value="bass" className="tab">Bassi ({brand.basses.length})</TabsTrigger>
        <TabsTrigger value="tension" className="tab">Tensioni ({brand.tensions.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="treble" className="mt-5">
        <StringList brand={brand} kind="treble" materials={materials.trebles} />
      </TabsContent>
      <TabsContent value="bass" className="mt-5">
        <StringList brand={brand} kind="bass" materials={materials.basses} />
      </TabsContent>

      <TabsContent value="tension" className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3 className="text-xl font-extrabold">Tensioni</h3>
          <TensionEditDialog
            onSave={(data) => {
              lab.addTension(brand.id, data);
              toast({ title: 'Tensione aggiunta' });
            }}
            trigger={<button className="btn-line"><Plus className="h-4 w-4" />Aggiungi tensione</button>}
          />
        </div>
        <ul className="border-t">
          {brand.tensions.map((t, i) => (
            <li key={`${t.label}-${i}`} className="flex items-center justify-between gap-2 border-b py-3">
              <p className="font-bold">{t.label} <span className="font-medium text-muted-foreground">({t.code})</span></p>
              <ConfirmDelete
                title={`Eliminare la tensione ${t.label}?`}
                description="Non sarà più selezionabile per questa marca."
                onConfirm={() => {
                  lab.deleteTension(brand.id, i);
                  toast({ title: 'Tensione eliminata' });
                }}
              >
                <button className="btn-line !px-3 text-destructive" aria-label={`Elimina tensione ${t.label}`}><Trash2 className="h-4 w-4" /></button>
              </ConfirmDelete>
            </li>
          ))}
        </ul>
      </TabsContent>

      <ConfirmDelete
        title={`Eliminare ${brand.name}?`}
        description="Cantini, bassi e tensioni di questa marca verranno cancellati da questo dispositivo."
        onConfirm={() => {
          lab.deleteBrand(brand.id);
          toast({ title: 'Marca eliminata' });
        }}
      >
        <button className="btn-line mt-10 self-start text-destructive"><Trash2 className="h-4 w-4" />Elimina la marca {brand.name}</button>
      </ConfirmDelete>
    </Tabs>
  );
}

function NewBrandDialog({ onCreated }: { onCreated: (id: string) => void }) {
  const lab = useStringLab();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (!name.trim()) return;
    const id = genId('brand');
    lab.addBrand({
      id,
      name: name.trim(),
      strategyKey: 'GENERIC',
      basses: [],
      trebles: [],
      tensions: [],
    });
    toast({ title: 'Marca creata', description: name.trim() });
    setName('');
    setOpen(false);
    onCreated(id);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <button className="btn-line"><Plus className="h-4 w-4" />Nuova marca</button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Nuovo Produttore</AlertDialogTitle>
          <AlertDialogDescription>
            Aggiungi una nuova marca di corde al catalogo personale.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="py-2">
          <Label className="mb-1 block text-xs font-semibold">Nome del produttore</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="es. Hannabach / Knobloch / Aquila" />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Annulla</AlertDialogCancel>
          <AlertDialogAction onClick={handleCreate}>Crea</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DatabaseEditorView() {
  const lab = useStringLab();
  const { toast } = useToast();
  const brands = lab.brands || [];
  const [brandId, setBrandId] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const brand = brands.find((b) => b.id === brandId) ?? brands[0];

  const handleExport = async () => {
    const json = await lab.exportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stringlab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Backup JSON esportato con successo' });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (!window.confirm('Importando il backup sostituisci marche e set salvati su questo dispositivo. Continuare?')) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const json = ev.target?.result as string;
        await lab.importJSON(json);
        toast({ title: 'Dati ripristinati correttamente' });
      } catch {
        toast({ title: 'Importazione non riuscita', description: 'Il file non è un backup di StringLab. I tuoi dati non sono cambiati.', variant: 'destructive' });
      }
    };
    reader.readAsText(file);
  };

  const handleExportCSV = () => {
    const sets = lab.savedSets || [];
    if (!sets.length) {
      toast({ title: 'Nessun set salvato', description: 'Salva almeno un set prima di esportare in CSV.' });
      return;
    }
    const csv = lab.exportCSV(sets);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stringlab-sets-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'CSV esportato con successo' });
  };

  return (
    <div>
      <h1 className="page-title">I tuoi dati</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Tutto resta in questo browser. Esporta un backup prima di modificare o cambiare dispositivo.
      </p>

      <input ref={fileInput} type="file" accept="application/json" onChange={handleImport} className="hidden" />
      <div className="mt-6 flex max-w-3xl flex-wrap items-stretch gap-2">
        {brand && <BrandPicker brands={brands} value={brand.id} onChange={setBrandId} className="w-full sm:w-72" />}
        <NewBrandDialog onCreated={setBrandId} />
        <DropdownMenu>
          <DropdownMenuTrigger className="btn-primary sm:ml-auto">
            Backup <ChevronDown className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem className="min-h-11 gap-2" onSelect={handleExport}>
              <Download className="h-4 w-4" /> Esporta tutto (JSON)
            </DropdownMenuItem>
            <DropdownMenuItem className="min-h-11 gap-2" onSelect={() => fileInput.current?.click()}>
              <Upload className="h-4 w-4" /> Importa un backup
            </DropdownMenuItem>
            <DropdownMenuItem className="min-h-11 gap-2" onSelect={handleExportCSV}>
              <Download className="h-4 w-4" /> Set salvati in CSV
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-8 max-w-3xl">{brand && <BrandEditor key={brand.id} brand={brand} />}</div>
    </div>
  );
}
