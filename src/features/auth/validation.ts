import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.email("Informe um e-mail válido.").trim().toLowerCase(),
  password: z.string().min(8, "Use pelo menos 8 caracteres.").max(72, "Use no máximo 72 caracteres."),
});

export type CredentialsInput = z.infer<typeof credentialsSchema>;
