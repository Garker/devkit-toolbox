function setSvgAttribute(tag: string, name: string, value: string) {
  const attribute = new RegExp(
    `\\s${name}\\s*=\\s*(?:"[^"]*"|'[^']*')`,
    "i",
  );
  if (attribute.test(tag)) {
    return tag.replace(attribute, ` ${name}="${value}"`);
  }
  return tag.replace(/>$/, ` ${name}="${value}">`);
}

function centerRootStyle(tag: string) {
  const styleAttribute = /\sstyle\s*=\s*(["'])(.*?)\1/i;
  const match = tag.match(styleAttribute);
  const declarations = (match?.[2] ?? "")
    .split(";")
    .map((declaration) => declaration.trim())
    .filter(Boolean)
    .filter((declaration) => !/^(?:display|margin)\s*:/i.test(declaration));
  declarations.push("display: block", "margin: auto");

  const centeredStyle = `${declarations.join("; ")};`;
  if (match) {
    return tag.replace(styleAttribute, ` style=${match[1]}${centeredStyle}${match[1]}`);
  }
  return tag.replace(/>$/, ` style="${centeredStyle}">`);
}

export function prepareSvgForDownload(svg: string) {
  return svg.replace(/<svg\b[^>]*>/i, (tag) =>
    centerRootStyle(
      setSvgAttribute(tag, "preserveAspectRatio", "xMidYMid meet"),
    ),
  );
}
