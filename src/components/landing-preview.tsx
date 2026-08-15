import { ArrowUpRight, MapPin, UsersRound } from "lucide-react";

const avatars = ["MC", "AM", "RF", "JL"];

export function LandingPreview() {
  return (
    <div aria-label="Prévia da próxima corrida no CorreHub" className="relative mx-auto w-full max-w-[470px] animate-enter [animation-delay:140ms]">
      <div className="absolute -inset-8 -z-10 rounded-full bg-primary/15 blur-3xl" />
      <section className="surface-card overflow-hidden p-2 shadow-[0_28px_80px_rgb(0_0_0_/_0.46)]">
        <div className="relative overflow-hidden rounded-[1rem] border border-white/8 bg-[linear-gradient(140deg,#172947_0%,#0e131c_46%,#111216_100%)] p-6 sm:p-7">
          <div className="absolute -right-20 -top-24 size-64 rounded-full bg-primary/25 blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.16em] text-primary">
              <span>Sua próxima corrida</span>
              <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-[10px]">Hoje</span>
            </div>
            <h2 className="mt-7 font-display text-3xl font-semibold tracking-[-0.055em] text-white">Corre São Lourenço</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">19:00 · Praça da Matriz</p>
            <div className="mt-7 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-4">
              <Metric label="Distância" value="5 KM" />
              <Metric label="Pace" value="Livre" />
              <Metric label="Confirmados" value="37" />
            </div>
            <div className="mt-5 flex items-center justify-between">
              <div className="flex -space-x-2" aria-label="Quatro corredores confirmados">
                {avatars.map((avatar) => <span className="grid size-8 place-items-center rounded-full border-2 border-[#11151b] bg-slate-700 text-[9px] font-bold text-white" key={avatar}>{avatar}</span>)}
              </div>
              <a className="inline-flex items-center gap-1 text-sm font-medium text-white transition-colors hover:text-primary" href="/register">Ver corrida <ArrowUpRight aria-hidden="true" className="size-4" /></a>
            </div>
          </div>
        </div>
      </section>
      <div className="surface-card absolute -bottom-7 -left-5 hidden w-48 p-3.5 sm:block">
        <div className="flex items-center gap-2 text-xs text-muted-foreground"><MapPin className="size-3.5 text-primary" /> A 1,4 km de você</div>
        <p className="mt-2 text-sm font-semibold">Pace Livre</p>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><UsersRound className="size-3.5" /> 84 membros</div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="px-3 first:pl-0 last:pr-0"><p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">{label}</p><p className="mt-1 font-mono text-sm font-semibold tabular-nums text-white">{value}</p></div>;
}
