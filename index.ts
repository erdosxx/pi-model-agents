/**
 * pi-model-agents: model-specific AGENTS guides for pi.
 *
 * A guide named <pattern>.md applies when <pattern> occurs, case-insensitively,
 * in "<provider>/<modelId>" of the active model, e.g.
 *   qwen.md       -> llama.cpp/unsloth/Qwen4-35B
 *   llama.cpp.md  -> every model of the llama.cpp provider
 * Matching guides are appended to the system prompt before every run, so a
 * /model switch takes effect on the next prompt.
 *
 * Guides are read from, in this order:
 *   1. models/ next to this file (shipped with the package)
 *   2. $PI_CODING_AGENT_DIR/models/ (default ~/.pi/agent/models/)
 *   3. <cwd>/.pi/models/
 * Files in 2. and 3. are read on every run and need no rebuild.
 */
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const here = path.dirname(fileURLToPath(import.meta.url));

function matchingGuides(dir: string, key: string): string[] {
	let names: string[];
	try {
		names = fs.readdirSync(dir);
	} catch {
		return [];
	}
	return names
		.filter((f) => f.endsWith(".md"))
		.filter((f) => key.includes(f.slice(0, -3).toLowerCase()))
		.sort()
		.map((f) => path.join(dir, f));
}

export function modelGuides(provider: string, modelId: string, cwd: string): string[] {
	const key = `${provider}/${modelId}`.toLowerCase();
	const agentDir = process.env.PI_CODING_AGENT_DIR ?? path.join(os.homedir(), ".pi", "agent");
	const dirs = [path.join(here, "models"), path.join(agentDir, "models"), path.join(cwd, ".pi", "models")];
	return dirs.flatMap((d) => matchingGuides(d, key));
}

export default function modelAgents(pi: ExtensionAPI) {
	pi.on("before_agent_start", async (event, ctx) => {
		const m = ctx.model;
		if (!m) return;
		const files = modelGuides(m.provider, m.id, ctx.cwd);
		if (files.length === 0) return;
		const body = files.map((f) => fs.readFileSync(f, "utf8").trim()).join("\n\n");
		return {
			systemPrompt: `${event.systemPrompt}\n\n# Model-specific instructions (${m.provider}/${m.id})\n\n${body}\n`,
		};
	});
}
