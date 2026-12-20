import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

function splitTopLevel(text, separator = ",") {
    const parts = [];
    let start = 0;
    let depth = 0;
    for (let index = 0; index < text.length; index += 1) {
        const char = text[index];
        if ("{[<(".includes(char)) depth += 1;
        if ("}]>)".includes(char)) depth -= 1;
        if (char === separator && depth === 0) {
            parts.push(text.slice(start, index).trim());
            start = index + 1;
        }
    }
    parts.push(text.slice(start).trim());
    return parts.filter(Boolean);
}

function extractBraced(text, startAt) {
    let depth = 0;
    let start = -1;
    for (let index = startAt; index < text.length; index += 1) {
        if (text[index] === "{") {
            if (start === -1) start = index;
            depth += 1;
        } else if (text[index] === "}") {
            depth -= 1;
            if (depth === 0) return { text: text.slice(start + 1, index), end: index };
        }
    }
    throw new Error("Não foi possível interpretar o bloco de tipos em BibliotecaLayout.svelte.");
}

function parseObjectProperties(typeText) {
    return splitTopLevel(typeText.replace(/^\{|\}$/g, ""), ";").flatMap((entry) => {
        const match = entry.match(/^([^\?:]+)(\?)?:\s*(.+)$/s);
        if (!match) return [];
        return [{
            name: match[1].trim(),
            type: match[3].trim(),
            optional: Boolean(match[2]),
        }];
    });
}

export async function readDefinitions(workingDirectory) {
    if (!workingDirectory) throw new Error("O diretório de trabalho da sessão não está disponível.");
    const sourcePath = resolve(workingDirectory, "src/BibliotecaLayout.svelte");
    const source = await readFile(sourcePath, "utf8");
    const propsStart = source.indexOf("let {");
    const propsTypeStart = source.indexOf("}: {", propsStart);
    if (propsStart === -1 || propsTypeStart === -1) {
        throw new Error("O bloco let { ... } de propriedades não foi encontrado.");
    }

    const destructuring = source.slice(propsStart, propsTypeStart);
    const defaults = new Map();
    for (const match of destructuring.matchAll(/([$\wÀ-ÿ]+)\s*(?:=\s*(\$bindable\([^)]*\)|[^,\n]+))?/g)) {
        const name = match[1];
        if (!name) continue;
        const value = match[2]?.trim();
        if (value) {
            const bindable = value.match(/^\$bindable\((.*)\)$/s);
            defaults.set(name, bindable ? bindable[1].trim() : value);
        }
    }

    const root = extractBraced(source, propsTypeStart + 2);
    const raiz = parseObjectProperties(root.text).map((property) => ({
        name: property.name,
        type: property.type,
        default: defaults.has(property.name) ? defaults.get(property.name) : "—",
        required: !property.optional,
    }));
    const definitions = { Raiz: raiz };

    const seções = raiz.find((property) => property.name === "seções");
    if (seções) {
        const inline = seções.type.match(/\{\s*([\s\S]*)\}\s*\[\]/);
        if (inline) {
            definitions["Seção"] = parseObjectProperties(inline[1]).map((property) => ({
                name: property.name,
                type: property.type,
                default: "—",
                required: !property.optional,
            }));
        }
    }

    const login = raiz.find((property) => property.name === "login");
    if (login) {
        definitions["Login"] = parseObjectProperties(login.type).map((property) => ({
            name: property.name,
            type: property.type,
            default: "—",
            required: !property.optional,
        }));
    }

    for (const match of source.matchAll(/\b(?:export\s+)?type\s+([A-Za-zÀ-ÿ_$][\wÀ-ÿ$]*)\s*=/g)) {
        const name = match[1];
        const equalsIndex = match.index + match[0].length;
        const braceStart = source.indexOf("{", equalsIndex);
        if (braceStart === -1) continue;
        const object = extractBraced(source, braceStart);
        definitions[name] = parseObjectProperties(object.text).map((property) => ({
            name: property.name,
            type: property.type,
            default: "—",
            required: !property.optional,
        }));
    }

    return definitions;
}
