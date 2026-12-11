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

test("todo id buscado com $() em app.js existe em index.html", () => {
  const ids = [...appJs.matchAll(/\$\("([^"]+)"\)/g)].map((match) => match[1]);
  assert.ok(ids.length > 0);
  for (const id of new Set(ids)) {
    assert.ok(html.includes(`id="${id}"`), `id ausente: ${id}`);
  }
});

test("as sete telas, as três visões da transferência e os dois popups existem (FR8.1)", () => {
  const screens = [
    "login",
    "register",
    "menu",
    "balance",
    "transfer",
    "history",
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

test("as telas de início e de escolha de conta saíram (FR8.1)", () => {
  assert.ok(!html.includes('id="screen-start"'));
  assert.ok(!html.includes('id="screen-accounts"'));
  assert.ok(!html.includes('id="screen-create"'));
});

test("a tela de login tem número, senha, Entrar, agência 000-1 e o link de cadastro (FR3.1)", () => {
  assert.match(html, /<input[^>]*id="login-number"/s);
  assert.match(html, /<input[^>]*id="login-password"[^>]*type="password"/s);
  assert.match(html, /<button[^>]*id="login-submit"[^>]*>\s*Entrar\s*</s);
  assert.ok(html.includes("000-1"));
  assert.ok(html.includes("Não tem conta? Criar conta"));
  assert.match(html, /<h1 id="login-title"/);
});

test("campos de senha: type password, autocomplete certo e botão com aria-pressed (FR8.3)", () => {
  assert.match(
    html,
    /<input[^>]*id="login-password"[^>]*autocomplete="current-password"/s,
  );
  assert.match(
    html,
    /<input[^>]*id="register-password"[^>]*type="password"[^>]*autocomplete="new-password"/s,
  );
  assert.match(
    html,
    /<input[^>]*id="register-password-confirmation"[^>]*type="password"[^>]*autocomplete="new-password"/s,
  );
  for (const id of ["login-password-toggle", "register-password-toggle"]) {
    assert.match(
      html,
      new RegExp(`<button[^>]*id="${id}"[^>]*aria-pressed="false"`, "s"),
      id,
    );
  }
  assert.ok(html.includes("Mostrar senha"));
});

test("a origem da transferência é texto fixo, sem seletor de conta (FR6.1)", () => {
  assert.ok(!/<select[^>]*id="from-account"/.test(html));
  assert.ok(!/<select/.test(html));
  assert.match(html, /<p[^>]*id="from-account"[^>]*tabindex="-1"/s);
  assert.match(html, /<input[^>]*id="to-account"/s);
});

test("o menu não oferece criar conta e o botão de sair se chama Sair (A10, FR4.3)", () => {
  assert.ok(!html.includes('id="menu-create"'));
  assert.ok(!html.includes("Encerrar sessão"));
  assert.match(html, /data-testid="menu-end"[^>]*>[\s\S]*?<span>Sair<\/span>/);
});

test("os elementos interativos novos têm data-testid", () => {
  for (const id of [
    "login-number",
    "login-password",
    "login-password-toggle",
    "login-submit",
    "login-create",
    "register-holder",
    "register-balance",
    "register-password",
    "register-password-confirmation",
    "register-password-toggle",
    "register-submit",
    "register-back",
    "to-account",
  ]) {
    assert.ok(
      html.includes(`data-testid="${id}"`),
      `data-testid ausente: ${id}`,
    );
  }
});

test("a interface não guarda senha nem sessão no navegador (FR4.1)", () => {
  assert.doesNotMatch(appJs, /localStorage|sessionStorage|document\.cookie/);
});

test("o corpo da transferência não leva campo de origem (FR6.1)", () => {
  assert.match(appJs, /body: \{ toAccountNumber, amountCents \}/);
  assert.doesNotMatch(appJs, /fromAccountId,\s*toAccountId,\s*amountCents \}/);
});

test("index.html e styles.css não pedem recursos externos nem scripts do Bootstrap", () => {
  assert.doesNotMatch(html, /(href|src)="https?:\/\//);
  assert.doesNotMatch(css, /url\(\s*["']?https?:\/\//);
  assert.doesNotMatch(css, /@import\s+(url\()?["']?https?:\/\//);
  assert.doesNotMatch(html, /<script[^>]*vendor\//);
});

test("os arquivos locais do Bootstrap carregados existem e têm a versão 5.3.9", () => {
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
