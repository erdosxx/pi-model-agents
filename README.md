# pi-model-agents

A [pi](https://pi.dev) extension that adds **model-specific AGENTS guides** to
the system prompt.

pi loads `AGENTS.md`/`CLAUDE.md` by directory, and `--append-system-prompt`
applies to every model. This extension adds instructions that apply only to
the model (family) that is currently active.

## How it works

Before every agent run the extension builds the key
`<provider>/<modelId>` of the active model (lower-cased) and looks for guide
files `<pattern>.md`. A guide applies when `<pattern>` occurs in the key,
case-insensitively:

| Guide            | Applies to, e.g.                         |
|------------------|------------------------------------------|
| `qwen.md`        | `llama.cpp/unsloth/Qwen4-35B`            |
| `llama.cpp.md`   | every model of the `llama.cpp` provider  |
| `gemini.md`      | `google/gemini-3-flash-preview`          |

All matching guides are appended to the system prompt under the heading
`# Model-specific instructions (<provider>/<modelId>)`. A model with no
matching guide gets no change. The check runs before every prompt, so a
`/model` switch takes effect on the next prompt.

Guides are read from, in this order:

1. `models/` inside this package (shipped guides, e.g. `models/qwen.md`)
2. `$PI_CODING_AGENT_DIR/models/` (default `~/.pi/agent/models/`)
3. `<cwd>/.pi/models/` (per project)

Guides in 2. and 3. are read on every run; adding or editing them needs no
reinstall.

### Shipped guide

- `models/qwen.md` - makes Qwen models act as a *manager*: they delegate the
  requester's work to other agents (pi on Anthropic/Antigravity) in tmux
  panes through Backlog.md tickets, keep PII away from them, report
  subscription usage, and do not do the work themselves without
  confirmation. It assumes the author's tooling (tmux, `backlog`, `cld`,
  `ppxctl`, `ag-rotate`); replace or override it to suit your setup.

## Install

From GitHub (git source):

```sh
pi install git:github.com/erdosxx/pi-model-agents
# or try it for one run only
pi -e git:github.com/erdosxx/pi-model-agents
```

From a local checkout:

```sh
pi install ./pi-model-agents
```

With [devenv](https://devenv.sh) and the pi Nix module, add the source to
the `extensions` list of `pi.coding-agent` in `devenv.nix`:

```nix
extensions = [
  "git:github.com/erdosxx/pi-model-agents"
];
```

Pin a release with `git:github.com/erdosxx/pi-model-agents@<tag-or-commit>`.

The package is not published on npm yet; once it is,
`npm:@erdosxx/pi-model-agents` will work as well.

## Adding a guide

Create `<pattern>.md` in `~/.pi/agent/models/` (all projects) or
`<project>/.pi/models/` (one project), for example
`~/.pi/agent/models/gemini.md`, and start a new prompt.
