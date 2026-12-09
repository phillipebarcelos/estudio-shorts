// coletor.js: coleta Shorts "fora da curva" (views ÷ inscritos) para a skill pesquisar-formato.
//
// Roda DENTRO de uma aba em https://www.youtube.com do navegador embutido (ferramenta javascript_tool).
// Só lê: faz GET de páginas do próprio youtube.com (mesma origem, com a sessão que estiver na aba).
// Nunca abre /watch (bloqueado nesse contexto), nunca envia formulário, nunca posta nada.
//
// Uso (cada chamada precisa terminar em menos de 45 s, por isso a coleta roda em segundo plano):
//   1. <conteúdo deste arquivo>
//      __coletor.iniciar({ buscas: ["na minha cidade animação", "..."] })   -> volta na hora
//   2. a cada ≤ 45 s:   __coletor.resumo()     -> { estado: "rodando" | "pronto" | "parado" | "erro", fase, contagens }
//   3. com "pronto":    __coletor.markdown()   -> tabela pronta para o relatório
//                       __coletor.tabela()     -> as mesmas linhas como objetos
//   Para interromper:   __coletor.parar()      (a coleta também para sozinha com HTTP 429 ou 5 erros HTTP seguidos)
// O estado bruto fica em window.__pesq.
(function (g) {
  "use strict";

  // Parâmetro sp da busca do YouTube. EgIQCQ== = tipo "Shorts" (confirmar ao vivo na primeira rodada real).
  const FILTRO_SHORTS = "EgIQCQ%253D%253D";
  // Reserva: EgIYAQ== é o filtro de DURAÇÃO (menos de 4 min), não de tipo. Só se o principal não trouxer Shorts:
  // __coletor.iniciar({ ..., filtro: __coletor.FILTRO_RESERVA }) e anotar no relatório.
  const FILTRO_RESERVA = "EgIYAQ%253D%253D";
  const MAX_ERROS_SEGUIDOS = 5;
  const PADRAO = { buscas: [], maxPorBusca: 20, minViews: 30000, maxDias: 21, pausaMs: 400, filtro: FILTRO_SHORTS };

  // JSON atribuído a uma variável no HTML (ex.: var ytInitialData = {...};), lido com chaves balanceadas.
  function extrairJson(html, nome) {
    for (const marca of ["var " + nome + " = ", 'window["' + nome + '"] = ', nome + " = "]) {
      const k = html.indexOf(marca);
      if (k < 0) continue;
      const i = html.indexOf("{", k + marca.length - 1);
      if (i < 0) continue;
      let prof = 0, emTexto = false, escape = false;
      for (let j = i; j < html.length; j++) {
        const c = html[j];
        if (emTexto) {
          if (escape) escape = false;
          else if (c === "\\") escape = true;
          else if (c === '"') emTexto = false;
          continue;
        }
        if (c === '"') emTexto = true;
        else if (c === "{") prof++;
        else if (c === "}" && --prof === 0) {
          try { return JSON.parse(html.slice(i, j + 1)); } catch (e) { break; }
        }
      }
    }
    return null;
  }

  // "922 mil visualizações" -> 922000; "7,6 mil inscritos" -> 7600; "1,2 mi" -> 1200000; "3.6M views" -> 3600000; "1.234" -> 1234
  function numero(texto) {
    if (texto === null || texto === undefined) return null;
    if (typeof texto === "number") return texto;
    const t = String(texto).toLowerCase().replace(/ /g, " ");
    const m = /(\d[\d.,]*)\s*(milh(?:ões|oes|ão|ao)|bilh(?:ões|oes|ão|ao)|mil|mi|bi|k|m|b)?(?![a-zà-ú])/.exec(t);
    if (!m) return null;
    const suf = m[2] && /^milh/.test(m[2]) ? "mi" : m[2] && /^bilh/.test(m[2]) ? "bi" : m[2];
    const mult = { mil: 1e3, k: 1e3, mi: 1e6, m: 1e6, bi: 1e9, b: 1e9 }[suf];
    if (mult) return Math.round(parseFloat(m[1].replace(",", ".")) * mult);
    return parseInt(m[1].replace(/[.,]/g, ""), 10);
  }

  function texto(x) {
    if (x === null || x === undefined) return undefined;
    if (typeof x === "string") return x;
    if (x.simpleText) return x.simpleText;
    if (x.content) return x.content;
    if (Array.isArray(x.runs)) return x.runs.map((r) => r.text).join("");
    return undefined;
  }

  // Visita todos os objetos da árvore, na ordem do documento (a ordem dos resultados da busca importa).
  function andar(no, visita) {
    const pilha = [no];
    while (pilha.length) {
      const atual = pilha.pop();
      if (!atual || typeof atual !== "object") continue;
      if (!Array.isArray(atual)) visita(atual);
      const filhos = [];
      for (const k in atual) if (atual[k] && typeof atual[k] === "object") filhos.push(atual[k]);
      for (let i = filhos.length - 1; i >= 0; i--) pilha.push(filhos[i]);
    }
  }

  function acharChave(no, chave) {
    let achado;
    andar(no, (o) => { if (achado === undefined && o[chave] !== undefined) achado = o[chave]; });
    return achado;
  }

  // videoRenderer só conta se apontar para um Short (reelWatchEndpoint ou URL /shorts/).
  function rendererEhShort(v) {
    const nav = v.navigationEndpoint || {};
    if (nav.reelWatchEndpoint) return true;
    const meta = nav.commandMetadata && nav.commandMetadata.webCommandMetadata;
    return !!(meta && typeof meta.url === "string" && meta.url.indexOf("/shorts/") === 0);
  }

  // Shorts de uma página de busca: reelItemRenderer, shortsLockupViewModel e videoRenderer que aponta para Short.
  // Vídeos longos (videoRenderer com /watch) são descartados.
  function lerBusca(dados) {
    const lista = [];
    const vistos = new Set();
    const pegar = (id, titulo, views) => {
      if (!id || vistos.has(id)) return;
      vistos.add(id);
      lista.push({ id, titulo: titulo || "", viewsBusca: numero(views) });
    };
    andar(dados, (o) => {
      if (o.reelItemRenderer) {
        const r = o.reelItemRenderer;
        pegar(r.videoId, texto(r.headline), texto(r.viewCountText));
      }
      if (o.shortsLockupViewModel) {
        const s = o.shortsLockupViewModel;
        const cmd = s.onTap && s.onTap.innertubeCommand;
        const id = (cmd && cmd.reelWatchEndpoint && cmd.reelWatchEndpoint.videoId) || String(s.entityId || "").replace(/^shorts-shelf-item-/, "");
        const meta = s.overlayMetadata || {};
        pegar(id, texto(meta.primaryText), texto(meta.secondaryText));
      }
      if (o.videoRenderer && rendererEhShort(o.videoRenderer)) {
        const v = o.videoRenderer;
        pegar(v.videoId, texto(v.title), texto(v.viewCountText));
      }
    });
    return lista;
  }

  // Página /shorts/<id>: canal (ownerChannelName, ownerProfileUrl), views exatas e data.
  function lerShort(html) {
    const fontes = [extrairJson(html, "ytInitialPlayerResponse"), extrairJson(html, "ytInitialData")].filter(Boolean);
    const de = (chave) => { for (const f of fontes) { const v = acharChave(f, chave); if (v !== undefined) return v; } return undefined; };
    const detalhes = de("videoDetails") || {};
    return {
      canal: de("ownerChannelName") || detalhes.author,
      urlCanal: de("ownerProfileUrl"),
      views: numero(detalhes.viewCount !== undefined ? detalhes.viewCount : texto(de("viewCount"))),
      publicado: de("publishDate") || de("uploadDate"),
      titulo: detalhes.title,
    };
  }

  // Página do canal: número de inscritos ("7,6 mil inscritos" / "7.6K subscribers").
  function lerCanal(html) {
    const dados = extrairJson(html, "ytInitialData");
    if (!dados) return null;
    const re = /(\d[\d.,]*\s*(?:milh(?:ões|oes|ão|ao)|bilh(?:ões|oes|ão|ao)|mil|mi|bi|k|m|b)?)\s*(?:de\s+)?(?:inscritos?|subscribers?)/i;
    const direto = texto(acharChave(dados, "subscriberCountText"));
    if (direto && re.test(direto)) return numero(re.exec(direto)[1]);
    let achado = null;
    andar(dados, (o) => {
      if (achado !== null) return;
      for (const k in o) {
        const v = o[k];
        if (typeof v === "string") { const m = re.exec(v); if (m) { achado = numero(m[1]); return; } }
      }
    });
    return achado;
  }

  function caminhoDoCanal(url) {
    if (!url) return null;
    try { return new URL(url, "https://www.youtube.com").pathname; } catch (e) { return null; }
  }

  function diasDesde(data, agora) {
    if (!data) return null;
    const t = Date.parse(data);
    return Number.isNaN(t) ? null : Math.max(0, Math.floor((agora - t) / 86400000));
  }

  function logadoNaPagina() {
    try { if (g.ytcfg && typeof g.ytcfg.get === "function") { const v = g.ytcfg.get("LOGGED_IN"); if (typeof v === "boolean") return v; } } catch (e) { /* segue */ }
    return null;
  }

  function interromper(P, motivo) { if (!P.motivoParada) P.motivoParada = motivo; }

  // GET na mesma origem. Redirecionamento (ex.: /shorts/<id> de vídeo longo vai para /watch) = "não é Short".
  async function baixar(P, caminho) {
    if (P.motivoParada) throw new Error("coleta parada: " + P.motivoParada);
    if (/\/watch/.test(caminho)) throw new Error("/watch não é usado: " + caminho);
    const r = await g.fetch(caminho, { credentials: "include", redirect: "manual" });
    if (r.type === "opaqueredirect" || r.redirected || /\/watch/.test(r.url || "") || (r.status >= 300 && r.status < 400)) {
      throw new Error(caminho + ": não é Short (redirecionado)");
    }
    if (!r.ok) {
      P.errosHttpSeguidos = (P.errosHttpSeguidos || 0) + 1;
      if (r.status === 429) interromper(P, "HTTP 429 (muitas requisições)");
      else if (P.errosHttpSeguidos >= MAX_ERROS_SEGUIDOS) interromper(P, MAX_ERROS_SEGUIDOS + " erros HTTP seguidos");
      throw new Error(caminho + ": HTTP " + r.status);
    }
    P.errosHttpSeguidos = 0;
    const html = await r.text();
    if (P.logado === null) { const m = /"LOGGED_IN":(true|false)/.exec(html); if (m) P.logado = m[1] === "true"; }
    return html;
  }

  const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

  async function rodar(P) {
    const op = P.opcoes;
    for (const q of op.buscas) {
      if (P.motivoParada) return;
      const caminho = "/results?search_query=" + encodeURIComponent(q) + "&sp=" + op.filtro;
      try {
        const dados = extrairJson(await baixar(P, caminho), "ytInitialData");
        const achados = dados ? lerBusca(dados).slice(0, op.maxPorBusca) : [];
        P.buscas.push({ busca: q, url: "https://www.youtube.com" + caminho, achados: achados.length });
        for (const a of achados) {
          if (P.videos[a.id]) { P.videos[a.id].buscas.push(q); continue; }
          P.videos[a.id] = Object.assign({}, a, { buscas: [q] });
        }
      } catch (e) { P.erros.push(String(e && e.message || e)); }
      await esperar(op.pausaMs);
    }

    P.fase = "shorts";
    const agora = Date.now();
    for (const v of Object.values(P.videos)) {
      if (P.motivoParada) return;
      if (v.viewsBusca !== null && v.viewsBusca < op.minViews) { v.descartado = "views abaixo de " + op.minViews; continue; }
      try {
        const s = lerShort(await baixar(P, "/shorts/" + v.id));
        Object.assign(v, { canal: s.canal, urlCanal: s.urlCanal, publicado: s.publicado, views: s.views !== null ? s.views : v.viewsBusca });
        if (!v.titulo && s.titulo) v.titulo = s.titulo;
        v.dias = diasDesde(s.publicado, agora);
        if (v.views !== null && v.views < op.minViews) v.descartado = "views abaixo de " + op.minViews;
        else if (v.dias !== null && v.dias > op.maxDias) v.descartado = "mais de " + op.maxDias + " dias";
      } catch (e) {
        const msg = String(e && e.message || e);
        v.descartado = /não é Short/.test(msg) ? "não é Short" : "erro no /shorts";
        P.erros.push(msg);
      }
      await esperar(op.pausaMs);
    }

    P.fase = "canais";
    for (const v of Object.values(P.videos)) {
      if (P.motivoParada) return;
      if (v.descartado) continue;
      const c = caminhoDoCanal(v.urlCanal);
      if (!c) { v.descartado = "sem canal"; continue; }
      if (!(c in P.canais)) {
        try { P.canais[c] = lerCanal(await baixar(P, c)); } catch (e) { P.canais[c] = null; P.erros.push(String(e && e.message || e)); }
        await esperar(op.pausaMs);
      }
      v.inscritos = P.canais[c];
      v.multiplo = v.inscritos && v.views !== null ? Math.round((v.views / v.inscritos) * 10) / 10 : null;
    }
  }

  function iniciar(opcoes) {
    if (g.__pesq && g.__pesq.estado === "rodando") return "já está rodando: consulte __coletor.resumo()";
    const op = Object.assign({}, PADRAO, opcoes || {});
    if (!Array.isArray(op.buscas) || op.buscas.length === 0) return "passe ao menos uma busca: __coletor.iniciar({ buscas: [\"...\"] })";
    const P = (g.__pesq = {
      estado: "rodando", fase: "buscas", inicio: new Date().toISOString(), fim: null,
      logado: logadoNaPagina(), opcoes: op, buscas: [], videos: {}, canais: {}, erros: [], errosHttpSeguidos: 0, motivoParada: null,
    });
    rodar(P).then(
      () => { P.estado = P.motivoParada ? "parado" : "pronto"; P.fim = new Date().toISOString(); },
      (e) => { P.estado = "erro"; P.fim = new Date().toISOString(); P.erros.push(String(e && e.message || e)); },
    );
    return "coleta iniciada (" + op.buscas.length + " buscas); consulte __coletor.resumo() a cada ≤ 45 s";
  }

  function parar() {
    const P = g.__pesq;
    if (!P || P.estado !== "rodando") return "nada rodando";
    interromper(P, "parado pelo usuário");
    return "parando: a coleta termina a requisição em andamento e fica com estado \"parado\"";
  }

  function resumo() {
    const P = g.__pesq;
    if (!P) return { estado: "parado" };
    const vs = Object.values(P.videos);
    return {
      estado: P.estado, fase: P.fase, logado: P.logado, motivoParada: P.motivoParada, filtro: P.opcoes.filtro,
      buscas: P.buscas.length + "/" + P.opcoes.buscas.length,
      videos: vs.length, descartados: vs.filter((v) => v.descartado).length,
      comMultiplo: vs.filter((v) => v.multiplo !== undefined && v.multiplo !== null).length,
      erros: P.erros.length, ultimosErros: P.erros.slice(-3),
    };
  }

  function tabela() {
    const P = g.__pesq;
    if (!P) return [];
    return Object.values(P.videos)
      .filter((v) => !v.descartado && v.multiplo !== undefined)
      .map((v) => ({
        views: v.views, dias: v.dias, canal: v.canal, inscritos: v.inscritos, multiplo: v.multiplo,
        titulo: v.titulo, url: "https://www.youtube.com/shorts/" + v.id, buscas: v.buscas,
      }))
      .sort((a, b) => (b.multiplo === null ? -1 : b.multiplo) - (a.multiplo === null ? -1 : a.multiplo));
  }

  function curto(n) {
    if (n === null || n === undefined) return "?";
    const f = (x) => (Math.round(x * 10) / 10).toString().replace(".", ",");
    if (n >= 1e6) return f(n / 1e6) + " mi";
    if (n >= 1e3) return f(n / 1e3) + " mil";
    return String(n);
  }

  function markdown() {
    const linhas = tabela().map((l) =>
      "| " + curto(l.views) + " | " + (l.dias === null || l.dias === undefined ? "?" : l.dias + " d") + " | " +
      String(l.canal || "?").replace(/\|/g, "/") + " (" + curto(l.inscritos) + ") | " +
      (l.multiplo === null ? "?" : "~" + String(Math.round(l.multiplo)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "×") + " | " +
      String(l.titulo || "").replace(/\|/g, "/") + " | " + l.url + " |");
    return ["| Views | Idade | Canal (inscritos) | Múltiplo | Título | Link |", "|---|---|---|---|---|---|"].concat(linhas).join("\n");
  }

  g.__coletor = { iniciar, parar, resumo, tabela, markdown, extrairJson, numero, lerBusca, lerShort, lerCanal, FILTRO_SHORTS, FILTRO_RESERVA };
})(typeof window !== "undefined" ? window : globalThis);
