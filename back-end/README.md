# Loja Atlética CAASO — API

API construída com NestJS, TypeScript e Prisma/PostgreSQL, com pedidos e pagamentos via Checkout Integrado da InfinitePay.

Para entender as responsabilidades do código, as transições de pagamento e os testes, consulte o [guia de manutenção](docs/manutencao.md). Os serviços, DTOs e modelos Prisma também possuem comentários junto às regras que implementam.

## Requisitos

- Node.js 22.12 ou superior (ou 24 LTS).
- pnpm, usando o workspace e o `pnpm-lock.yaml` da raiz do repositório.
- PostgreSQL.

## Configuração local

Execute os comandos a partir de `back-end/`. Após copiar `.env.example`, ajuste a conexão com um banco PostgreSQL existente antes de aplicar as migrations.

```bash
pnpm install --frozen-lockfile
cp .env.example .env
pnpm prisma:generate
pnpm prisma:deploy
# Somente em um banco de desenvolvimento sem pedidos:
pnpm prisma:seed
```

`PORT` define a porta HTTP. `CORS_ORIGIN` recebe uma ou mais origens permitidas, separadas por vírgula. Inclua protocolo e domínio, por exemplo `http://localhost:5173`. As variáveis são validadas na inicialização; não versione o arquivo `.env`.

`DATABASE_URL` deve apontar para PostgreSQL. A migration inicial de produtos continha `DATETIME` de SQLite e foi corrigida para `TIMESTAMP(3)`; `price` passa a usar `DOUBLE PRECISION`, correspondente ao `Float` do schema. As migrations são destinadas a um banco PostgreSQL. Se houver um banco antigo SQLite ou um histórico de migrations já aplicado com alterações manuais, reconcilie esse histórico antes do deploy; não faça reset de um banco com dados.

| Variável | Padrão / comportamento |
| --- | --- |
| `PORT` | `3000`; inteiro entre 1 e 65535 |
| `CORS_ORIGIN` | `http://localhost:5173`; origens HTTP(S) explícitas, sem `*` ou entradas vazias |
| `DATABASE_URL` | Sem padrão; necessária para pedidos e para habilitar pagamentos |
| `TEST_DATABASE_URL` | Opcional, exclusiva da suíte de persistência; use um banco de teste já migrado |

O cliente do banco é criado no primeiro acesso. Sem `DATABASE_URL` e com a integração de pagamento desabilitada, a rota raiz funciona, mas operações de persistência retornam 503. A validação de configuração não testa conectividade com o banco nem validade das credenciais no provedor.

## Executar

```bash
# desenvolvimento com recarga automática
pnpm start:dev

# compilar e iniciar em produção
pnpm build
pnpm start:prod
```

O endpoint inicial `GET /` retorna uma mensagem simples de confirmação.

## Comportamento HTTP global

- CORS permite somente as origens listadas em `CORS_ORIGIN` e aceita credenciais.
- `ValidationPipe` transforma valores para os tipos dos DTOs e rejeita payloads com propriedades extras. O webhook tem um pipe próprio que remove campos extras e não faz conversão implícita.
- `HttpExceptionFilter` padroniza respostas de erro com `statusCode`, `message`, `path` e `timestamp`. Erros inesperados retornam mensagem genérica, sem detalhes internos.

Para validar payloads, crie DTOs com decorators do `class-validator` e use-os nos parâmetros dos controllers. A configuração global já está ligada.

Exemplo do formato de erro (a mensagem também pode ser uma lista de erros de validação):

```json
{
  "statusCode": 404,
  "message": "Order not found",
  "path": "/orders/19177ef5-df0a-44ab-93cc-cb21c6990234",
  "timestamp": "2026-11-11T12:00:00.000Z"
}
```

## Referência das rotas

As rotas não possuem prefixo global nem autenticação nesta implementação.

| Método e rota | Entrada | Resposta de sucesso |
| --- | --- | --- |
| `GET /` | Sem corpo | 200, texto `Hello World!`; não testa dependências |
| `POST /orders` | JSON com `items` | 201, pedido criado com itens |
| `GET /orders/:id` | UUID do pedido | 200, pedido com itens e `payment` (ou `null`) |
| `POST /orders/:id/payments` | UUID do pedido; sem corpo necessário | 200, registro do pagamento |
| `POST /payments/webhooks/infinitepay` | JSON do provedor | 200, `{ "success": true }` após confirmação |

Em `POST /orders`, `items` deve ter de 1 a 100 entradas, cada uma com `productId` (string não vazia de até 128 caracteres) e `quantity` (inteiro de 1 a 999). Produtos repetidos são rejeitados. O total deve estar entre 100 e 2.147.483.647 centavos. Produto inexistente retorna 404; dados inválidos retornam 400. Os IDs de produtos vêm do catálogo no banco: não há rota pública de catálogo implementada neste backend.

`POST /orders` retorna `id`, `status`, `totalCents`, `paidAt`, `createdAt`, `updatedAt` e `items`. Cada item contém `id`, `orderId`, `productId`, `description`, `quantity` e `unitPriceCents`. `GET /orders/:id` acrescenta `payment`, com os campos do [modelo Payment](prisma/schema.prisma). Datas são serializadas em ISO 8601; campos ainda não preenchidos retornam `null`.

Exemplo de criação usando um ID existente no banco:

```bash
curl -X POST http://localhost:3000/orders \
  -H 'Content-Type: application/json' \
  -d '{"items":[{"productId":"substitua-pelo-id-do-produto","quantity":2}]}'
```

## Comandos úteis

```bash
pnpm lint
pnpm test
pnpm test:e2e
```

## Estrutura

```text
src/
  database/             cliente Prisma e encerramento de conexões
  orders/               pedidos com preços congelados em centavos
  payments/             cliente InfinitePay, pagamentos e webhook
  common/filters/       filtro global de exceções HTTP
  app.module.ts         composição dos módulos da aplicação
  main.ts               bootstrap, CORS e políticas globais
```

## Configurar InfinitePay

Habilite o Checkout Integrado na conta InfinitePay e configure:

| Variável                   | Uso                                                              |
| -------------------------- | ---------------------------------------------------------------- |
| `INFINITEPAY_HANDLE`       | InfiniteTag da loja, sem `$`                                     |
| `INFINITEPAY_API_KEY`      | Chave secreta enviada pelo servidor no header `X-Api-Key`        |
| `INFINITEPAY_WEBHOOK_URL`  | URL HTTPS pública terminando em `/payments/webhooks/infinitepay` |
| `INFINITEPAY_REDIRECT_URL` | Página HTTPS de retorno do frontend; opcional                    |
| `INFINITEPAY_TIMEOUT_MS`   | Timeout da API, padrão 5000 ms; entre 100 e 30000 ms             |

Handle, chave e webhook devem ser preenchidos juntos. Sem configuração, a aplicação inicia e a criação de pagamentos retorna 503. Configuração parcial ou inválida impede a inicialização. A chave é obrigatória nesta integração para habilitar `single_payment` e explicitamente oferecer PIX e cartão.

Preencher somente `INFINITEPAY_REDIRECT_URL` também é tratado como configuração parcial. URLs de webhook e retorno devem usar HTTPS, sem credenciais embutidas ou fragmento (`#`).

O endpoint usado é `https://api.checkout.infinitepay.io`. O checkout é hospedado pela InfinitePay: o comprador escolhe PIX ou cartão de crédito e fornece os dados de pagamento lá. A API pública não fornece QR Code/copia e cola diretamente nem tokenização de cartão. O cartão permanece disponível mesmo quando PIX está habilitado. Consulte a [documentação oficial](https://www.infinitepay.io/checkout-documentacao) e o [guia de integração](https://ajuda.infinitepay.io/pt-BR/articles/10766888-como-usar-o-checkout-integrado-da-infinitepay).

## Fluxo de compra

1. Crie um pedido com produtos existentes no catálogo. Preços e total são calculados pelo servidor e congelados nos itens do pedido:

   ```http
   POST /orders
   Content-Type: application/json

   { "items": [{ "productId": "id-do-produto", "quantity": 2 }] }
   ```

   Retorna 201 com `id`, `status: "PENDING"`, `totalCents` e `items`. Não envie preços ou status. O catálogo existente usa reais em `Product.price`; pedidos e pagamentos usam centavos inteiros. O total mínimo é R$ 1,00. Esta base não reserva nem baixa estoque.

2. Crie o pagamento associado ao pedido:

   ```http
   POST /orders/<id>/payments
   ```

   Retorna 200 com o pagamento, incluindo `orderId`, `amountCents`, `status` e `checkoutUrl`. Redirecione o navegador para `checkoutUrl`. Repetir a chamada reutiliza o link pendente. Pedidos pagos ou cancelados retornam 409. Há um pagamento por pedido; o link permite uma única compra aprovada.

3. Após o pagamento, a InfinitePay chama o webhook. O backend verifica a transação e atualiza pagamento e pedido para `PAID` na mesma transação de banco.

4. Consulte `GET /orders/<id>` para obter o status e os dados do pagamento. A página de retorno do frontend deve consultar esse endpoint: chegar à `redirect_url` não é prova de pagamento.

O backend atual não possui autenticação. Esses endpoints atendem a um fluxo de visitante, com UUID aleatório do pedido funcionando como identificador de acesso. Não há listagem pública de pedidos nem dados pessoais do comprador nesses registros; não exponha os IDs a terceiros. Caso seja adicionada autenticação, associe pedidos ao usuário e valide sua titularidade.

## Webhook e validação

```http
POST /payments/webhooks/infinitepay
Content-Type: application/json

{
  "invoice_slug": "codigo-da-fatura",
  "amount": 9980,
  "paid_amount": 10000,
  "installments": 2,
  "capture_method": "credit_card",
  "transaction_nsu": "id-da-transacao",
  "order_nsu": "uuid-do-pedido"
}
```

`capture_method` aceita `pix` e `credit_card`. Campos adicionais do provedor, como `items` e `receipt_url`, são aceitos, mas não são persistidos. Campos obrigatórios são validados sem coerção de tipos.

A InfinitePay não documenta assinatura para esse webhook. A validação faz uma chamada servidor a servidor a `/payment_check`, passando a conta configurada, `order_nsu`, `transaction_nsu` e `invoice_slug` como `slug`. Somente `success: true`, `paid: true` e `amount` igual ao total salvo autorizam a atualização. Método, parcelas e valor pago são obtidos dessa consulta, não do aviso recebido. `paid_amount` pode diferir de `amount` por taxas ou descontos.

O webhook responde 200 com `{ "success": true }` após o commit, inclusive em reentregas da mesma transação. Identificadores de transação são únicos no banco. Notificações inválidas ou não confirmadas retornam 400; pagamento desconhecido, 404; conflitos, 409; falha/timeout no provedor, 503. Respostas fora de 2xx permitem reentrega pela InfinitePay. Não há fila: a confirmação é síncrona, limitada pelo timeout configurado. O `webhook_url` simples assina notificações de pagamento aprovado; estornos e cancelamentos automáticos não fazem parte deste fluxo.

## Falhas na criação do checkout

- `CREATING`: a criação está em andamento. Uma solicitação concorrente recebe 409.
- `PENDING`: link salvo, aguardando pagamento; chamadas repetidas devolvem o mesmo link.
- `CREATION_FAILED`: o provedor rejeitou explicitamente a solicitação. Após corrigir a causa, repetir o POST tenta criar novamente no mesmo registro.
- `CREATION_UNKNOWN`: timeout, erro de rede/5xx ou resposta inválida. O provedor pode ter criado o link; o backend retorna 409 em novas tentativas para evitar cobranças duplicadas.
- `PAID`: confirmação persistida com meio de pagamento, NSU, fatura, parcelas, valor pago e data.

Um processo interrompido pode deixar o pagamento em `CREATING`. Nesse caso, ou em `CREATION_UNKNOWN`, consulte a conta InfinitePay pelo `order_nsu` antes de qualquer nova tentativa. Se existir link, recupere-o e reconcilie `checkoutUrl`/`PENDING` no registro. Se o provedor confirmar que não criou cobrança, ajuste o registro para `CREATION_FAILED` e repita o POST. Se houve pagamento, reentregue o webhook com os identificadores reais; a confirmação ainda será verificada pela API. Não há repetição automática de requisições de criação com resultado desconhecido.

## Testes

Os testes unitários e HTTP usam respostas simuladas da InfinitePay e não criam cobranças reais. Para executar também os testes de persistência, use um banco de teste dedicado:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/lojinha_test" pnpm prisma:deploy
TEST_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/lojinha_test" pnpm test:e2e
```

Essa suíte verifica gravação de PIX/cartão, rollback, unicidade de transações, chamadas simultâneas e webhook recebido durante a criação do checkout. Sem `TEST_DATABASE_URL`, apenas os testes de persistência são pulados. Não use um banco de produção para testes. A InfinitePay não oferece sandbox; a validação ponta a ponta com a conta exige uma compra real de baixo valor, feita separadamente.
