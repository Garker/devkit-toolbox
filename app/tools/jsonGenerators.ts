type JsonObject = Record<string, unknown>;

function pascalCase(value: string) {
  const result = value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

  return result && /^[A-Za-z_$]/.test(result) ? result : `Type${result || "Root"}`;
}

function propertyName(key: string) {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}

function singularize(value: string) {
  if (/ies$/i.test(value)) return value.slice(0, -3) + "y";
  if (/ses$/i.test(value)) return value.slice(0, -2);
  if (/s$/i.test(value) && !/ss$/i.test(value)) return value.slice(0, -1);
  return `${value}Item`;
}

export function jsonToTypeScript(value: unknown, requestedName: string) {
  const rootName = pascalCase(requestedName || "Root");
  const declarations: string[] = [];
  const usedNames = new Set<string>();

  function uniqueName(preferredName: string) {
    const base = pascalCase(preferredName);
    let name = base;
    let suffix = 2;
    while (usedNames.has(name)) name = `${base}${suffix++}`;
    usedNames.add(name);
    return name;
  }

  function infer(input: unknown, preferredName: string): string {
    if (input === null) return "null";
    if (Array.isArray(input)) {
      if (!input.length) return "unknown[]";
      const itemName = singularize(preferredName);
      const complexItem = input.find((item) => typeof item === "object" && item !== null);
      if (complexItem) return `${infer(complexItem, itemName)}[]`;
      const types = input.map((item) =>
        infer(item, itemName),
      );
      const uniqueTypes = [...new Set(types)];
      const union = uniqueTypes.length > 1 ? `(${uniqueTypes.join(" | ")})` : uniqueTypes[0];
      return `${union}[]`;
    }

    if (typeof input === "object") {
      const interfaceName = uniqueName(preferredName);
      const fields = Object.entries(input as JsonObject).map(([key, item]) => {
        const type = infer(item, `${interfaceName}${pascalCase(key)}`);
        return `  ${propertyName(key)}: ${type};`;
      });
      declarations.push(
        `export interface ${interfaceName} {\n${fields.length ? fields.join("\n") : "  [key: string]: unknown;"}\n}`,
      );
      return interfaceName;
    }

    if (typeof input === "string") return "string";
    if (typeof input === "number") return "number";
    if (typeof input === "boolean") return "boolean";
    return "unknown";
  }

  const resultType = infer(value, rootName);
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return declarations.reverse().join("\n\n");
  }

  return `${declarations.reverse().join("\n\n")}${declarations.length ? "\n\n" : ""}export type ${rootName} = ${resultType};`;
}

export function jsonToZod(value: unknown, schemaName: string) {
  function infer(input: unknown, depth = 0): string {
    if (input === null) return "z.null()";
    if (Array.isArray(input)) {
      if (!input.length) return "z.array(z.unknown())";
      const itemSchemas = [...new Set(input.map((item) => infer(item, depth + 1)))];
      const itemSchema =
        itemSchemas.length === 1
          ? itemSchemas[0]
          : `z.union([\n${itemSchemas.map((item) => `${"  ".repeat(depth + 2)}${item}`).join(",\n")}\n${"  ".repeat(depth + 1)}])`;
      return `z.array(${itemSchema})`;
    }

    if (typeof input === "object") {
      const entries = Object.entries(input as JsonObject);
      if (!entries.length) return "z.object({})";
      const indent = "  ".repeat(depth + 1);
      const closingIndent = "  ".repeat(depth);
      const fields = entries
        .map(([key, item]) => `${indent}${propertyName(key)}: ${infer(item, depth + 1)},`)
        .join("\n");
      return `z.object({\n${fields}\n${closingIndent}})`;
    }

    if (typeof input === "string") return "z.string()";
    if (typeof input === "number") return Number.isInteger(input) ? "z.number().int()" : "z.number()";
    if (typeof input === "boolean") return "z.boolean()";
    return "z.unknown()";
  }

  const name = pascalCase(schemaName || "Root");
  return `import { z } from "zod";\n\nexport const ${name}Schema = ${infer(value)};\n\nexport type ${name} = z.infer<typeof ${name}Schema>;`;
}
