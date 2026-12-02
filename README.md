# Loja Atlética CAASO

Loja virtual da Atlética CAASO. O projeto tem uma interface web em React/Vite, uma API em NestJS e um banco PostgreSQL acessado com Prisma.

## Requisitos

- Node.js 20.19 ou superior, ou 22.12 ou superior.
- pnpm 10 ou superior.
- Docker com Docker Compose para subir o PostgreSQL localmente. Como alternativa, use uma instância PostgreSQL compatível.

Confira as versões instaladas:

```bash
node --version
pnpm --version
docker compose version
```

Se pnpm não estiver instalado, habilite o Corepack (incluído nas versões suportadas do Node) ou instale-o com npm:

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

Alternativa:

```bash
npm install --global pnpm
```

## Configuração do ambiente

Execute os comandos a seguir na raiz do repositório. Instale as dependências do workspace:

```bash
pnpm install
```

Crie os arquivos de ambiente a partir dos exemplos:

```bash
cp .env.example .env
cp .env.example back-end/.env
cp .env.example frontend/.env
```

O `.env` da raiz fornece as variáveis usadas pelo Docker Compose. `back-end/.env` é usado pela API, pelo Prisma e pelo seed; `frontend/.env` é usado pelo Vite. Revise os valores antes de iniciar:

- `DATABASE_URL` deve apontar para o banco PostgreSQL. No Docker Compose incluído, a porta local é `5433`.
- `JWT_SECRET` deve ter pelo menos 32 caracteres. Troque o valor de exemplo por uma chave local própria.
- `CORS_ORIGIN` deve conter a origem do frontend, por padrão `http://localhost:5173`.
- `VITE_API_URL` deve apontar para a API, por padrão `http://localhost:3000`.
- `VITE_USE_MOCK_PRODUCTS=false` configura o frontend para carregar produtos da API.
- `VITE_GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_ID` são opcionais e devem receber o mesmo Client ID caso queira habilitar autenticação Google.
- `SEED_ADMIN_PASSWORD` é opcional; defina-a antes do seed para criar o usuário administrativo `admin@usp.br`.

Os valores de exemplo servem apenas para desenvolvimento local. Não use essas credenciais em produção nem compartilhe os arquivos `.env`.

## Banco de dados

Com o Docker em execução, suba o PostgreSQL:

```bash
docker compose up -d postgres
```

O banco estará disponível em `localhost:5433`. Confira se o serviço iniciou:

```bash
docker compose ps
```

Se estiver usando outro PostgreSQL, atualize `DATABASE_URL` em `back-end/.env` e pule os comandos do Docker Compose.

## Aplicar migrations e iniciar

Ainda na raiz do repositório, gere o cliente Prisma e aplique as migrations versionadas:

```bash
pnpm --filter loja-atletica prisma:generate
pnpm --filter loja-atletica exec prisma migrate deploy
```

Inicie a API e o frontend em terminais separados, ambos na raiz do repositório:

```bash
pnpm --filter loja-atletica start:dev
```

```bash
pnpm --filter frontend dev
```

Abra a URL impressa pelo Vite (normalmente `http://localhost:5173`). A API estará em `http://localhost:3000`; a rota `GET /` retorna uma mensagem de confirmação.

### Produtos e usuário de demonstração (opcional)

Para inserir o produto de demonstração e, se `SEED_ADMIN_PASSWORD` estiver definida, criar `admin@usp.br`, execute depois das migrations:

```bash
pnpm --filter loja-atletica prisma:seed
```

O seed apaga os produtos que já existem antes de inserir o produto de demonstração. Use-o somente em um banco local descartável.

## Comandos úteis

```bash
# Compilar os dois serviços
pnpm --filter frontend build
pnpm --filter loja-atletica build

# Verificar estilo
pnpm --filter frontend lint
pnpm --filter loja-atletica lint

# Parar o PostgreSQL mantendo os dados
docker compose down
```

Para remover também os dados locais do PostgreSQL, execute `docker compose down -v`.
