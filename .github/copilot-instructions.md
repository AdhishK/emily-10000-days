# Copilot Instructions for `emily-10000-days`

## Environment isolation for dependencies (mandatory)

When installing packages, dependencies, CLIs, or language tooling for this project, always use an isolated, project-scoped environment. Do **not** install anything globally.

Required behavior:

- Never use global installers or global flags (for example: `npm i -g`, global `pip` installs, or system-wide package writes).
- Keep all dependency/tool installs contained to this repository or a local virtual environment.
- Prefer existing ecosystem-local patterns (e.g., project dependencies, lockfile-managed installs, local virtual envs) and activate/use them before installing.
- If a tool is needed temporarily, install it in a local isolated env and remove it afterward when appropriate.

This rule applies to all future changes in this repository.
