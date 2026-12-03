import { OCCASIONS, SEASONS, TIMES, type Perfume } from "../../data";
import { cn } from "../../utils/cn";
import { OccasionIcon, SeasonIcon, TimeIcon } from "../art/Icons";

/** Momento y clima ideal en iconografía lineal. */
export function MomentStrip({ perfume, size = 20, light = false }: { perfume: Perfume; size?: number; light?: boolean }) {
  const occ = OCCASIONS[perfume.occasion];
  const on = light ? "text-goldline" : "text-gilt";
  const off = light ? "text-goldline/25" : "text-oldgold/30";
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2", on)}>
      <span title={TIMES[perfume.time]} className="flex items-center">
        <TimeIcon id={perfume.time} size={size + 4} />
      </span>
      <span className="flex items-center gap-1.5">
        {SEASONS.map((s) => (
          <span key={s.id} title={s.label} className={perfume.seasons.includes(s.id) ? on : off}>
            <SeasonIcon id={s.id} size={size} />
          </span>
        ))}
      </span>
      <span className="flex items-center gap-2" title={occ.hint}>
        <OccasionIcon id={perfume.occasion} size={size} />
        <span className={cn("eyebrow text-[0.56rem]", light ? "text-oldgold" : "text-bronze")}>{occ.label}</span>
      </span>
    </div>
  );
}
