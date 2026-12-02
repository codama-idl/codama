---
'@codama/cli': patch
---

Install Codama packages at the pre-release tag of the CLI, e.g. `@codama/upgrade@rc` from a release candidate of the CLI, since `latest` still points at the previous major. Stable versions of the CLI install Codama packages as before. `codama init --default` also installs the dependencies it needs without asking for confirmation.
