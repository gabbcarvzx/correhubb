import { Brand } from "@/components/brand";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  return <main className="auth-page"><div className="auth-card"><Brand /><div><p className="eyebrow">Seu ritmo, sua comunidade</p><h1>Que bom ver você.</h1><p>Entre para encontrar sua próxima corrida.</p></div><AuthForm mode="login" /></div></main>;
}
