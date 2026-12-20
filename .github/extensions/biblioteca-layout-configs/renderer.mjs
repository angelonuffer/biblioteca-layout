import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const moduleDirectory = dirname(fileURLToPath(import.meta.url));
let template;

export async function renderHtml(definitions) {
    if (!template) {
        template = await readFile(resolve(moduleDirectory, "index.html"), "utf8");
    }
    return template.replace("/*__DEFINITIONS__*/", JSON.stringify(definitions));
}
