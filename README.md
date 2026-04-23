# Apps Script Sheet Sync

Google Apps Script helper for teams that receive CSV-style rows and need a
clean Google Sheets workflow with duplicate checks, status logs, and a simple
handoff path.

This project demonstrates the kind of Apps Script / Google Sheets automation
I can deliver in a focused 1-day pass: predictable input, idempotent sync,
operator-friendly logs, and clear validation steps.

## Use Case

- import rows from a staging sheet into an operations sheet
- avoid duplicate records by external ID
- normalize dates and statuses
- write a sync log that a non-technical operator can review
- keep all work inside Google Sheets and Apps Script

## Files

- `sheet-sync.gs` - Apps Script code
- `handoff.md` - implementation and validation notes

## Sheet Tabs

Create these tabs before running:

- `Incoming`
- `Operations`
- `Sync Log`

Expected `Incoming` columns:

```text
external_id, customer, amount, status, submitted_at
```

## Functions

- `syncIncomingRows()` - imports new rows into `Operations`
- `normalizeStatus(value)` - maps rough status values to stable labels
- `appendLog(level, message, meta)` - writes operator-readable logs

## Validation

Run `syncIncomingRows()` twice with the same input. The second run should add
zero new rows and write a duplicate-safe log entry.

## OIMRQS Ops Context

This repo is part of the OIMRQS Ops public proof shelf: focused programming and technical-ops work across web, internal tools, automations, data cleanup, dashboards, APIs, webhooks, QA and handoff.

- Site: https://oimrqs-ops.x9kqz.uk/
- Portfolio: https://oimrqs-ops.x9kqz.uk/portfolio/
- Proof library: https://oimrqs-ops.x9kqz.uk/proof/
