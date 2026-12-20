import { createServer } from "node:http";
import { joinSession, createCanvas } from "@microsoft/copilot-sdk/extension";
import manifest from "./extension.json" with { type: "json" };
import { readDefinitions } from "./definitions.mjs";
import { renderHtml } from "./renderer.mjs";

const servers = new Map();

async function startServer(instanceId, session, workingDirectory) {
    const definitions = await readDefinitions(workingDirectory);
    const server = createServer((req, res) => {
        if (req.method === "POST" && req.url === "/add-context") {
            let body = "";
            req.setEncoding("utf8");
            req.on("data", (chunk) => { body += chunk; });
            req.on("end", async () => {
                try {
                    const payload = JSON.parse(body || "{}");
                    const [typeName, propertyName] = String(payload.option || "").split(":");
                    const fields = definitions[typeName];
                    const option = fields?.find((item) => item.name === propertyName);
                    if (!option) {
                        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                        res.end(JSON.stringify({ error: "Opção inválida." }));
                        return;
                    }
                    await session.rpc.extensions.sendAttachmentsToMessage({
                        instanceId,
                        attachments: [{
                            type: "extension_context",
                            title: `${typeName}:${option.name}`,
                            payload: option,
                        }],
                    });
                    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
                    res.end(JSON.stringify({ added: true }));
                } catch {
                    res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
                    res.end(JSON.stringify({ error: "Não foi possível adicionar ao contexto." }));
                }
            });
            return;
        }
        if (req.url !== "/" && req.url !== "/index.html") {
            res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("Not found");
            return;
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        renderHtml(definitions).then((html) => res.end(html)).catch(() => {
            res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("Não foi possível renderizar o canvas.");
        });
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    return { server, url: `http://127.0.0.1:${port}/` };
}

const actionHandlers = {
    get_configurations: async (ctx) => readDefinitions(ctx.workingDirectory),
};

const [declaration] = manifest.canvases;

await joinSession({
    canvases: { definitions: [
        createCanvas({
            ...declaration,
            actions: declaration.actions?.map((action) => {
                const handler = Object.hasOwn(actionHandlers, action.name)
                    ? actionHandlers[action.name]
                    : undefined;
                if (typeof handler !== "function") {
                    throw new Error(`No handler for action "${action.name}" declared in extension.json`);
                }
                return { ...action, handler };
            }),
            open: async (ctx) => {
                let entry = servers.get(ctx.instanceId);
                if (!entry) {
                    entry = await startServer(ctx.instanceId, ctx.session, ctx.workingDirectory);
                    servers.set(ctx.instanceId, entry);
                }
                return {
                    title: declaration.displayName,
                    url: entry.url,
                };
            },
            onClose: async (ctx) => {
                const entry = servers.get(ctx.instanceId);
                if (entry) {
                    servers.delete(ctx.instanceId);
                    await new Promise((resolve) => entry.server.close(() => resolve()));
                }
            },
        }),
    ] },
});
