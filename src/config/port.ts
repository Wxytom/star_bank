/** Porta de 1 a 65535 como inteiro; senão lança erro (NFR6, reliability-design). */
export function parsePort(value: string | undefined): number {
  if (value === undefined) return 3000;
  if (!/^\d+$/.test(value)) {
    throw new Error(`PORT inválida: "${value}". Use um inteiro de 1 a 65535.`);
  }
  const port = Number(value);
  if (port < 1 || port > 65535) {
    throw new Error(`PORT inválida: "${value}". Use um inteiro de 1 a 65535.`);
  }
  return port;
}
