const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Formato 8-4-4-4-12 em hexadecimal, maiúsculas ou minúsculas (FR1.7). */
export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function normalizeId(value: string): string {
  return value.toLowerCase();
}
