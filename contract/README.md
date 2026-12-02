# Cross-repository contract

This folder is the shared communication and backup boundary between the presentation repository and the sibling `ilha-ativa` repository.

Each repository keeps `contract/input/` and `contract/output/`:

- A repository writes requests or responses in its own `output/`.
- Before the other Copilot reads an output, copy it verbatim into the other repository's `input/`.
- After reading a response from the other repository's `output/`, back it up verbatim in this repository's `input/`.
- The flow is reciprocal. Preserve timestamped messages and never rewrite a backup.

The normative workflow is recorded in the repository-root `AGENTS.md`.
