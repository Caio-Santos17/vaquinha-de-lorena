/* =========================================================
   Vaquinha de Lorena — script principal
   JavaScript puro. Sem backend, sem build, sem npm.

   >>> TUDO O QUE VOCÊ PRECISA EDITAR ESTÁ NO BLOCO "CONFIGURAÇÃO" ABAIXO <<<
   ========================================================= */

/* =========================================================
   CONFIGURAÇÃO — edite estas constantes
   ========================================================= */

/* --- Meta da campanha (em reais) ---
   ARRECADADO: deixe como null para o site somar sozinho a lista DOACOES
   (recomendado — assim a barra de progresso e o bloco "Quem já ajudou" nunca
   ficam desencontrados). Se preferir controlar o número à mão, coloque o valor
   aqui, por exemplo: const ARRECADADO = 2800; */
const META       = 6000;
const ARRECADADO = null;

/* --- Dados da conta que vai RECEBER o PIX ---
   PIX_CHAVE  : sua chave PIX — e-mail, CPF (só números), telefone (+5511999999999)
                ou chave aleatória (EVP).
   PIX_NOME   : nome do recebedor, MÁXIMO 25 caracteres, SEM acento.
   PIX_CIDADE : cidade do recebedor, MÁXIMO 15 caracteres, SEM acento.
   PIX_TXID   : identificador da transação. Use "***" se não tiver um.

   TESTE OBRIGATÓRIO: gere um PIX de R$ 1,00 aqui no site e leia o QR Code no
   app do seu banco antes de divulgar a página. Se o app mostrar o nome e o
   valor certos, está tudo certo. */
/* Chave aleatória (EVP) do Mercado Pago. */
const PIX_CHAVE  = "51bb7ee6-4857-4133-b15c-af95917d458c";
const PIX_NOME   = "CAIO SANTOS";   // 11 de 25 caracteres
const PIX_CIDADE = "SAO GONCALO";   // 11 de 15 caracteres, sem acento (Sao Goncalo)
const PIX_TXID   = "***";           // sem identificador específico

/* --- Valores sugeridos ---
   Os botões de R$ 25 / 50 / 100 / 200 ficam no index.html,
   no atributo data-valor de cada <button class="valor-btn">. */

/* --- Lista de doações (alimenta o mural, o gráfico e o resumo) ---
   Edite à mão conforme as doações chegarem.
   Use "Anônimo" para quem não quiser aparecer nem pelo nome.

   PRIVACIDADE: o valor de cada pessoa NUNCA vai para a tela. O site mostra
   apenas (a) a soma de tudo, (b) a quantidade de doadores, (c) os nomes soltos
   num mural sem valor nenhum ao lado e (d) quantas doações caíram em cada faixa
   de valor, sem nome associado. O campo "valor" abaixo serve só para essas
   contas — nada aqui é publicado pessoa por pessoa.

   ATENÇÃO: este arquivo é público. Qualquer pessoa consegue abrir o script.js
   do site e ler a lista com nome e valor juntos. Se isso for um problema, use
   só primeiro nome + inicial ("Ana S.") ou "Anônimo".

   NO FUTURO: dá para trocar esta constante por uma leitura de um Google Sheets
   publicado como CSV, sem mudar mais nada no resto do código. Basta buscar o CSV
   com fetch(), converter cada linha em { nome, valor } e chamar
   renderizarDoacoes(listaConvertida). Exemplo:

     fetch("https://docs.google.com/spreadsheets/d/e/SEU_ID/pub?output=csv")
       .then(r => r.text())
       .then(csv => {
         const linhas = csv.trim().split("\n").slice(1); // pula o cabeçalho
         const dados = linhas.map(l => {
           const [nome, valor] = l.split(",");
           return { nome: nome.trim(), valor: Number(valor) };
         });
         renderizarDoacoes(dados);
       });
*/
const DOACOES = [
  { nome: "Caio",      valor: 2000 },
  { nome: "Maria G",  valor: 100  },
  { nome: "Thiago Cortes",    valor: 300 },
  { nome: "Guilherme Iecker",    valor: 100 },
  { nome: "Marcelo Nogueira ",  valor: 100 },
  { nome: "Jose Pedro", valor: 15 },
  { nome: "Priscila Soares", valor: 60 },
  { nome: "Gabriel Furiati", valor: 25 },
  { nome: "Fernando Alvez", valor: 100 },
  { nome: "Murilo Augusto ", valor: 100 },
  { nome: "Rodrigo Matos", valor: 500 },
  { nome: "Larissa ", valor: 50 },
  { nome: "Erlon", valor: 1000 },
  { nome: "Sandra", valor: 1000 },
  { nome: "Mariana Zampier", valor: 100 },
  { nome: "Noeli", valor: 800 }
];

/* --- Faixas do gráfico anônimo ---
   O gráfico conta QUANTAS doações caíram em cada faixa. Nenhum nome é ligado
   a nenhuma faixa. Edite os limites como quiser (ate = valor máximo da faixa;
   use Infinity na última).

   Se preferir não mostrar gráfico nenhum e deixar só o mural de nomes,
   troque a linha abaixo para: const MOSTRAR_GRAFICO_FAIXAS = false; */
const MOSTRAR_GRAFICO_FAIXAS = true;

const FAIXAS = [
  { rotulo: "Até R$ 25",       ate: 25 },
  { rotulo: "R$ 26 a R$ 50",   ate: 50 },
  { rotulo: "R$ 51 a R$ 100",  ate: 100 },
  { rotulo: "R$ 101 a R$ 200", ate: 200 },
  { rotulo: "Acima de R$ 200", ate: Infinity }
];

/* =========================================================
   Daqui para baixo você normalmente não precisa mexer.
   ========================================================= */

/* ---------- Utilidades de formatação ---------- */

const formatadorBRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2
});

const formatadorBRLInteiro = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0
});

function moeda(valor) {
  return formatadorBRL.format(valor);
}

function moedaCurta(valor) {
  return formatadorBRLInteiro.format(valor);
}

/** Soma os valores de uma lista de doações. */
function somarDoacoes(lista) {
  return lista.reduce((total, d) => total + Number((d && d.valor) || 0), 0);
}

/* Se ARRECADADO ficou como null, o total sai da própria lista de doações. */
const TOTAL_ARRECADADO =
  ARRECADADO === null || ARRECADADO === undefined
    ? somarDoacoes(DOACOES)
    : Number(ARRECADADO);

/* =========================================================
   2. BARRA DE PROGRESSO DA META
   ========================================================= */
function renderizarMeta() {
  const percentualReal = META > 0 ? (TOTAL_ARRECADADO / META) * 100 : 0;
  const percentual = Math.max(0, Math.min(100, percentualReal)); // trava entre 0 e 100

  document.getElementById("valor-arrecadado").textContent = moedaCurta(TOTAL_ARRECADADO);
  document.getElementById("valor-meta").textContent = moedaCurta(META);
  document.getElementById("percentual-meta").textContent =
    percentualReal.toFixed(percentualReal < 10 ? 1 : 0) + "%";

  const barra = document.getElementById("barra-progresso");
  barra.setAttribute("aria-valuenow", percentual.toFixed(0));
  barra.setAttribute(
    "aria-valuetext",
    `${moedaCurta(TOTAL_ARRECADADO)} de ${moedaCurta(META)} (${percentual.toFixed(0)}%)`
  );

  // Pequeno atraso para a transição CSS acontecer na entrada
  requestAnimationFrame(() => {
    document.getElementById("progresso-preenchimento").style.width = percentual + "%";
  });
}

/* =========================================================
   3. GERAÇÃO DO PAYLOAD PIX (BR Code / padrão EMV® do Banco Central)
   =========================================================

   O BR Code é uma sequência de campos no formato TLV:

       ID (2 dígitos) + TAMANHO (2 dígitos) + VALOR

   Exemplo de payload gerado por este código
   (chave "exemplo@dominio.com.br", nome "CAIO SANTOS", cidade "SAO PAULO",
    txid "***", valor R$ 100,00):

     00020126440014br.gov.bcb.pix0122exemplo@dominio.com.br520400005303986
     5406100.005802BR5911CAIO SANTOS6009SAO PAULO62070503***6304F09F

   (na prática é tudo uma linha só, sem espaços e sem quebras;
    os 4 últimos caracteres são o CRC16)
   ========================================================= */

/**
 * Monta um campo no formato EMV: ID + tamanho (2 dígitos) + valor.
 * O tamanho é sempre preenchido com zero à esquerda (ex: 4 -> "04").
 */
function campoEmv(id, valor) {
  const tamanho = String(valor.length).padStart(2, "0");
  return `${id}${tamanho}${valor}`;
}

/**
 * Remove acentos e caracteres fora do ASCII imprimível e corta no tamanho máximo.
 * O padrão EMV não aceita acentuação — "SÃO PAULO" precisa virar "SAO PAULO".
 */
function sanitizarTexto(texto, tamanhoMaximo) {
  return texto
    .normalize("NFD")                     // separa a letra do acento
    .replace(/[\u0300-\u036f]/g, "")      // remove os acentos separados
    .replace(/[^\x20-\x7E]/g, "")         // remove o que sobrou fora do ASCII
    .trim()
    .toUpperCase()
    .slice(0, tamanhoMaximo);
}

/**
 * CRC16-CCITT (variante "FALSE"), exigido pelo Banco Central no campo 63.
 *
 * Como o algoritmo funciona:
 *   1. Começa com um acumulador de 16 bits valendo 0xFFFF.
 *   2. Para cada byte da string, faz XOR do byte (deslocado 8 bits à esquerda)
 *      com o acumulador.
 *   3. Processa os 8 bits desse byte: desloca o acumulador 1 bit à esquerda e,
 *      se o bit que "saiu" (o mais significativo, 0x8000) era 1, faz XOR com o
 *      polinômio 0x1021.
 *   4. Mantém o acumulador em 16 bits (& 0xFFFF) e, no fim, devolve o valor em
 *      hexadecimal maiúsculo com 4 dígitos.
 *
 * Nota: o polinômio correto desta variante é 0x1021 (e não 0x1011). Com 0x1011
 * o checksum sai errado e o app do banco recusa o código.
 *
 * O CRC é calculado por último, sobre TODA a string do payload — incluindo o
 * literal "6304" (id 63 + tamanho 04) que precede o próprio checksum.
 */
function crc16(payload) {
  const polinomio = 0x1021;
  let resultado = 0xFFFF;

  for (let i = 0; i < payload.length; i++) {
    resultado ^= (payload.charCodeAt(i) & 0xFF) << 8;

    for (let bit = 0; bit < 8; bit++) {
      if (resultado & 0x8000) {
        resultado = ((resultado << 1) ^ polinomio) & 0xFFFF;
      } else {
        resultado = (resultado << 1) & 0xFFFF;
      }
    }
  }

  return resultado.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Monta o payload PIX estático completo.
 * @param {number|null} valor - valor em reais. Se for nulo/zero, o campo 54 é omitido
 *                              e o pagador digita o valor no app do banco.
 * @returns {string} a string do BR Code, pronta para virar QR Code / Copia e Cola.
 */
function gerarPayloadPix(valor) {
  const nome   = sanitizarTexto(PIX_NOME, 25);
  const cidade = sanitizarTexto(PIX_CIDADE, 15);
  const txid   = sanitizarTexto(PIX_TXID, 25) || "***";

  // 26 — Merchant Account Information (a "conta" que recebe)
  const contaPix =
    campoEmv("00", "br.gov.bcb.pix") +  // GUI fixo do arranjo PIX
    campoEmv("01", PIX_CHAVE.trim());   // a chave PIX propriamente dita

  // 62 — Additional Data Field Template (carrega o identificador da transação)
  const dadosAdicionais = campoEmv("05", txid);

  let payload =
    campoEmv("00", "01") +              // Payload Format Indicator
    campoEmv("26", contaPix) +          // Merchant Account Information
    campoEmv("52", "0000") +            // Merchant Category Code (sem categoria)
    campoEmv("53", "986");              // Transaction Currency (986 = Real)

  // 54 — Transaction Amount: só entra quando há valor definido.
  // Formato: ponto como separador decimal e sempre 2 casas (ex: "100.00").
  if (valor && Number(valor) > 0) {
    payload += campoEmv("54", Number(valor).toFixed(2));
  }

  payload +=
    campoEmv("58", "BR") +              // Country Code
    campoEmv("59", nome) +              // Merchant Name
    campoEmv("60", cidade) +            // Merchant City
    campoEmv("62", dadosAdicionais);    // Additional Data Field

  // 63 — CRC16: acrescenta "6304" e calcula o checksum sobre tudo o que veio antes.
  payload += "6304";
  return payload + crc16(payload);
}

/* =========================================================
   4. FLUXO DE DOAÇÃO NA TELA
   ========================================================= */

let valorSelecionado = null;

const botoesValor   = document.querySelectorAll(".valor-btn");
const inputOutro    = document.getElementById("input-outro-valor");
const btnGerar      = document.getElementById("btn-gerar-pix");
const btnCopiar     = document.getElementById("btn-copiar");
const areaResultado = document.getElementById("pix-resultado");
const campoPayload  = document.getElementById("pix-payload");
const canvasQr      = document.getElementById("pix-qr-canvas");
const avisoQr       = document.getElementById("pix-qr-fallback");
const erroValor     = document.getElementById("erro-valor");
const statusCopia   = document.getElementById("copia-status");

/** Converte o texto digitado ("75,50", "R$ 75.50") em número. Retorna NaN se não der. */
function lerValorDigitado(texto) {
  const limpo = String(texto)
    .replace(/[^\d,.]/g, "")        // tira "R$", espaços e afins
    .replace(/\.(?=\d{3}\b)/g, "")  // tira ponto de milhar (1.000 -> 1000)
    .replace(",", ".");             // vírgula decimal -> ponto
  return limpo === "" ? NaN : Number(limpo);
}

function mostrarErro(mensagem) {
  erroValor.textContent = mensagem;
  erroValor.hidden = false;
}

function limparErro() {
  erroValor.textContent = "";
  erroValor.hidden = true;
}

function marcarBotaoAtivo(botaoAtivo) {
  botoesValor.forEach((b) => {
    b.setAttribute("aria-pressed", String(b === botaoAtivo));
  });
}

// Clique nos valores sugeridos
botoesValor.forEach((botao) => {
  botao.addEventListener("click", () => {
    valorSelecionado = Number(botao.dataset.valor);
    inputOutro.value = "";
    marcarBotaoAtivo(botao);
    limparErro();
  });
});

// Digitação de "outro valor" desmarca os botões sugeridos
inputOutro.addEventListener("input", () => {
  marcarBotaoAtivo(null);
  const digitado = lerValorDigitado(inputOutro.value);
  valorSelecionado = Number.isFinite(digitado) && digitado > 0 ? digitado : null;
  limparErro();
});

// Enter no campo de valor já gera o PIX (navegação por teclado)
inputOutro.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter") {
    evento.preventDefault();
    btnGerar.click();
  }
});

btnGerar.addEventListener("click", () => {
  // Se a pessoa digitou algo, o campo "outro valor" tem prioridade
  if (inputOutro.value.trim() !== "") {
    const digitado = lerValorDigitado(inputOutro.value);
    if (!Number.isFinite(digitado) || digitado <= 0) {
      mostrarErro("Digite um valor válido, por exemplo 75,50.");
      inputOutro.focus();
      return;
    }
    valorSelecionado = digitado;
  }

  if (!valorSelecionado || valorSelecionado <= 0) {
    mostrarErro("Escolha um valor sugerido ou digite quanto você quer doar.");
    inputOutro.focus();
    return;
  }

  limparErro();
  gerarEExibirPix(Math.round(valorSelecionado * 100) / 100); // arredonda em centavos
});

function gerarEExibirPix(valor) {
  const payload = gerarPayloadPix(valor);

  document.getElementById("pix-valor-texto").textContent = moeda(valor);
  campoPayload.value = payload;

  areaResultado.hidden = false;
  statusCopia.textContent = "";

  // Renderiza o QR Code a partir do payload (regenerado a cada mudança de valor)
  if (typeof QRCode !== "undefined" && QRCode.toCanvas) {
    QRCode.toCanvas(
      canvasQr,
      payload,
      {
        width: 260,
        margin: 1,
        errorCorrectionLevel: "M",
        color: { dark: "#0e2a22", light: "#ffffff" }
      },
      (erro) => {
        // Em caso de erro, esconde o canvas — senão fica um retângulo branco
        // vazio na tela — e mostra o aviso apontando para o Copia e Cola.
        if (erro) {
          console.error("Falha ao gerar o QR Code:", erro);
          canvasQr.hidden = true;
          avisoQr.hidden = false;
        } else {
          canvasQr.hidden = false;
          avisoQr.hidden = true;
        }
      }
    );
  } else {
    // A biblioteca do CDN não carregou (offline, bloqueio de rede...).
    // O código Copia e Cola continua funcionando normalmente.
    canvasQr.hidden = true;
    avisoQr.hidden = false;
  }

  areaResultado.focus();
  areaResultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Botão "Copiar código"
btnCopiar.addEventListener("click", async () => {
  const texto = campoPayload.value;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
    } else {
      // Alternativa para file:// e navegadores antigos
      campoPayload.select();
      document.execCommand("copy");
    }
    statusCopia.textContent = "Código copiado! Agora é só colar no app do seu banco.";
  } catch (erro) {
    campoPayload.select();
    statusCopia.textContent = "Não consegui copiar automaticamente. O código já está selecionado — use Ctrl+C (ou toque e segure).";
  }
});

/* =========================================================
   5. QUEM JÁ AJUDOU (totais + mural de nomes + gráfico anônimo)

   Regra desta seção: nome e valor nunca aparecem juntos.
   - o mural mostra só os nomes;
   - o gráfico mostra só quantas doações caíram em cada faixa;
   - os valores individuais ficam apenas na constante DOACOES, no código.
   ========================================================= */

let graficoDoacoes = null;

function renderizarDoacoes(lista) {
  const dados = lista.filter((d) => d && d.nome);

  // --- Totais ---
  document.getElementById("total-doadores").textContent = dados.length;
  document.getElementById("total-doado").textContent = moedaCurta(somarDoacoes(dados));

  // --- Mural de nomes (sem valor nenhum ao lado) ---
  // Ordem alfabética de propósito: se ficasse ordenado por valor, daria para
  // deduzir quem doou mais. Nomes repetidos (vários "Anônimo") viram uma
  // etiqueta só, então o mural pode ter menos itens do que o total de doações.
  const mural = document.getElementById("mural-doadores");
  mural.innerHTML = "";

  if (dados.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "mural__vazio";
    vazio.textContent = "Seja a primeira pessoa a ajudar a Lorena.";
    mural.appendChild(vazio);
  } else {
    const nomes = [...new Set(dados.map((d) => String(d.nome).trim()))]
      .sort((a, b) => a.localeCompare(b, "pt-BR"));

    nomes.forEach((nome) => {
      const item = document.createElement("li");
      item.className = "mural__nome";
      item.textContent = nome;
      mural.appendChild(item);
    });
  }

  // --- Contagem por faixa de valor (anônima) ---
  const contagem = FAIXAS.map(() => 0);
  dados.forEach((d) => {
    const valor = Number(d.valor || 0);
    const indice = FAIXAS.findIndex((faixa) => valor <= faixa.ate);
    if (indice >= 0) contagem[indice]++;
  });

  // Só mostra as faixas que têm pelo menos uma doação
  const faixasVisiveis = FAIXAS
    .map((faixa, i) => ({ rotulo: faixa.rotulo, total: contagem[i] }))
    .filter((f) => f.total > 0);

  // Tabela em texto (acessibilidade e fallback caso o Chart.js não carregue)
  const corpoTabela = document.getElementById("tabela-doacoes");
  corpoTabela.innerHTML = "";
  faixasVisiveis.forEach((f) => {
    const linha = document.createElement("tr");
    const celulaFaixa = document.createElement("th");
    celulaFaixa.scope = "row";
    const celulaTotal = document.createElement("td");
    celulaFaixa.textContent = f.rotulo;
    celulaTotal.textContent = f.total === 1 ? "1 doação" : `${f.total} doações`;
    linha.append(celulaFaixa, celulaTotal);
    corpoTabela.appendChild(linha);
  });

  const canvas = document.getElementById("grafico-doacoes");
  const caixa = document.getElementById("caixa-grafico");
  const tituloFaixas = document.getElementById("titulo-faixas");
  const detalhesFaixas = document.getElementById("detalhes-faixas");

  // Desligado na configuração, ou sem dados suficientes: esconde o bloco inteiro.
  // Com uma ou duas doações só, o gráfico praticamente entregaria o valor de cada
  // uma, então nem chega a ser desenhado.
  if (!MOSTRAR_GRAFICO_FAIXAS || dados.length < 3) {
    tituloFaixas.hidden = true;
    caixa.hidden = true;
    detalhesFaixas.hidden = true;
    return;
  }

  tituloFaixas.hidden = false;
  caixa.hidden = false;
  detalhesFaixas.hidden = false;

  if (typeof Chart === "undefined") {
    canvas.hidden = true;        // sem a lib, fica só a tabela em texto
    detalhesFaixas.open = true;
    return;
  }

  // Altura proporcional à quantidade de barras, para não espremer no celular
  caixa.style.height = Math.max(200, faixasVisiveis.length * 46 + 60) + "px";

  if (graficoDoacoes) graficoDoacoes.destroy();

  graficoDoacoes = new Chart(canvas, {
    type: "bar",
    data: {
      labels: faixasVisiveis.map((f) => f.rotulo),
      datasets: [{
        label: "Doações",
        data: faixasVisiveis.map((f) => f.total),
        backgroundColor: "rgba(31, 138, 99, .85)",   // verde esmeralda
        borderColor: "#d4af37",                       // borda dourada
        borderWidth: 1.5,
        borderRadius: 6,
        maxBarThickness: 30
      }]
    },
    options: {
      indexAxis: "y",                 // barras horizontais
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (c) => (c.parsed.x === 1 ? "1 doação" : `${c.parsed.x} doações`)
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            color: "#cbd8cd",
            precision: 0,             // só números inteiros (é contagem)
            stepSize: 1
          },
          grid: { color: "rgba(232, 221, 196, .12)" },
          title: { display: true, text: "quantidade de doações", color: "#cbd8cd" }
        },
        y: {
          ticks: { color: "#e8ddc4", font: { size: 13 } },
          grid: { display: false }
        }
      }
    }
  });
}

/* =========================================================
   INICIALIZAÇÃO
   ========================================================= */
renderizarMeta();
renderizarDoacoes(DOACOES);