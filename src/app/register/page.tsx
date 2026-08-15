import { Brand } from "@/components/brand";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata = { title: "Criar conta" };

export default function RegisterPage() {
  return <main className="auth-page"><div className="auth-card"><Brand /><div><p className="eyebrow">Comece por aqui</p><h1>Corra com a sua gente.</h1><p>Crie sua conta e descubra quem corre perto de você.</p></div><AuthForm mode="register" /></div></main>;
}
