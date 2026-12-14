// Consistência das skills (.claude/skills): todo comando, campo, nome da biblioteca e caminho citado existe.
import { describe, expect, test } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { BIBLIOTECA } from "../src/biblioteca/registro";
import { COMANDOS } from "../ferramentas/episodio";
import { SONS } from "../ferramentas/audio/sons";

const RAIZ = process.cwd();
const DIR = join(RAIZ, ".claude", "skills");
const SKILLS = ["novo-episodio", "pesquisar-formato", "criar-regra", "roteirizar-episodio", "decupar-planos", "produzir-video", "pacote-publicacao", "ampliar-biblioteca", "storyboard-episodio"];
const ler = (c: string) => readFileSync(c, "utf8");
// Agentes do projeto (.claude/agents/<nome>.md): o nome pode ser citado nas skills.
const DIR_AGENTES = join(RAIZ, ".claude", "agents");
const AGENTES = existsSync(DIR_AGENTES) ? readdirSync(DIR_AGENTES).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)) : [];

// Documentos das skills (SKILL.md e .md de apoio).
const DOCS: { nome: string; texto: string }[] = SKILLS.flatMap((s) =>
  readdirSync(join(DIR, s)).filter((f) => f.endsWith(".md")).map((f) => ({ nome: `${s}/${f}`, texto: ler(join(DIR, s, f)) })));

const scripts = Object.keys(JSON.parse(ler(join(RAIZ, "package.json"))).scripts as Record<string, string>);
const tipos = ler(join(RAIZ, "src", "motor", "tipos.ts"));
const camposDosTipos = new Set([...tipos.matchAll(/(\w+)\??:/g)].map((m) => m[1]));
const literaisDosTipos = new Set([...tipos.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
const statusValidos = /type Status = ([^;]+);/.exec(tipos)![1].match(/"[^"]+"/g)!.map((s) => s.slice(1, -1));

const ficha = BIBLIOTECA.personagens.mae;
const registro = new Set([...Object.keys(BIBLIOTECA.personagens), ...ficha.expressoes, ...ficha.poses, ...ficha.variantes, ...BIBLIOTECA.cenarios, ...BIBLIOTECA.objetos]);

// Todo o código do estúdio e o episódio-exemplo: um identificador citado numa skill precisa aparecer aqui.
function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const c = join(dir, f);
    return statSync(c).isDirectory() ? arquivos(c) : /\.(ts|tsx|ps1|js|json)$/.test(f) ? [c] : [];
  });
}
const palavras = (arqs: string[]) => new Set(arqs.map(ler).join("\n").match(/[A-Za-z_][\w-]*/g));
const palavrasDoEstudio = palavras([...arquivos(join(RAIZ, "src")), ...arquivos(join(RAIZ, "ferramentas")), ...arquivos(join(RAIZ, "episodios", "EP000"))]);
// A API do coletor.js só vale para a skill que o usa (pesquisar-formato), nunca para campos de episódio.
const palavrasDoColetor = palavras([join(DIR, "pesquisar-formato", "coletor.js")]);
// Ferramentas do navegador embutido (fora do repositório) que a pesquisar-formato usa.
const NAVEGADOR = ["mcp__Claude_Browser__", "navigate", "javascript_tool", "get_page_text"];
const conhecido = (p: string, comColetor: boolean) =>
  camposDosTipos.has(p) || literaisDosTipos.has(p) || registro.has(p) || scripts.includes(p) || SKILLS.includes(p) || AGENTES.includes(p) ||
  (COMANDOS as readonly string[]).includes(p) || (SONS as readonly string[]).includes(p) || palavrasDoEstudio.has(p) ||
  (comColetor && (NAVEGADOR.includes(p) || palavrasDoColetor.has(p)));
const TRAILER = "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>";

// Contextos de campo: só valem campos de src/motor/tipos.ts.
// (a) `chave: ...`; (b) `{ ... }` ou `[{ ... }]`; (c) 1º trecho de cada item das seções "Contrato" e "Saída(s)".
const SECOES_DE_CAMPO = /^## (Contrato|Saídas?)(\s|$)/;
function primeirosDeItensDeCampo(texto: string): string[] {
  const out: string[] = [];
  let dentro = false;
  for (const linha of texto.split(/\r?\n/)) {
    if (linha.startsWith("## ")) dentro = SECOES_DE_CAMPO.test(linha);
    else if (dentro) {
      const m = /^- `(\w+)`/.exec(linha);
      if (m) out.push(m[1]);
    }
  }
  return out;
}

const trechosDeCodigo = (texto: string) => [...texto.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
const comandos = (texto: string) => [...texto.matchAll(/(?:^|[`\s])(npm (?:run|test)[^`\n]*)/g)].map((m) => m[1].trim());

describe("conjunto de skills", () => {
  for (const s of SKILLS) {
    test(`${s}: SKILL.md com frontmatter name = pasta e description com gatilho`, () => {
      const c = join(DIR, s, "SKILL.md");
      expect(existsSync(c), c).toBe(true);
      const m = /^---\r?\nname: (.+)\r?\ndescription: (.+)\r?\n---\r?\n/.exec(ler(c));
      expect(m, `${s}: frontmatter`).not.toBeNull();
      expect(m![1].trim()).toBe(s);
      expect(m![2]).toMatch(/Use quando/);
      for (const secao of [/## Entradas?/, /## Saídas?/, /## Pronto quando/]) expect(ler(c), `${s}: ${secao}`).toMatch(secao);
    });
  }

  for (const ag of AGENTES) {
    test(`agente ${ag}: frontmatter name = arquivo, description e tools`, () => {
      const m = /^---\r?\nname: (.+)\r?\ndescription: (.+)\r?\ntools: (.+)\r?\n---\r?\n/.exec(ler(join(DIR_AGENTES, `${ag}.md`)));
      expect(m, `${ag}: frontmatter`).not.toBeNull();
      expect(m![1].trim()).toBe(ag);
    });
  }

  test("arquivos de apoio existem", () => {
    expect(existsSync(join(DIR, "roteirizar-episodio", "regras-de-escrita.md"))).toBe(true);
    expect(existsSync(join(DIR, "pesquisar-formato", "coletor.js"))).toBe(true);
    expect(existsSync(join(DIR, "storyboard-episodio", "biblia-visual.md"))).toBe(true);
    expect(AGENTES).toContain("diretor-de-arte");
  });
});

describe("comandos citados existem", () => {
  for (const { nome, texto } of DOCS) {
    test(nome, () => {
      for (const cmd of comandos(texto)) {
        if (cmd.startsWith("npm test")) { expect(scripts).toContain("test"); continue; }
        const [, script, resto] = /^npm run (\S+)(.*)$/.exec(cmd)!;
        expect(scripts, `${nome}: "${cmd}"`).toContain(script);
        if (script === "episodio") {
          const sub = /^ -- (\S+)/.exec(resto)?.[1];
          expect(COMANDOS as readonly string[], `${nome}: "${cmd}"`).toContain(sub);
        }
      }
    });
  }
});

describe("campos, nomes e caminhos citados existem", () => {
  for (const { nome, texto } of DOCS) {
    test(nome, () => {
      const desconhecidos: string[] = [];
      const comColetor = nome.startsWith("pesquisar-formato/");
      if (!comColetor) {
        for (const c of primeirosDeItensDeCampo(texto)) if (!camposDosTipos.has(c)) desconhecidos.push(`campo ${c} (item de seção de campos)`);
      }
      for (const t of trechosDeCodigo(texto)) {
        if (/^(npm|npx|node|git|powershell) /.test(t) || /^(feat|fix|test|chore|docs)\(/.test(t) || t.startsWith("#") || t === TRAILER) continue;
        // caminho: precisa existir (placeholders EPxxx/<...>/AAAA são trocados pelo exemplo ou ignorados)
        if (/^(src|ferramentas|test|episodios|public|docs|saida|pesquisas|\.claude)\//.test(t)) {
          const real = t.replace(/EPxxx/g, "EP000");
          const gerado = /^(saida|pesquisas)\/|\/voz\/|mix\.wav$/.test(real); // só existe depois de rodar
          if (/[<*{]|AAAA/.test(real) || gerado) continue;
          if (!existsSync(join(RAIZ, real))) desconhecidos.push(`caminho ${t}`);
          continue;
        }
        if (/^[\w-]+\.(json|md|js|ts|tsx|mp4|wav|png)$/.test(t)) continue; // nome de arquivo solto
        // `chave: "valor"` -> chave é campo; se for status, o valor é um status válido
        if (!comColetor) {
          const kv = /^(\w+):(?:\s|$)/.exec(t);
          if (kv) {
            if (!camposDosTipos.has(kv[1])) desconhecidos.push(`campo ${kv[1]} (em \`${t}\`)`);
            const valor = /^status: "([^"]+)"$/.exec(t);
            if (valor && !statusValidos.includes(valor[1])) desconhecidos.push(`status ${valor[1]}`);
            if (/^\w+: "[^"]*"$/.test(t)) continue;
          }
          if (/^\[?\{/.test(t)) {
            const limpo = t.replace(/<[^>]*>/g, "").replace(/\.\.\./g, "");
            for (const p of limpo.match(/[A-Za-z_]\w*/g) ?? []) if (!camposDosTipos.has(p)) desconhecidos.push(`campo ${p} (em \`${t}\`)`);
            continue;
          }
        }
        for (const p of t.match(/[A-Za-z_][\w-]*/g) ?? []) if (!conhecido(p, comColetor)) desconhecidos.push(`${p} (em \`${t}\`)`);
      }
      expect(desconhecidos, desconhecidos.join("; ")).toEqual([]);
    });
  }
});

describe("composições citadas em npx remotion existem", () => {
  const root = ler(join(RAIZ, "src", "Root.tsx"));
  for (const { nome, texto } of DOCS) {
    test(nome, () => {
      for (const m of texto.matchAll(/npx remotion (?:still|render) src\/index\.ts (\S+)/g)) {
        if (m[1] === "EPxxx") continue; // número do episódio: a composição nasce no indexar
        expect(root, `${nome}: composição ${m[1]}`).toContain(`id="${m[1]}"`);
      }
    });
  }

  test("ampliar-biblioteca traz a linha de coautoria exata", () => {
    expect(ler(join(DIR, "ampliar-biblioteca", "SKILL.md"))).toContain(TRAILER);
  });
});

describe("decupar-planos: vocabulário = registro", () => {
  const texto = ler(join(DIR, "decupar-planos", "SKILL.md"));
  const lista = (rotulo: string) => {
    const linha = new RegExp(`^- ${rotulo}: (.+)$`, "m").exec(texto);
    expect(linha, rotulo).not.toBeNull();
    return trechosDeCodigo(linha![1]).sort();
  };
  const tipoAcao = /type TipoAcao = ([^;]+);/.exec(tipos)![1].match(/"[^"]+"/g)!.map((s) => s.slice(1, -1));
  const casos: [string, string[]][] = [
    ["Personagens", Object.keys(BIBLIOTECA.personagens)],
    ["Expressões", ficha.expressoes], ["Poses", ficha.poses], ["Variantes", ficha.variantes],
    ["Cenários", BIBLIOTECA.cenarios], ["Objetos", BIBLIOTECA.objetos], ["Ações", tipoAcao],
  ];
  for (const [rotulo, esperado] of casos) test(rotulo, () => expect(lista(rotulo)).toEqual([...esperado].sort()));

  test("todos os personagens têm o mesmo vocabulário (a lista vale para todos)", () => {
    for (const f of Object.values(BIBLIOTECA.personagens)) {
      expect(f.expressoes).toEqual(ficha.expressoes);
      expect(f.poses).toEqual(ficha.poses);
      expect(f.variantes).toEqual(ficha.variantes);
    }
  });
});

describe("aprovações", () => {
  const orq = ler(join(DIR, "novo-episodio", "SKILL.md"));

  test("a orquestradora para nas 3 aprovações do dono", () => {
    for (const ponto of [/⏸ \*\*dono escolhe a regra\*\*/, /⏸ \*\*dono aprova o roteiro\*\*/, /⏸ \*\*dono aprova o MP4\*\*/]) expect(orq).toMatch(ponto);
    expect(orq).toMatch(/Nunca pule uma aprovação/);
    expect(orq).toMatch(/Nunca entregue vídeo com boletim reprovado/);
  });

  test("a orquestradora retoma por todo status existente", () => {
    for (const s of statusValidos) expect(orq, s).toContain(`| \`${s}\``);
  });

  test("as skills de etapa param para o dono", () => {
    expect(ler(join(DIR, "criar-regra", "SKILL.md"))).toMatch(/⏸ \*\*O dono escolhe/);
    expect(ler(join(DIR, "roteirizar-episodio", "SKILL.md"))).toMatch(/⏸ \*\*Aprovação do dono/);
    expect(ler(join(DIR, "produzir-video", "SKILL.md"))).toMatch(/⏸ \*\*Aprovação do dono/);
  });

  test("nenhuma skill manda pular aprovação", () => {
    for (const { nome, texto } of DOCS)
      for (const linha of texto.split(/\r?\n/))
        if (/pul\w*\s+(\w+\s+){0,2}aprova/i.test(linha)) expect(linha, nome).toMatch(/nunca|não/i);
  });

  test("sem marcas de terceiros nas skills", () => {
    for (const { nome, texto } of DOCS) expect(texto, nome).not.toMatch(/roblox|minecraft/i);
  });
});
