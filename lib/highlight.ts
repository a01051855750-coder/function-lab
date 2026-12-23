export type TokenType =
  | "plain"
  | "keyword"
  | "builtin"
  | "funcname"
  | "string"
  | "number"
  | "comment"
  | "operator"
  | "punct"
  | "boolean";

export interface Token {
  type: TokenType;
  value: string;
}

const KEYWORDS = new Set([
  "def",
  "return",
  "if",
  "elif",
  "else",
  "for",
  "in",
  "while",
  "import",
  "from",
  "as",
  "pass",
  "break",
  "continue",
  "and",
  "or",
  "not",
  "is",
]);

const BOOLEANS = new Set(["True", "False", "None"]);

const BUILTINS = new Set([
  "print",
  "len",
  "sum",
  "range",
  "int",
  "str",
  "float",
  "list",
  "dict",
  "append",
  "get",
  "keys",
  "values",
  "items",
  "round",
  "max",
  "min",
]);

export function tokenizePythonLine(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let expectFuncName = false;

  while (i < line.length) {
    const ch = line[i];

    // Comment
    if (ch === "#") {
      tokens.push({ type: "comment", value: line.slice(i) });
      break;
    }

    // Whitespace
    if (ch === " " || ch === "\t") {
      let j = i + 1;
      while (j < line.length && (line[j] === " " || line[j] === "\t")) j++;
      tokens.push({ type: "plain", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // f-string prefix
    if (
      (ch === "f" || ch === "F") &&
      (line[i + 1] === '"' || line[i + 1] === "'")
    ) {
      const quote = line[i + 1];
      let j = i + 2;
      while (j < line.length) {
        if (line[j] === "\\" && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ type: "string", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // String literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === "\\" && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ type: "string", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Number
    if (ch >= "0" && ch <= "9") {
      let j = i + 1;
      while (
        j < line.length &&
        ((line[j] >= "0" && line[j] <= "9") || line[j] === ".")
      ) {
        j++;
      }
      tokens.push({ type: "number", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifier / Keyword / Builtin / Function name
    if (
      (ch >= "a" && ch <= "z") ||
      (ch >= "A" && ch <= "Z") ||
      ch === "_"
    ) {
      let j = i + 1;
      while (
        j < line.length &&
        ((line[j] >= "a" && line[j] <= "z") ||
          (line[j] >= "A" && line[j] <= "Z") ||
          (line[j] >= "0" && line[j] <= "9") ||
          line[j] === "_")
      ) {
        j++;
      }
      const word = line.slice(i, j);
      if (expectFuncName) {
        tokens.push({ type: "funcname", value: word });
        expectFuncName = false;
      } else if (KEYWORDS.has(word)) {
        tokens.push({ type: "keyword", value: word });
        if (word === "def") expectFuncName = true;
      } else if (BOOLEANS.has(word)) {
        tokens.push({ type: "boolean", value: word });
      } else if (BUILTINS.has(word)) {
        tokens.push({ type: "builtin", value: word });
      } else if (line[j] === "(") {
        tokens.push({ type: "funcname", value: word });
      } else {
        tokens.push({ type: "plain", value: word });
      }
      i = j;
      continue;
    }

    // Multi-char operators
    const two = line.slice(i, i + 2);
    if (
      two === "==" ||
      two === "!=" ||
      two === "<=" ||
      two === ">=" ||
      two === "+=" ||
      two === "-=" ||
      two === "*=" ||
      two === "//" ||
      two === "**"
    ) {
      tokens.push({ type: "operator", value: two });
      i += 2;
      continue;
    }

    // Single operators
    if ("=+-*/%<>".includes(ch)) {
      tokens.push({ type: "operator", value: ch });
      i++;
      continue;
    }

    // Punctuation
    if ("()[]{},:.".includes(ch)) {
      tokens.push({ type: "punct", value: ch });
      i++;
      continue;
    }

    tokens.push({ type: "plain", value: ch });
    i++;
  }

  return tokens;
}

export const TOKEN_CLASSES: Record<TokenType, string> = {
  plain: "text-slate-100",
  keyword: "text-violet-300 font-semibold",
  builtin: "text-sky-300",
  funcname: "text-indigo-300 font-medium",
  string: "text-emerald-300",
  number: "text-amber-300",
  comment: "text-slate-500 italic",
  operator: "text-rose-300",
  punct: "text-slate-400",
  boolean: "text-orange-300 font-semibold",
};

