"use server";

import { headers } from "next/headers";

import { getSiteUrl } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import { credentialsSchema, type CredentialsInput } from "./validation";

export type AuthActionResult = { error?: string; success?: string; next?: string };

const authError = "Não foi possível concluir. Confira seus dados e tente novamente.";

type ValidationResult = { valid: true; data: CredentialsInput } | { valid: false; error: string };

function validate(input: CredentialsInput): ValidationResult {
  const result = credentialsSchema.safeParse(input);
  return result.success ? { valid: true, data: result.data } : { valid: false, error: result.error.issues[0]?.message ?? authError };
}

export async function signIn(input: CredentialsInput): Promise<AuthActionResult> {
  const data = validate(input);
  if (!data.valid) return { error: data.error };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(data.data);
  return error ? { error: authError } : { next: "/" };
}

export async function signUp(input: CredentialsInput): Promise<AuthActionResult> {
  const data = validate(input);
  if (!data.valid) return { error: data.error };
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    ...data.data,
    options: { emailRedirectTo: `${getSiteUrl()}/auth/confirm` },
  });
  return error ? { error: authError } : { success: "Confira seu e-mail para confirmar sua conta." };
}

export async function sendPasswordReset(email: string): Promise<AuthActionResult> {
  const parsed = credentialsSchema.pick({ email: true }).safeParse({ email });
  if (!parsed.success) return { error: "Informe um e-mail válido." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getSiteUrl()}/auth/confirm`,
  });
  return error ? { error: authError } : { success: "Se houver uma conta com este e-mail, você receberá as instruções." };
}

export async function getRequestOrigin(): Promise<string> {
  const headerList = await headers();
  return headerList.get("origin") ?? getSiteUrl();
}
