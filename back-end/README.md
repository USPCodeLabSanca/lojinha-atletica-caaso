# Loja Atlética CAASO — API

API construída com NestJS e TypeScript. Este repositório reúne a estrutura inicial da aplicação, configuração de ambiente, CORS, validação de requisições e tratamento global de exceções. A camada de banco de dados será adicionada separadamente.

## Requisitos

- Node.js 20 ou superior.
- npm.

## Configuração local

```bash
npm install
cp .env.example .env
```

`PORT` define a porta HTTP. `CORS_ORIGIN` recebe uma ou mais origens permitidas, separadas por vírgula. Inclua protocolo e domínio, por exemplo `http://localhost:5173`. As variáveis são validadas na inicialização; não versione o arquivo `.env`.

## Executar

```bash
# desenvolvimento com recarga automática
npm run start:dev

# compilar e iniciar em produção
npm run build
npm run start:prod
```

O endpoint inicial `GET /` retorna uma mensagem simples de confirmação.

## Comportamento HTTP global

- CORS permite somente as origens listadas em `CORS_ORIGIN` e aceita credenciais.
- `ValidationPipe` transforma valores para os tipos dos DTOs, remove campos não declarados e rejeita payloads com propriedades extras.
- `HttpExceptionFilter` padroniza respostas de erro com `statusCode`, `message`, `path` e `timestamp`. Erros inesperados retornam mensagem genérica, sem detalhes internos.

Para validar payloads, crie DTOs com decorators do `class-validator` e use-os nos parâmetros dos controllers. A configuração global já está ligada.

## Comandos úteis

```bash
npm run lint
npm run test
npm run test:e2e
```

## Estrutura

```text
src/
  common/filters/       filtro global de exceções HTTP
  app.module.ts         composição dos módulos da aplicação
  main.ts               bootstrap, CORS e políticas globais
```
