// will/servidor.js
// O projeto do Will: a tela de chat + os endpoints + a segurança.
// Quem coloca o chat dentro de outro site (LabSys, Portal) não precisa saber nada daqui.

const express = require("express");
const fs = require("fs");
const path = require("path");

// Sites que podem usar o Will. Qualquer outro é "site estranho".
const SITES_PERMITIDOS = ["http://localhost:3000", "http://localhost:3001"];

// Arquivo onde as conversas ficam guardadas (persistir = guardar de verdade)
const ARQUIVO_CONVERSAS = path.join(__dirname, "..", "dados", "conversas.json");

// ---------- guardar e ler conversas ----------

// 1. Lê todas as conversas do arquivo (se não existir, começa vazio)
function lerConversas() {
  if (!fs.existsSync(ARQUIVO_CONVERSAS)) return {};
  return JSON.parse(fs.readFileSync(ARQUIVO_CONVERSAS, "utf8"));
}

// 2. Grava todas as conversas no arquivo
function gravarConversas(conversas) {
  fs.mkdirSync(path.dirname(ARQUIVO_CONVERSAS), { recursive: true });
  fs.writeFileSync(ARQUIVO_CONVERSAS, JSON.stringify(conversas, null, 2));
}

// 3. Resposta pronta do Will (no projeto 2, quem responde é uma IA)
function respostaDoWill(texto) {
  const t = texto.toLowerCase();
  if (t.includes("laudo")) return "O laudo da FIV fica pronto depois da avaliação dos embriões no laboratório.";
  if (t.includes("embri")) return "Na FIV, o embrião cresce cerca de 7 dias no laboratório antes de ser transferido ou congelado.";
  if (t.includes("oi") || t.includes("olá")) return "Oi! Eu sou o Will, assistente do laboratório. Pergunte sobre laudo ou embrião.";
  return `Recebi: "${texto}". Ainda sou um robô simples, sem IA.`;
}

// ---------- o servidor do Will ----------

module.exports = function iniciarWill(porta, ehStaging) {
  const app = express();
  app.use(express.json());

  // SEGURANÇA 1 — frame-ancestors: quem pode abrir o chat dentro de uma janela (iframe)
  app.use((req, res, next) => {
    res.setHeader("Content-Security-Policy", `frame-ancestors 'self' ${SITES_PERMITIDOS.join(" ")}`);
    next();
  });

  // SEGURANÇA 2 — CORS: quem pode chamar os endpoints (/api) de outro site
  app.use("/api", (req, res, next) => {
    const origem = req.headers.origin;
    if (origem && SITES_PERMITIDOS.includes(origem)) {
      res.setHeader("Access-Control-Allow-Origin", origem);
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST");
    } else if (origem) {
      console.log(`[CORS] chamada recusada de ${origem}`);
    }
    if (req.method === "OPTIONS") return res.sendStatus(204); // pergunta prévia do navegador
    next();
  });

  // Configuração que a tela do chat lê (mostra a faixa de staging ou não)
  app.get("/api/config", (req, res) => res.json({ staging: ehStaging }));

  // ENDPOINT 1 — enviar mensagem
  app.post("/api/mensagens", (req, res) => {
    const { sessao, texto } = req.body;
    if (!sessao || !texto) return res.status(400).json({ erro: "sessao e texto são obrigatórios" });

    const conversas = lerConversas();
    if (!conversas[sessao]) conversas[sessao] = [];

    const agora = new Date().toISOString();
    conversas[sessao].push({ quem: "produtor", texto, quando: agora });
    conversas[sessao].push({ quem: "will", texto: respostaDoWill(texto), quando: agora });
    gravarConversas(conversas);

    res.status(201).json({ total: conversas[sessao].length });
  });

  // ENDPOINT 2 — buscar conversa, por página (paginação)
  app.get("/api/mensagens", (req, res) => {
    const sessao = req.query.sessao;
    const pagina = Math.max(1, Number(req.query.pagina) || 1);
    const tamanho = Math.max(1, Number(req.query.tamanho) || 20);

    const todas = lerConversas()[sessao] || [];
    const totalPaginas = Math.max(1, Math.ceil(todas.length / tamanho));

    // página 1 = as mensagens mais novas; página 2 = as anteriores; e assim por diante
    const fim = todas.length - (pagina - 1) * tamanho;
    const inicio = Math.max(0, fim - tamanho);
    const mensagens = fim > 0 ? todas.slice(inicio, fim) : [];

    res.json({ pagina, totalPaginas, total: todas.length, mensagens });
  });

  // A tela do chat (a página que vai dentro do iframe)
  app.use(express.static(path.join(__dirname, "publico")));

  app.listen(porta, () => console.log(`${"Will (chat)".padEnd(18)} http://localhost:${porta}/chat.html`));
};
