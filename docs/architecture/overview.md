# Architecture Overview

This document describes the high-level design of the system.

## Layering
- **Entrypoints / Apps**: The user interface, CLI, or API handlers.
- **Core Domain Services**: Business logic, independent of target runtime.
- **Adapters**: Integration points with external systems (Databases, Third-party APIs).
