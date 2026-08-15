"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { signIn, signUp, type AuthActionResult } from "./actions";
import { credentialsSchema, type CredentialsInput } from "./validation";

type AuthMode = "login" | "register";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [result, setResult] = useState<AuthActionResult>({});
  const [isPending, startTransition] = useTransition();
  const form = useForm<CredentialsInput>({ resolver: zodResolver(credentialsSchema), defaultValues: { email: "", password: "" } });
  const isLogin = mode === "login";

  function onSubmit(values: CredentialsInput) {
    setResult({});
    startTransition(async () => {
      const actionResult = await (isLogin ? signIn(values) : signUp(values));
      setResult(actionResult);
      if (actionResult.next) router.push(actionResult.next);
    });
  }

  return <form className="auth-form" noValidate onSubmit={form.handleSubmit(onSubmit)}>
    <label htmlFor="email">E-mail</label>
    <input autoComplete="email" id="email" inputMode="email" placeholder="voce@exemplo.com" type="email" {...form.register("email")} />
    {form.formState.errors.email && <p className="field-error" role="alert">{form.formState.errors.email.message}</p>}
    <label htmlFor="password">Senha</label>
    <input autoComplete={isLogin ? "current-password" : "new-password"} id="password" placeholder="Mínimo de 8 caracteres" type="password" {...form.register("password")} />
    {form.formState.errors.password && <p className="field-error" role="alert">{form.formState.errors.password.message}</p>}
    {result.error && <p className="form-message form-error" role="alert">{result.error}</p>}
    {result.success && <p className="form-message form-success" role="status">{result.success}</p>}
    <button className="button button-primary mt-2 h-12 w-full" disabled={isPending} type="submit">{isPending ? "Aguarde..." : isLogin ? "Entrar no CorreHub" : "Criar minha conta"}</button>
    <p className="text-center text-sm text-muted-foreground">{isLogin ? <>Ainda não corre com a gente? <Link href="/register">Criar conta</Link></> : <>Já tem uma conta? <Link href="/login">Entrar</Link></>}</p>
    {isLogin && <Link className="text-center text-sm text-primary" href="/forgot-password">Esqueci minha senha</Link>}
  </form>;
}
