import { Brand } from "@/components/brand";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";

export const metadata = { title: "Recuperar senha" };

export default function ForgotPasswordPage() {
  return <main className="auth-page"><div className="auth-card"><Brand /><div><p className="eyebrow">Acontece</p><h1>Vamos recuperar seu acesso.</h1><p>Use o e-mail da sua conta. Por segurança, não confirmaremos se ele existe.</p></div><ForgotPasswordForm /></div></main>;
}
