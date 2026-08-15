"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { sendPasswordReset, type AuthActionResult } from "./actions";

const emailSchema = z.object({ email: z.email("Informe um e-mail válido.").trim().toLowerCase() });
type EmailInput = z.infer<typeof emailSchema>;

export function ForgotPasswordForm() {
  const [result, setResult] = useState<AuthActionResult>({});
  const [isPending, startTransition] = useTransition();
  const form = useForm<EmailInput>({ resolver: zodResolver(emailSchema), defaultValues: { email: "" } });

  function onSubmit({ email }: EmailInput) {
    setResult({});
    startTransition(async () => setResult(await sendPasswordReset(email)));
  }

  return <form className="auth-form" noValidate onSubmit={form.handleSubmit(onSubmit)}><label htmlFor="email">E-mail</label><input autoComplete="email" id="email" inputMode="email" placeholder="voce@exemplo.com" type="email" {...form.register("email")} />{form.formState.errors.email && <p className="field-error" role="alert">{form.formState.errors.email.message}</p>}{result.error && <p className="form-message form-error" role="alert">{result.error}</p>}{result.success && <p className="form-message form-success" role="status">{result.success}</p>}<button className="button button-primary h-12 w-full" disabled={isPending} type="submit">{isPending ? "Aguarde..." : "Enviar instruções"}</button></form>;
}
