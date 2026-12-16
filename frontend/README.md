# SDD Finance — Frontend

React 19 + TypeScript + Vite.

## Scripts

| Comando             | O que faz                                |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento (porta 5173) |
| `npm run build`     | Typecheck + build de produção (`dist/`)  |
| `npm run preview`   | Serve o build localmente                 |
| `npm run lint`      | Lint com Oxlint                          |
| `npm run typecheck` | Checagem de tipos                        |
| `npm run format`    | Formata com Prettier                     |
| `npm test`          | Testes (Vitest + Testing Library)        |

## Estrutura

```
src/
  app/          Composição da aplicação (App, providers, rotas)
  components/   Componentes reutilizáveis (ui/ = primitivos)
  features/     Módulos por domínio (ex.: transactions, accounts)
  hooks/        Hooks compartilhados
  lib/          Utilitários e configuração (env)
  services/     Acesso à API (http.ts)
  types/        Tipos compartilhados
  test/         Setup dos testes
```

Alias `@` aponta para `src/`. Em dev, chamadas a `/api` são encaminhadas ao backend em `http://localhost:8080`.
Copie `.env.example` para `.env` para sobrescrever variáveis.
