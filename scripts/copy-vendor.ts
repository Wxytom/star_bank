// Copia de node_modules/ para public/vendor/ só os arquivos do Bootstrap e do
// Bootstrap Icons que a página usa. Uso: `npm run vendor:copy`.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const PACKAGES: Record<string, string> = {
  bootstrap: "5.3.9",
  "bootstrap-icons": "1.13.2",
};

const FILES: Array<[string, string]> = [
  ["bootstrap/dist/css/bootstrap.min.css", "bootstrap/css/bootstrap.min.css"],
  [
    "bootstrap/dist/css/bootstrap.min.css.map",
    "bootstrap/css/bootstrap.min.css.map",
  ],
  ["bootstrap/LICENSE", "bootstrap/LICENSE"],
  [
    "bootstrap-icons/font/bootstrap-icons.min.css",
    "bootstrap-icons/bootstrap-icons.min.css",
  ],
  [
    "bootstrap-icons/font/fonts/bootstrap-icons.woff2",
    "bootstrap-icons/fonts/bootstrap-icons.woff2",
  ],
  [
    "bootstrap-icons/font/fonts/bootstrap-icons.woff",
    "bootstrap-icons/fonts/bootstrap-icons.woff",
  ],
  ["bootstrap-icons/LICENSE", "bootstrap-icons/LICENSE"],
];

const SOURCE_ROOT = "node_modules";
const TARGET_ROOT = join("public", "vendor");

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

for (const [name, expected] of Object.entries(PACKAGES)) {
  const manifestPath = join(SOURCE_ROOT, name, "package.json");
  if (!existsSync(manifestPath)) {
    fail(`Pacote ausente: ${name}. Rode "npm install" primeiro.`);
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
    version?: string;
  };
  if (manifest.version !== expected) {
    fail(
      `Versão inesperada de ${name}: ${String(manifest.version)} (esperada ${expected}).`,
    );
  }
}

for (const [source] of FILES) {
  if (!existsSync(join(SOURCE_ROOT, source))) {
    fail(`Arquivo de origem ausente: ${join(SOURCE_ROOT, source)}`);
  }
}

for (const [source, target] of FILES) {
  const targetPath = join(TARGET_ROOT, target);
  mkdirSync(dirname(targetPath), { recursive: true });
  copyFileSync(join(SOURCE_ROOT, source), targetPath);
  console.log(`Copiado: ${targetPath}`);
}
