// iniciar.js
// Liga os 4 "sites" do estudo, cada um numa porta (endereço) diferente.
// Porta diferente = site diferente pro navegador. É isso que deixa testar CORS e frame-ancestors de verdade.

const express = require("express");
const path = require("path");
const iniciarWill = require("./will/servidor");

// 1. Descobre se é o modo teste (staging): npm run staging
const ehStaging = process.argv.includes("--staging");

// 2. Função que liga um site simples, só com páginas HTML
function ligarSitePronto(nome, pasta, porta) {
  const app = express();
  app.use(express.static(path.join(__dirname, pasta)));
  app.listen(porta, () => console.log(`${nome.padEnd(18)} http://localhost:${porta}`));
}

console.log("");
console.log(ehStaging ? "MODO: staging (ambiente de teste)" : "MODO: normal");
console.log("");

// 3. Liga os 4 sites
ligarSitePronto("LabSys", "labsys", 3000);              // sistema interno do laboratório
ligarSitePronto("Portal do Produtor", "portal", 3001);  // site do cliente
iniciarWill(4000, ehStaging);                            // o chat Will (página + endpoints)
ligarSitePronto("Site estranho", "site-estranho", 5000); // um site de fora, pra testar o bloqueio

console.log("");
