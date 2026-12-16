# Test Rules

Rules for all automated tests in this project (`backend/`, `frontend/` and `e2e/`). Examples are illustrative. Test code also follows [code-standarts.md](code-standarts.md).

---

## 1. All code must be covered by automated tests (critical)

**This rule cannot be ignored.** Both the backend and the frontend must have comprehensive tests.

- Every new feature ships with its tests; a task is not done without them.
- Every bug fix ships with a test that fails without the fix.
- Every change in behavior updates or adds the corresponding tests.
- Coverage must be **at least 80%**, in the backend and in the frontend.
- 80% is the floor, not the goal. Focus first on the most critical aspects: business rules, money calculations, validation, error handling, security and data persistence.
- Never skip, disable or weaken a test to make the suite pass or to reach the coverage number.

---

## 2. Tooling

| Level                         | Location                                                  | Tools                                         |
| ----------------------------- | --------------------------------------------------------- | --------------------------------------------- |
| Backend unit and integration  | `backend/src/test/java/`                                  | JUnit, Spring Boot Test, Spring Modulith Test |
| Frontend unit and integration | `frontend/src/`                                           | Vitest, jsdom, Testing Library                |
| End-to-end                    | `e2e/` (project root, outside `backend/` and `frontend/`) | Playwright (preferred)                        |

E2E tests always live in the root `e2e/` folder, never inside `backend/` or `frontend/`.

---

## 3. Test pyramid

```
        /  E2E  \          few: critical user journeys
      /-----------\
     / Integration \       some: modules working together
   /-----------------\
  /     Unit tests    \    many: the broad base
 /---------------------\
```

- **Unit** (most tests): one class, function, hook or component in isolation. Example: `FeeCalculator` applies the correct fee.
- **Integration** (fewer): collaboration between parts. Example: `POST /api/transactions` validates the request and persists the transaction.
- **E2E** (fewest): critical flows through the real UI and API. Example: the user creates an expense and sees the balance decrease.

If a behavior can be verified at a lower level, test it there. Do not use an E2E test for what a unit test can prove.

---

## 4. FIRST principles

The **Timely** principle does not apply: write tests in whatever order is most efficient for the LLM (before, during or after the implementation).

### F — Fast

Prioritize fast tests. Use test doubles such as stubs to avoid slow external dependencies (network, database, Anthropic API) and anything else that degrades the suite's performance. Do not load the Spring context in a unit test, and never use sleeps or fixed waits.

```java
// Bad: calls the real Anthropic API
String category = new CategorySuggester(realChatClient).suggest("Uber ride");

// Good: stubbed client, answers in milliseconds
when(categoryClient.ask("Uber ride")).thenReturn("TRANSPORT");
Category category = new CategorySuggester(categoryClient).suggest("Uber ride");
```

### I — Independent

A test must never depend on another test, on execution order or on state left behind by another test. Otherwise one failure cascades into others. Each test creates its own data and cleans up after itself.

```ts
// Bad: the second test only passes if the first one ran
const store = createStore();
it("adds a transaction", () => {
  store.add(expense);
  expect(store.count()).toBe(1);
});
it("removes a transaction", () => {
  store.remove(expense.id);
  expect(store.count()).toBe(0);
});

// Good: each test builds its own state
it("removes a transaction", () => {
  const store = createStore([expense]);
  store.remove(expense.id);
  expect(store.count()).toBe(0);
});
```

### R — Repeatable

Running a test many times, on any machine, must produce the same result. Use mocks, fakes or fixed values for anything that varies: dates and time, random values, generated IDs, timezone, API responses.

```java
// Bad: the result changes depending on the day it runs
boolean isOverdue = bill.isOverdue(LocalDate.now());

// Good: fixed clock
Clock clock = Clock.fixed(Instant.parse("2026-01-15T12:00:00Z"), ZoneOffset.UTC);
boolean isOverdue = bill.isOverdue(LocalDate.now(clock));
```

```ts
// Good: the API response is mocked
vi.mocked(http.get).mockResolvedValue({ rate: 5.25 });
```

### S — Self-validating

A test must fail on its own when the behavior breaks, with no manual inspection of logs or output. Assert both the returned value and the relevant behavior (state changes, calls made, calls not made, errors thrown) with precise assertions.

```java
// Bad: passes even if the amount is wrong
assertNotNull(service.register(request));

// Good
Transaction result = service.register(request);
assertThat(result.getAmount()).isEqualByComparingTo("150.00");
assertThat(result.getType()).isEqualTo(TransactionType.EXPENSE);
verify(repository).save(result);
```

---

## 5. Structure: Given/When/Then or AAA

Every test has three phases, in order: **Given / Arrange** (set up data and doubles), **When / Act** (execute the behavior under test), **Then / Assert** (verify the outcome).

The code standards forbid comments and blank lines inside functions, so do not mark the phases with `// Arrange` comments. Make them evident through ordering, naming and extracted helpers.

```java
@Test
void givenInsufficientBalance_whenWithdraw_thenThrowsException() {
    Account account = accountWithBalance("50.00");
    ThrowingCallable withdrawal = () -> account.withdraw(new BigDecimal("80.00"));
    assertThatThrownBy(withdrawal).isInstanceOf(InsufficientBalanceException.class);
}
```

```ts
it("given an empty amount, when the form is submitted, then shows a validation error", async () => {
  const user = renderTransactionForm();
  await user.click(screen.getByRole("button", { name: SAVE_LABEL }));
  expect(screen.getByRole("alert")).toHaveTextContent(AMOUNT_REQUIRED_MESSAGE);
});
```

---

## 6. One concept per test, driven by requirements

Each test verifies a single behavior. Do not mix different behaviors in the same test. Derive tests from the requirements (what the system must do), not from implementation details (how it does it). Several assertions are fine when they verify the same behavior.

```ts
// Bad: three behaviors in one test
it("handles transactions", () => {
  expect(validate(negativeAmount)).toBe(false);
  expect(summarize(items).income).toBe(100);
  expect(format(1234.5)).toBe("1.234,50");
});

// Good: one requirement per test
it("rejects a negative amount", () => {
  expect(validate(negativeAmount)).toBe(false);
});
it("sums only income transactions as income", () => {
  expect(summarize(items).income).toBe(100);
});
it("formats amounts in pt-BR", () => {
  expect(format(1234.5)).toBe("1.234,50");
});
```

---

## 7. E2E example (Playwright)

```ts
test("given a new expense, when it is saved, then it appears in the list", async ({
  page,
}) => {
  const description = uniqueDescription(test.info());
  await createExpense(page, description);
  await expect(page.getByRole("row", { name: description })).toBeVisible();
});
```

Prefer user-facing locators (`getByRole`, `getByLabel`), rely on Playwright's auto-waiting instead of `waitForTimeout`, and isolate the data used by each test.
