# Guia de manutenção

Este guia descreve o comportamento implementado no backend. Para instalação, variáveis de ambiente, exemplos HTTP e reconciliação de cobranças, veja o [README](../README.md).

## Organização do código

| Arquivo ou diretório | Responsabilidade |
| --- | --- |
| [`src/main.ts`](../src/main.ts) | Inicializa o Nest, CORS, validação global, filtro de erros e encerramento |
| [`src/app.module.ts`](../src/app.module.ts) | Valida o ambiente e compõe os módulos |
| [`src/database/prisma.service.ts`](../src/database/prisma.service.ts) | Cria o cliente PostgreSQL sob demanda e encerra conexões |
| [`src/orders/`](../src/orders/) | Valida entradas HTTP e cria/consulta pedidos |
| [`src/payments/`](../src/payments/) | Cria checkouts e confirma pagamentos por consulta ao provedor |
| [`prisma/schema.prisma`](../prisma/schema.prisma) | Define entidades, relações, estados e restrições de unicidade |
| [`prisma.config.ts`](../prisma.config.ts) | Configura conexão, migrations e seed da CLI Prisma |

Controllers recebem entradas e delegam aos serviços. DTOs validam o formato; serviços validam regras que dependem do catálogo, pedido, pagamento ou provedor. O cliente InfinitePay concentra HTTP, autenticação externa, timeout e validação das respostas.

O cliente Prisma é gerado em `src/generated/prisma` com `pnpm prisma:generate`; não edite esses arquivos. Os imports locais usam `.js` porque o projeto compila TypeScript para módulos ESM com resolução `NodeNext`.

## Pedidos e dinheiro

`OrdersService.create` rejeita produtos duplicados, lê o catálogo e cria pedido e itens na mesma transação. O comprador informa apenas produtos e quantidades. O nome do produto é copiado para `OrderItem.description` e o preço é convertido com `Math.round(product.price * 100)`.

`Product.price` usa reais em ponto flutuante. `Order.totalCents`, `OrderItem.unitPriceCents`, `Payment.amountCents` e `Payment.paidAmountCents` usam centavos inteiros. Por exemplo, duas unidades de R$ 49,90 geram preço unitário de 4990 e total de 9980. Alterações posteriores no catálogo não recalculam o pedido.

O preço convertido deve ser positivo e inteiro seguro. O total precisa estar entre 100 e 2.147.483.647 centavos, limite do `Int` usado no banco. O fluxo atual não verifica disponibilidade, reserva ou baixa `Product.stock`.

`User` ainda não participa do fluxo de compra. Os pedidos não têm titular autenticado. `OrderStatus.CANCELED` existe para representar cancelamento, mas não há endpoint que realize essa operação.

## Criação e estados do pagamento

`PaymentsService.create` exige pedido `PENDING` e confere se o total salvo corresponde aos itens. O checkout usa esses itens congelados e recebe o UUID do pedido como `order_nsu`.

| Estado | Significado | Comportamento de um novo POST de pagamento |
| --- | --- | --- |
| Sem registro | Ainda não há tentativa | Cria registro em `CREATING` e chama o provedor |
| `CREATING` | Solicitação em andamento ou interrompida | 409; exige aguardar ou reconciliar |
| `PENDING` | Link salvo, aguardando confirmação | Retorna o mesmo registro se houver `checkoutUrl` |
| `CREATION_FAILED` | Provedor rejeitou explicitamente a solicitação | Tenta assumir o registro e criar novamente |
| `CREATION_UNKNOWN` | Resultado da criação não pôde ser determinado | 409; exige reconciliação |
| `PAID` | Confirmação persistida | 409; não gera outra cobrança |

A restrição única de `Payment.orderId` garante um registro por pedido. Na primeira criação concorrente, a violação de unicidade (`P2002`) leva à leitura do registro existente. Nas novas tentativas após rejeição, um `updateMany` condicionado ao estado `CREATION_FAILED` permite que apenas uma requisição passe a `CREATING`.

A chamada ao provedor ocorre fora de uma transação de banco. Ao receber a URL, o serviço só muda `CREATING` para `PENDING`. Se um webhook já confirmou o pagamento, a atualização não sobrescreve `PAID`; nessa corrida, o pagamento retornado pode estar pago e sem `checkoutUrl`.

O cliente classifica HTTP 400, 401, 403, 404 e 422 como rejeições definitivas. Outros erros HTTP, falhas de rede, timeout ou respostas inválidas são ambíguos: um link pode ter sido criado antes da falha. Não há repetição automática. Um erro ao salvar a URL também pode deixar o registro em `CREATING`; siga a reconciliação descrita no README.

## Confirmação pelo webhook

1. `InfinitePayWebhookPipe` valida os campos obrigatórios, remove extras e rejeita valores monetários enviados como strings ou booleanos. O parâmetro `unknown` no controller evita a conversão global do corpo para esse DTO.
2. O serviço busca o pagamento por `order_nsu` e rejeita pedido cancelado.
3. `InfinitePayClient.checkPayment` consulta o provedor com conta, pedido, NSU da transação e slug da fatura.
4. A resposta precisa ter `success: true`, `paid: true` e valor esperado igual tanto ao pagamento quanto ao pedido. Método, parcelas e valor pago vêm dessa resposta verificada.
5. Uma transação de banco grava pagamento e pedido como `PAID`, com a mesma data local. A atualização do pedido exige que ele continue `PENDING` e mantenha o total verificado; um conflito desfaz as duas gravações.

Reentregas passam novamente pela consulta externa. Se o pagamento já estiver pago, apenas a mesma combinação de `transactionNsu` e `invoiceSlug` é aceita, preservando `paidAt`. A unicidade de `transactionNsu` impede confirmar dois pedidos com a mesma transação. O retorno `{ "success": true }` só acontece após a transação de banco concluir.

`amountCents` representa o total esperado. `paidAmountCents` registra o valor efetivamente pago informado na consulta e não precisa ser igual ao esperado. O retorno do navegador para `redirect_url` não confirma a compra; o frontend consulta `GET /orders/:id`.

## Validação e erros

A configuração é validada antes de o servidor começar a escutar. A validação verifica formato e completude, sem testar conectividade ou consultar credenciais no provedor. `PrismaService` adia a criação do cliente até o primeiro uso; o encerramento do Nest desconecta o cliente existente.

O pipe global rejeita campos adicionais nos DTOs da API e habilita conversão implícita. O webhook mantém seu pipe separado para aceitar extensões do payload externo sem relaxar a validação dos pedidos.

`HttpExceptionFilter` preserva status e mensagens de exceções HTTP. Falhas inesperadas são registradas no log e retornam 500 com mensagem genérica. `InfinitePayError` retorna 503 sem incluir corpo da resposta externa ou credenciais. Falhas de banco não tratadas especificamente também seguem o caminho genérico de erro.

## Banco e seed

- `pnpm prisma:generate`: atualiza o cliente após mudanças no schema.
- `pnpm prisma:migrate`: cria/aplica migrations durante desenvolvimento.
- `pnpm prisma:deploy`: aplica migrations existentes no banco configurado.
- `pnpm prisma:seed`: mantém usuários por e-mail e substitui todo o catálogo com dados fictícios.

O seed não é uma carga incremental de produtos: apaga o catálogo antes de recriá-lo, gera novos IDs e não envolve todas as operações em uma transação. Execute apenas em banco de desenvolvimento sem pedidos. As relações com `onDelete: Restrict` impedem excluir produtos/pedidos referenciados por itens e pedidos referenciados por pagamentos.

## Verificação das alterações

| Comando | Escopo |
| --- | --- |
| `pnpm lint` | Análise estática de `src/` e `test/` |
| `pnpm test` | Testes unitários de pedidos, pagamentos, cliente HTTP e configuração |
| `pnpm test:e2e` | Rotas HTTP e persistência opcional em PostgreSQL |
| `pnpm build` | Geração do Prisma e compilação Nest/TypeScript |

Os testes unitários simulam banco/provedor para verificar regras de cálculo, reutilização de links, estados de falha, confirmação e validação das respostas externas. Os testes HTTP substituem serviços para exercitar rotas, DTOs e o formato de erro.

`test/payments.database.e2e-spec.ts` usa banco real apenas quando `TEST_DATABASE_URL` está definida. Essa suíte testa rollback, unicidade, concorrência e webhook antecipado, com o cliente de pagamento simulado. A preparação cria um produto próprio e a limpeza remove os registros criados pela suíte. Aplique as migrations previamente em um banco dedicado conforme o README. Sem a variável, esses testes são pulados.

Ao modificar o fluxo de pagamentos, preserve a confirmação externa, as restrições únicas e os filtros de estado nas atualizações; os testes de persistência são os que verificam essas garantias sob concorrência real de banco.
