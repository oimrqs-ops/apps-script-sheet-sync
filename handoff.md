# Handoff Notes

## Input

Google Sheets workbook with:

- `Incoming`
- `Operations`
- `Sync Log`

Incoming columns:

```text
external_id, customer, amount, status, submitted_at
```

## Task

Move new incoming rows into the operations table without duplicating records
that were already processed.

## Deliverable

`sheet-sync.gs` with:

- duplicate guard by `external_id`
- status normalization
- date normalization
- append-only sync log
- repeat-safe execution

## Validation Check

1. Add three rows to `Incoming`.
2. Run `syncIncomingRows()`.
3. Confirm three rows appear in `Operations`.
4. Run `syncIncomingRows()` again.
5. Confirm no duplicate rows are added and `Sync Log` records skipped rows.

## Remaining Risk

If source files use different headers, update the expected `Incoming` columns
before running the sync.
