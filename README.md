# Vaquinha de Lorena

Landing page estática (single-page) da campanha para ajudar a Lorena nos primeiros meses
da universidade em Angers, na França.

100% front-end: HTML, CSS e JavaScript puro. Sem backend, sem banco de dados, sem build,
sem `npm install`. Funciona abrindo o `index.html` direto no navegador e também no GitHub Pages.

## Arquivos

```
index.html      estrutura e textos da página
style.css       estilos (tema egípcio em tons de verde + dourado)
script.js       meta, geração do PIX (QR Code + Copia e Cola) e gráfico de doações
img/            imagens da página
README.md       este arquivo
```

Bibliotecas usadas, todas via CDN (nada é instalado):

- [qrcode 1.5.1](https://github.com/soldair/node-qrcode) — desenha o QR Code
- [Chart.js 4](https://www.chartjs.org/) — gráfico de doações

> Sobre a versão do `qrcode`: use **1.5.1**, não a 1.5.3. O pacote 1.5.3 não publica
> a pasta `build/` no npm, então o endereço `.../qrcode@1.5.3/build/qrcode.min.js`
> retorna 404 e o QR Code simplesmente não aparece. O arquivo usado aqui
> (`qrcode@1.5.1/build/qrcode.js`) já vem minificado e expõe o `QRCode.toCanvas`.
- Google Fonts: **Cinzel** (títulos) e **Inter** (corpo)

## Imagens

Coloque estes dois arquivos dentro da pasta `img/`:

| Arquivo                | O que é                     | Sugestão                          |
| ---------------------- | --------------------------- | --------------------------------- |
| `img/lorena.jpg`       | Foto da Lorena              | vertical (3:4), a partir de 600px de largura |
| `img/organizador.jpg`  | Sua foto (Caio)             | quadrada, a partir de 400×400px   |

O QR Code **não é um arquivo de imagem** — ele é gerado por código, na hora, já com o
valor que o doador escolher.

## Como editar os valores e textos

Tudo o que muda com frequência está no topo do `script.js`, no bloco `CONFIGURAÇÃO`.

### Meta e valor arrecadado

```js
const META       = 20000;   // meta total, em reais
const ARRECADADO = 3500;    // quanto já entrou
```

A barra de progresso e o percentual se ajustam sozinhos.

### Lista de doações

```js
const DOACOES = [
  { nome: "Ana",     valor: 100 },
  { nome: "Anônimo", valor: 50  },
];
```

Use `"Anônimo"` para quem não quiser aparecer nem pelo nome.

**O valor de cada pessoa nunca aparece no site.** A partir dessa lista a página mostra
só quatro coisas:

1. a quantidade de doações;
2. a soma total;
3. um mural com os nomes soltos, em ordem alfabética, sem valor ao lado
   (nomes repetidos viram um item só);
4. um gráfico anônimo de quantas doações caíram em cada faixa de valor,
   sem nome associado a faixa nenhuma.

O campo `valor` serve apenas para essas contas — ele fica no código, não na tela.

Para mexer nas faixas do gráfico, ou desligar o gráfico e deixar só o mural de nomes:

```js
const MOSTRAR_GRAFICO_FAIXAS = true;   // false = só o mural, sem gráfico

const FAIXAS = [
  { rotulo: "Até R$ 25",       ate: 25 },
  { rotulo: "R$ 26 a R$ 50",   ate: 50 },
  // ... a última faixa usa ate: Infinity
];
```

Com menos de 3 doações na lista o gráfico se esconde sozinho: com uma ou duas, as
barras praticamente entregariam quanto cada pessoa deu.

### Valores sugeridos dos botões

Ficam no `index.html`, na seção "Como doar", no atributo `data-valor`:

```html
<button type="button" class="valor-btn" data-valor="50" aria-pressed="false">R$ 50</button>
```

### Textos

Todos os textos (história da Lorena, organizador, rodapé) estão direto no `index.html`,
nas seções comentadas.

### Cores

No topo do `style.css`, no bloco `:root`, estão todas as cores do tema
(verdes, dourado, areia). Mudar uma variável ali muda o site inteiro.

## Como preencher os dados da conta PIX

No topo do `script.js`:

```js
const PIX_CHAVE  = "cole-a-chave-pix-aqui";  // e-mail, CPF (só números),
                                             // telefone (+5511999999999) ou chave aleatória
const PIX_NOME   = "NOME DO RECEBEDOR";      // máx. 25 caracteres, sem acento
const PIX_CIDADE = "CIDADE";                 // máx. 15 caracteres, sem acento
const PIX_TXID   = "***";                    // identificador; "***" se não houver
```

Regras do padrão do Banco Central:

- **Nome**: até 25 caracteres, sem acento. O código já remove acentos e corta o excesso,
  mas é melhor escrever certo desde o começo (`CAIO SANTOS`, não `Caio de Souza Santos`).
- **Cidade**: até 15 caracteres, sem acento (`SAO PAULO`).
- **Chave**: exatamente como ela aparece no app do banco. Telefone vai com `+55`,
  CPF vai só com números.

Enquanto essas constantes estiverem com os valores de exemplo, o QR Code **não funciona** —
o app do banco vai recusar.

## Como testar o QR Code no app do banco

Não confie no código sem testar. Antes de divulgar a página:

1. Preencha `PIX_CHAVE`, `PIX_NOME` e `PIX_CIDADE` com os dados reais.
2. Abra o site, escolha um valor pequeno (R$ 1, por exemplo, no campo "outro valor")
   e clique em **Gerar PIX**.
3. Abra o app do banco em outro celular e leia o QR Code (ou copie o código
   Copia e Cola e cole em **PIX > Pix Copia e Cola**).
4. Confira na tela do banco se aparecem **o nome do recebedor certo** e **o valor certo**.
5. Se aparecer "QR Code inválido", revise a chave e o nome/cidade (acento ou tamanho
   costumam ser o problema).
6. Repita com um valor diferente para conferir que o valor realmente muda no QR.

Detalhe técnico: o campo `63` do BR Code é um **CRC16-CCITT** (polinômio `0x1021`,
valor inicial `0xFFFF`) calculado sobre toda a string, incluindo o literal `6304`.
A implementação está comentada no `script.js` e bate com o vetor de teste padrão
(`"123456789"` → `29B1`).

## Segurança

O site não processa pagamentos, não pede cartão, senha, CPF do doador nem qualquer dado
bancário. O código PIX é montado inteiramente no navegador de quem acessa, e o pagamento
acontece dentro do app do banco do doador. Nada é enviado para servidor nenhum — não há
servidor.

Não coloque dados sensíveis no repositório. A chave PIX fica visível no código-fonte
(é público), então use uma chave que você não se importe em divulgar — ela é a mesma que
apareceria em qualquer QR Code impresso.

## Como publicar no GitHub Pages

1. Faça o commit e o push dos arquivos para o repositório no GitHub.
2. No repositório, vá em **Settings > Pages**.
3. Em **Source**, escolha **Deploy from a branch**.
4. Selecione a branch (`main`, por exemplo) e a pasta `/ (root)`. Clique em **Save**.
5. Em um ou dois minutos o site fica no ar em
   `https://<seu-usuario>.github.io/<nome-do-repositorio>/`.

Como todos os caminhos do projeto são relativos (`style.css`, `script.js`, `img/lorena.jpg`),
não é preciso ajustar nada para o subdiretório do GitHub Pages.

## Opcional: conectar um Google Sheets depois

Hoje a lista de doações é a constante `DOACOES` no `script.js`. Para atualizar sem mexer
no código, dá para ler uma planilha publicada como CSV:

1. Crie uma planilha com duas colunas: `nome` e `valor` (a primeira linha é o cabeçalho).
2. **Arquivo > Compartilhar > Publicar na web**, escolha a aba e o formato **CSV**.
   Copie o link gerado.
3. No fim do `script.js`, troque a chamada `renderizarDoacoes(DOACOES);` por:

```js
fetch("https://docs.google.com/spreadsheets/d/e/SEU_ID/pub?output=csv")
  .then(r => r.text())
  .then(csv => {
    const linhas = csv.trim().split("\n").slice(1); // pula o cabeçalho
    const dados = linhas.map(l => {
      const [nome, valor] = l.split(",");
      return { nome: nome.trim(), valor: Number(valor) };
    });
    renderizarDoacoes(dados);
  })
  .catch(() => renderizarDoacoes(DOACOES)); // se a planilha falhar, usa a lista local
```

Nada mais muda: o gráfico, o total de doadores e a soma continuam funcionando igual.
Esse mesmo comentário está no `script.js`, junto da constante `DOACOES`.
