# Frontend Test Assignment - Withdraw Flow

Реализация тестового задания `frontend-test-assignment.md` на **Next.js App Router + TypeScript**.

## Что реализовано

- Страница `Withdraw` с полями:
  - `amount` (> 0)
  - `destination`
  - `confirm` (checkbox)
- Submit доступен только при валидной форме.
- Во время запроса submit заблокирован.
- Интеграция с API:
  - `POST /v1/withdrawals`
  - `GET /v1/withdrawals/{id}`
- Отправка `idempotency_key`.
- Понятная обработка `409`.
- Retry после сетевой ошибки без потери введенных данных.
- После успеха отображается созданная заявка и ее статус.
- Защита от двойного submit (UI + guard в store).
- Состояния `idle/loading/success/error`.
- Минимальные тесты из ТЗ (3 шт).

## Дополнительно

- Восстановление последней успешно созданной заявки после reload (TTL: 5 минут).
- Аккуратный адаптивный UI (desktop/mobile).

## Стек

- Next.js 16 (App Router)
- TypeScript
- Zustand
- Vitest + Testing Library

## Запуск

```bash
npm install
npm run dev
```

Открыть: `http://localhost:3000`

## Тесты и проверка

```bash
npm run lint
npm test
npm run build
```

## Архитектура (FSD)

```text
src/
  app/
    page.tsx
    v1/withdrawals/route.ts
    v1/withdrawals/[id]/route.ts
  entities/
    withdrawal/
      api/withdrawals-api.ts
      model/types.ts
      ui/withdrawal-summary.tsx
  features/
    withdrawal-request/
      model/withdraw-store.ts
      ui/withdrawal-form.tsx
      ui/withdrawal-form.test.tsx
  widgets/
    withdraw/ui/withdraw-widget.tsx
  shared/
    api/http.ts
    lib/date.ts
    lib/withdrawal-cache.ts
```

## Security note (auth)

В этом тестовом проекте полноценная auth-система не требуется. Если бы использовался access token, его не стоит хранить в `localStorage`.

Прод-подход:
- короткоживущий access token в памяти приложения;
- refresh token в `HttpOnly + Secure + SameSite` cookie;
- ротация refresh token и server-side invalidation.
