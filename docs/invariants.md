# System Invariants

This document lists non-negotiable technical, architectural, and business invariants that MUST hold across the entire application.

## Core Rules

1. **Executable Invariants First**: Whenever possible, encode system invariants as executable tests under `test/invariants/<module>.invariant.spec.ts` rather than unverified prose.
2. **Data Model Safety**: Never bypass workspace/tenant isolation or perform hard deletes on audit-logged domain entities.
3. **API Conventions**: Maintain standardized HTTP response envelopes and error code structures across all modules.
