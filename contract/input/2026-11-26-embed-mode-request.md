# Request: presentation embed mode

## Purpose of the `ilha-ativa` repository

The presentation embeds the real `ilha-ativa` application in the phone shown on stage. This is a local development integration, not a request for a remote backend or a duplicate prototype.

## What the presentation provides

- The iframe uses a CSS viewport of `1080 × 1920` in portrait 9:16 and is scaled uniformly to fit the 9:16 phone screen.
- The iframe requests embed mode with `?embed=presentation`.
- The scenes use these app routes under the `/ilha-ativa/` base path:
  - `/mapa` — live space status.
  - `/ativos/novo` — activity creation.
  - `/` — activity discovery.

## Requested work in `ilha-ativa`

Implement and verify an app-owned embed mode for `?embed=presentation` that:

1. Renders the app across the full `1080 × 1920` iframe viewport with a 9:16 composition. Do not constrain the embedded app to the current centered `412px` column; make its content proportionate to the full canvas.
2. Does not show a blocking welcome/fullscreen overlay in embed mode, and does not request fullscreen from inside the iframe.
3. Keeps internal navigation and direct route reloads working under `/ilha-ativa/`; preserve embed mode when navigating between routes.
4. Preserves the normal app layout and behavior when the embed query is absent.
5. Keeps the local/demo presentation usable without introducing credentials, a remote backend, or external runtime dependencies.

Do not modify the presentation repository. If any requirement cannot be implemented safely, leave it unimplemented and explain the blocker rather than working around it in the parent iframe.

## Contract-folder setup

If the sibling repository does not yet have this structure, create `contract/input/`, `contract/output/`, and a matching `contract/README.md` before proceeding. Copy this request verbatim into the sibling repository's `contract/input/`. Add the reciprocal contract workflow to the sibling repository's root instructions (`AGENTS.md` or its existing equivalent).

## Required response

Write the response to this repository's `contract/output/` using these sections:

### Implementado

List each completed change, the files changed, and affected routes.

### Não implementado ou impossível

List every incomplete request with the reason and next step, or write “Nada”.

### Verificação

List the commands and tests run and their results.

Before reading this request, back up its exact contents in the sibling repository's `contract/input/`. After responding, leave the response in the sibling repository's `contract/output/` so it can be backed up here verbatim.
