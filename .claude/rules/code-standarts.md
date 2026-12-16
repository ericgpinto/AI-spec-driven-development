# Code Standards

Rules for all code written in this project (Java in `backend/`, TypeScript in `frontend/`). Examples are illustrative.

---

## 1. No comments

Do not add comments. Names of classes, methods and variables must explain the intent. Comments are allowed only when really necessary: to explain a regular expression or a complex algorithm.

```java
// Bad
// Checks if the account is active
boolean flag = account.getStatus() == AccountStatus.ACTIVE;

// Good
boolean isActive = account.getStatus() == AccountStatus.ACTIVE;
```

```ts
// Allowed: the regex is not self-explanatory
// Matches amounts like 1.234,56 or 12,00 (pt-BR format)
const BRL_AMOUNT = /^\d{1,3}(\.\d{3})*,\d{2}$/;
```

---

## 2. Files and classes: at most 100 lines

No `.ts`/`.tsx`/`.java` file or class may exceed 100 lines. If it grows, split it by responsibility (extract a service, a mapper, a hook, a sub-component).

```
// Bad
TransactionService.java        (340 lines: validation + persistence + reports + export)

// Good
TransactionService.java        (orchestration)
TransactionValidator.java      (validation)
TransactionReportService.java  (reports)
TransactionExporter.java       (export)
```

---

## 3. Functions and methods: at most 30 lines

If the behavior needs more than 30 lines, split it into smaller, well-named methods.

```java
// Bad: one method that validates, converts, saves and notifies
public void register(TransactionRequest request) { /* 60 lines */ }

// Good
public Transaction register(TransactionRequest request) {
    validator.validate(request);
    Transaction transaction = mapper.toEntity(request);
    Transaction saved = repository.save(transaction);
    events.publishEvent(new TransactionRegistered(saved.getId()));
    return saved;
}
```

---

## 4. Nesting: at most 3 levels of if/else (use guard clauses)

Prefer early returns to avoid accumulating conditional logic.

```ts
// Bad
function canWithdraw(account: Account, amount: number) {
  if (account) {
    if (account.active) {
      if (amount > 0) {
        if (account.balance >= amount) {
          return true;
        }
      }
    }
  }
  return false;
}

// Good
function canWithdraw(account: Account | null, amount: number) {
  if (!account || !account.active) return false;
  if (amount <= 0) return false;
  return account.balance >= amount;
}
```

```java
// Good
public void close(Account account) {
    if (account == null) return;
    if (account.hasPendingTransactions()) throw new AccountHasPendingTransactionsException();
    account.close();
}
```

---

## 5. Parameters: at most 3 (use a parameter object)

When more are needed, group them in an object (`record` in Java, `interface`/`type` in TS).

```java
// Bad
Transaction create(String description, BigDecimal amount, LocalDate date, Long accountId, Long categoryId)

// Good
record CreateTransactionCommand(String description, BigDecimal amount, LocalDate date, Long accountId, Long categoryId) {}
Transaction create(CreateTransactionCommand command)
```

```ts
// Bad
function filterTransactions(
  from: Date,
  to: Date,
  accountId: string,
  categoryId: string,
  type: TransactionType
) {}

// Good
interface TransactionFilter {
  from: Date;
  to: Date;
  accountId: string;
  categoryId: string;
  type: TransactionType;
}
function filterTransactions(filter: TransactionFilter) {}
```

---

## 6. No blank lines inside methods and functions

Blank lines are fine between class members and between functions in a file, never inside a body. If a body needs blank lines to be readable, extract methods.

```ts
// Bad
export function summarize(items: Transaction[]) {
  const income = items.filter(isIncome);

  const expense = items.filter(isExpense);

  return { income: sum(income), expense: sum(expense) };
}

// Good
export function summarize(items: Transaction[]) {
  const income = items.filter(isIncome);
  const expense = items.filter(isExpense);
  return { income: sum(income), expense: sum(expense) };
}

export function sum(items: Transaction[]) {
  return items.reduce((total, item) => total + item.amount, 0);
}
```

---

## 7. Extract magic numbers and strings to constants

```java
// Bad
if (description.length() > 120) throw new IllegalArgumentException("too long");

// Good
private static final int MAX_DESCRIPTION_LENGTH = 120;
if (description.length() > MAX_DESCRIPTION_LENGTH) throw new DescriptionTooLongException();
```

```ts
// Bad
setTimeout(refresh, 30000);
fetch("/api/transactions");

// Good
const REFRESH_INTERVAL_MS = 30_000;
const TRANSACTIONS_PATH = "/api/transactions";
setTimeout(refresh, REFRESH_INTERVAL_MS);
fetch(TRANSACTIONS_PATH);
```

---

## 8. Design patterns (only when they make sense)

Use Factory, Strategy and Facade when they remove real duplication or conditional growth. Do not add them "just in case": a single implementation does not need an interface or a factory.

**Strategy** — replaces a growing `if/else`/`switch` on a type:

```java
interface FeeStrategy { BigDecimal calculate(BigDecimal amount); }
// PixFeeStrategy, TedFeeStrategy, CardFeeStrategy implement it
```

**Factory** — centralizes the choice of implementation:

```java
@Component
class FeeStrategyFactory {
    private final Map<PaymentMethod, FeeStrategy> strategies;
    FeeStrategy get(PaymentMethod method) { return strategies.get(method); }
}
```

**Facade** — one simple entry point over several collaborators:

```ts
export const transactionsFacade = {
  loadDashboard: () =>
    Promise.all([accountsApi.list(), transactionsApi.recent()]),
};
```

**Overengineering (avoid):** an `AbstractTransactionFactoryProvider` for a class with one implementation.

---

## 9. Enums / types instead of loose strings

When a string has a closed set of values, model it as an enum (Java) or union type (TS).

```java
// Bad
String type = "INCOME";

// Good
enum TransactionType { INCOME, EXPENSE, TRANSFER }
TransactionType type = TransactionType.INCOME;
```

```ts
// Bad
function label(type: string) {}

// Good
export type TransactionType = "income" | "expense" | "transfer";
function label(type: TransactionType) {}
```

---

## 10. Declare variables close to where they are used

Do not declare everything at the top of a method. Declare right before the first use, in the narrowest scope.

```java
// Bad
BigDecimal fee = BigDecimal.ZERO;
Transaction saved;
validator.validate(request);
saved = repository.save(mapper.toEntity(request));
fee = feeCalculator.calculate(saved);

// Good
validator.validate(request);
Transaction saved = repository.save(mapper.toEntity(request));
BigDecimal fee = feeCalculator.calculate(saved);
```
