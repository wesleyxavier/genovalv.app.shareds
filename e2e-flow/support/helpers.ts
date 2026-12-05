import { randomUUID } from 'node:crypto';

/** Utilitarios sem estado. */
export const newGuid = (): string => randomUUID();

/** Primeiro `id` de uma lista da API Admin (`[...]`, `{ items }` ou `{ data }`). */
export function firstId(body: unknown): string {
  const record = body as Record<string, unknown>;
  const list = Array.isArray(body) ? body : (record['items'] ?? record['data']);
  const first = (list as Array<{ id: string }> | undefined)?.[0];
  if (!first) throw new Error('lista vazia na API Admin (planos/segmentos nao semeados?)');
  return first.id;
}
