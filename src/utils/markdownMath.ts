export function normalizeChatMarkdown(content: string): string {
  const lines = content.split(/\r?\n/);
  const normalizedLines: string[] = [];
  let isInCodeFence = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmedLine = line.trim();

    if (trimmedLine.startsWith("```")) {
      isInCodeFence = !isInCodeFence;
      normalizedLines.push(line);
      continue;
    }

    if (isInCodeFence || trimmedLine !== "[") {
      normalizedLines.push(isInCodeFence ? line : normalizeInlineMath(line));
      continue;
    }

    const closingIndex = lines.findIndex((candidateLine, candidateIndex) => {
      return candidateIndex > index && candidateLine.trim() === "]";
    });

    if (closingIndex === -1) {
      normalizedLines.push(line);
      continue;
    }

    normalizedLines.push("$$");
    normalizedLines.push(...lines.slice(index + 1, closingIndex));
    normalizedLines.push("$$");
    index = closingIndex;
  }

  return normalizedLines.join("\n");
}

function normalizeInlineMath(line: string): string {
  if (!mayContainInlineMath(line) || isReferenceLinkDefinition(line)) {
    return line;
  }

  return splitProtectedMarkdown(line)
    .map((segment) => {
      if (segment.isProtected) {
        return segment.value;
      }

      return wrapInlineMathCandidates(segment.value);
    })
    .join("");
}

function mayContainInlineMath(line: string): boolean {
  return /\\[A-Za-z]+|\\[ \t]+|\^\s*\\[A-Za-z]+|\b[A-Za-z](?:_\{?[A-Za-z0-9]+}?|\^\{?(?:\\?[A-Za-z]+|\d+)}?)/.test(
    line,
  );
}

function isReferenceLinkDefinition(line: string): boolean {
  return /^\s*\[[^\]]+\]:\s+\S+/.test(line);
}

function splitProtectedMarkdown(line: string): Array<{ value: string; isProtected: boolean }> {
  const segments: Array<{ value: string; isProtected: boolean }> = [];
  let index = 0;

  while (index < line.length) {
    const protectedStart = findNextProtectedStart(line, index);

    if (protectedStart === -1) {
      segments.push({ value: line.slice(index), isProtected: false });
      break;
    }

    if (protectedStart > index) {
      segments.push({ value: line.slice(index, protectedStart), isProtected: false });
    }

    const protectedEnd = findProtectedEnd(line, protectedStart);

    if (protectedEnd === -1) {
      segments.push({ value: line.slice(protectedStart), isProtected: false });
      break;
    }

    segments.push({ value: line.slice(protectedStart, protectedEnd), isProtected: true });
    index = protectedEnd;
  }

  return segments;
}

function findNextProtectedStart(line: string, startIndex: number): number {
  const inlineCodeStart = line.indexOf("`", startIndex);
  const mathStart = line.indexOf("$", startIndex);

  if (inlineCodeStart === -1) {
    return mathStart;
  }

  if (mathStart === -1) {
    return inlineCodeStart;
  }

  return Math.min(inlineCodeStart, mathStart);
}

function findProtectedEnd(line: string, startIndex: number): number {
  const marker = line[startIndex];

  if (marker === "`") {
    return findClosingMarkerEnd(line, startIndex, "`");
  }

  if (marker === "$") {
    const dollarMarker = line[startIndex + 1] === "$" ? "$$" : "$";
    return findClosingMarkerEnd(line, startIndex, dollarMarker);
  }

  return -1;
}

function findClosingMarkerEnd(line: string, startIndex: number, marker: string): number {
  const closingIndex = line.indexOf(marker, startIndex + marker.length);

  if (closingIndex === -1) {
    return -1;
  }

  return closingIndex + marker.length;
}

function wrapInlineMathCandidates(value: string): string {
  const inlineMathCandidate =
    /(?<![A-Za-z0-9])(?:[A-Za-z](?:_\{?[A-Za-z0-9]+}?|\^\{?(?:\\?[A-Za-z]+|\d+)}?)+|[+-]?(?:\d+(?:\.\d+)?|[A-Za-z](?:_[A-Za-z0-9{}]+)?)(?:\^\{?\\?[A-Za-z0-9]+}?)?(?:\\[A-Za-z]+(?:\{[^}\n]*\})?|\\[ \t]+|\^\{?\\?[A-Za-z0-9]+}?)(?:(?:[ \t]*(?:[A-Za-z](?:_[A-Za-z0-9{}]+)?|[+-]?\d+(?:\.\d+)?|\\[A-Za-z]+(?:\{[^}\n]*\})?|\\[ \t]+|[+\-*/=(),._^{}]+)))*|\\[A-Za-z]+(?:\{[^}\n]*\})?(?:(?:[ \t]*(?:[A-Za-z](?:_[A-Za-z0-9{}]+)?|[+-]?\d+(?:\.\d+)?|\\[A-Za-z]+(?:\{[^}\n]*\})?|\\[ \t]+|[+\-*/=(),._^{}]+)))*)/g;

  return value.replace(inlineMathCandidate, (candidate) => {
    if (!/\\[A-Za-z]+|\\[ \t]+|\^|_[{A-Za-z0-9]/.test(candidate)) {
      return candidate;
    }

    return `$${candidate}$`;
  });
}
