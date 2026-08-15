import { ArrowRight, Compass, CalendarDays, UsersRound } from "lucide-react";

import { Brand } from "@/components/brand";
import { LandingPreview } from "@/components/landing-preview";

const pillars = [
  [Compass, "Perto de você", "Descubra grupos pela cidade e pelo seu ritmo."],
  [CalendarDays, "Corridas que acontecem", "Confirme presença e escolha sua distância."],
  [UsersRound, "Uma comunidade em movimento", "Registre o treino e compartilhe cada quilômetro."],
] as const;

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="container-shell flex h-20 items-center justify-between">
        <Brand />
        <nav aria-label="Acesso" className="flex items-center gap-2">
          <a className="button button-ghost hidden sm:inline-flex" href="/login">Entrar</a>
          <a className="button button-primary" href="/register">Criar minha conta <ArrowRight aria-hidden="true" className="size-4" /></a>
        </nav>
      </header>
      <section className="container-shell grid items-center gap-14 pb-20 pt-14 lg:grid-cols-[1fr_0.88fr] lg:gap-20 lg:pb-32 lg:pt-24">
        <div className="max-w-2xl animate-enter">
          <p className="eyebrow">A comunidade começa na rua</p>
          <h1 className="mt-6 font-display text-5xl font-semibold leading-[0.94] tracking-[-0.07em] text-white sm:text-6xl lg:text-7xl">Corra junto.<br /><span className="text-primary">Vá mais longe.</span></h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">Sua próxima corrida pode estar a poucos quilômetros de você. Encontre grupos, participe de eventos e compartilhe o que move você.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a className="button button-primary h-12 px-5" href="/register">Encontrar grupos <ArrowRight aria-hidden="true" className="size-4" /></a>
            <a className="button button-secondary h-12 px-5" href="/register">Criar minha conta</a>
          </div>
        </div>
        <LandingPreview />
      </section>
      <section className="container-shell border-t border-border py-12 lg:py-16">
        <div className="grid gap-8 md:grid-cols-3 md:gap-0">
          {pillars.map(([Icon, title, description], index) => <article className="relative md:px-8 md:first:pl-0 md:not-last:border-r md:not-last:border-border" key={title}><span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary"><Icon aria-hidden="true" className="size-5" /></span><h2 className="mt-5 font-display text-lg font-semibold tracking-[-0.03em] text-white">{title}</h2><p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">{description}</p>{index === 0 ? null : null}</article>)}
        </div>
      </section>
    </main>
  );
}
