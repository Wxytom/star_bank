import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath, URL } from "node:url";

const publicFile = (name) =>
  fileURLToPath(new URL(`../../public/${name}`, import.meta.url));
const read = (name) => readFileSync(publicFile(name), "utf8");

const html = read("index.html");
const css = read("styles.css");
const appJs = read("app.js");

test("todo id buscado com $() em app.js existe em index.html (FR2.2)", () => {
  const ids = [...appJs.matchAll(/\$\("([^"]+)"\)/g)].map((match) => match[1]);
  assert.ok(ids.length > 0);
  for (const id of new Set(ids)) {
    assert.ok(html.includes(`id="${id}"`), `id ausente: ${id}`);
  }
});

test("as oito telas, as três visões da transferência e os dois popups existem (FR2.1)", () => {
  const screens = [
    "start",
    "accounts",
    "menu",
    "balance",
    "transfer",
    "history",
    "create",
    "close",
  ];
  for (const name of screens) {
    assert.ok(html.includes(`id="screen-${name}"`), `tela ausente: ${name}`);
  }
  for (const id of ["transfer-form", "transfer-review", "transfer-receipt"]) {
    assert.ok(html.includes(`id="${id}"`), `visão ausente: ${id}`);
  }
  for (const id of ["insufficient-dialog", "close-confirm-dialog"]) {
    assert.match(
      html,
      new RegExp(`<dialog[^>]*id="${id}"`),
      `popup ausente: ${id}`,
    );
  }
});

test("index.html e styles.css não pedem recursos externos nem scripts do Bootstrap (FR1.2, FR1.3)", () => {
  assert.doesNotMatch(html, /(href|src)="https?:\/\//);
  assert.doesNotMatch(css, /url\(\s*["']?https?:\/\//);
  assert.doesNotMatch(css, /@import\s+(url\()?["']?https?:\/\//);
  assert.doesNotMatch(html, /<script[^>]*vendor\//);
});

test("os arquivos locais do Bootstrap carregados existem e têm a versão 5.3.9 (FR1.1, FR1.4)", () => {
  const loaded = [...html.matchAll(/<link[^>]*href="(vendor\/[^"]+)"/g)].map(
    (match) => match[1],
  );
  assert.ok(loaded.length >= 2);
  for (const file of loaded) {
    assert.ok(existsSync(publicFile(file)), `arquivo ausente: ${file}`);
  }
  assert.ok(
    existsSync(
      publicFile("vendor/bootstrap-icons/fonts/bootstrap-icons.woff2"),
    ),
  );
  const header = read("vendor/bootstrap/css/bootstrap.min.css").slice(0, 300);
  assert.match(header, /v5\.3\.9/);
});

test("a origem da transferência é texto fixo, sem select (FR6.1)", () => {
  assert.ok(!/<select[^>]*id="from-account"/.test(html));
  assert.match(html, /<p[^>]*id="from-account"[^>]*tabindex="-1"/s);
});
