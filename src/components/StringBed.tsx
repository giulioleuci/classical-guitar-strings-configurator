import type { StringPhysicalSpec } from '@/domain/types';

/** Le corde in scala: spessore proporzionale al diametro in mm. Sfondo scuro richiesto. */
export function StringBed({
  specs,
  trebleName,
  bassMaterial,
}: {
  specs: StringPhysicalSpec[];
  trebleName: string;
  bassMaterial: string;
}) {
  const winding = /gold|ottone|brass/i.test(bassMaterial) ? 'gstring-brass' : 'gstring-silver';

  return (
    <ul aria-label={`Corde del set, cantini ${trebleName}`} className="text-white">
      {specs.map((s) => (
        <li
          key={`${s.stringNumber}-${s.gaugeMm}-${s.tensionKg}`}
          className="string-row grid h-9 grid-cols-[3.5rem_1fr_6.5rem] items-center gap-3 text-xs sm:grid-cols-[5rem_1fr_8rem] sm:text-sm"
        >
          <span className="font-semibold">{s.note.replace(/\s*\(.*\)/, '')}</span>
          <span
            aria-hidden
            className={`gstring ${s.stringNumber <= 3 ? 'gstring-nylon' : winding}`}
            style={{ height: `${Math.round(s.gaugeMm * 7.5 * 10) / 10}px` }}
          />
          <span className="text-right text-white/80">
            {s.gaugeMm.toFixed(2)} mm <b className="text-white">{s.tensionKg.toFixed(1)} kg</b>
          </span>
        </li>
      ))}
    </ul>
  );
}
