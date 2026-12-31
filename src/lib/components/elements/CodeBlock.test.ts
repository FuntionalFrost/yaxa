import { describe, it, expect } from 'vitest';
import { tokenizeCode } from './CodeBlock.svelte';

describe('tokenizeCode', () => {
	it('tokenizes markdown headings correctly', () => {
		const tokens = tokenizeCode('# Hello World', 'markdown');
		expect(tokens).toHaveLength(1);
		expect(tokens[0]).toEqual([
			{ text: '# ', type: 'punctuation' },
			{ text: 'Hello World', type: 'heading' }
		]);
	});

	it('tokenizes typescript keywords and identifiers', () => {
		const tokens = tokenizeCode('const x = 42;', 'typescript');
		expect(tokens).toHaveLength(1);
		const texts = tokens[0].map((t) => t.text);
		expect(texts).toContain('const');
		expect(texts).toContain('x');
		expect(texts).toContain('42');
	});

	it('handles multiline code and empty lines', () => {
		const code = 'line 1\n\nline 3';
		const tokens = tokenizeCode(code, 'plain');
		expect(tokens).toHaveLength(3);
		expect(tokens[1]).toEqual([{ text: '', type: 'plain' }]);
	});

	it('tokenizes python keywords, types, operators, and multiline docstrings', () => {
		const pyCode = `def add(x: int = 1) -> str:
    """
    Multi-line Python docstring
    """
    assert x > 0
    return str(x)`;
		const tokens = tokenizeCode(pyCode, 'python');
		expect(tokens).toHaveLength(6);

		// Line 0: def add(x: int = 1) -> str:
		const line0Types = tokens[0].map((t) => ({ text: t.text, type: t.type }));
		expect(line0Types).toContainEqual({ text: 'def', type: 'keyword' });
		expect(line0Types).toContainEqual({ text: 'add', type: 'function' });
		expect(line0Types).toContainEqual({ text: 'int', type: 'macro' });
		expect(line0Types).toContainEqual({ text: 'str', type: 'macro' });
		expect(line0Types.some((t) => t.text.includes('->'))).toBe(true);
		expect(line0Types.some((t) => t.text.includes('='))).toBe(true);

		// Docstring continuation
		expect(tokens[1].some((t) => t.type === 'string')).toBe(true);
		expect(tokens[2][0].type).toBe('string');
		expect(tokens[3].some((t) => t.type === 'string')).toBe(true);

		// Line 4: assert x > 0
		const line4 = tokens[4].map((t) => ({ text: t.text, type: t.type }));
		expect(line4).toContainEqual({ text: 'assert', type: 'keyword' });
	});

	it('tokenizes Python 3.13+ syntax: type parameters, TypeIs narrowing, match/case and decorators', () => {
		const pyCode = `type Point[T = int] = tuple[T, T]
@deprecated
def is_str(val: object) -> TypeIs[str]:
    match val:
        case str():
            return True
        case _:
            return False`;
		const tokens = tokenizeCode(pyCode, 'python');
		expect(tokens).toHaveLength(8);

		// Line 0: type Point[T = int] = tuple[T, T]
		const line0 = tokens[0].map((t) => ({ text: t.text, type: t.type }));
		expect(line0).toContainEqual({ text: 'type', type: 'keyword' });
		expect(line0).toContainEqual({ text: 'int', type: 'macro' });
		expect(line0).toContainEqual({ text: 'tuple', type: 'macro' });

		// Line 1: @deprecated
		const line1 = tokens[1].map((t) => ({ text: t.text, type: t.type }));
		expect(line1).toContainEqual({ text: '@deprecated', type: 'decorator' });

		// Line 2: def is_str(val: object) -> TypeIs[str]:
		const line2 = tokens[2].map((t) => ({ text: t.text, type: t.type }));
		expect(line2).toContainEqual({ text: 'def', type: 'keyword' });
		expect(line2).toContainEqual({ text: 'TypeIs', type: 'macro' });
		expect(line2).toContainEqual({ text: 'str', type: 'macro' });

		// Line 3 & 4: match / case
		const line3 = tokens[3].map((t) => ({ text: t.text, type: t.type }));
		expect(line3).toContainEqual({ text: 'match', type: 'keyword' });

		const line4 = tokens[4].map((t) => ({ text: t.text, type: t.type }));
		expect(line4).toContainEqual({ text: 'case', type: 'keyword' });
	});

	it('tokenizes tailwind css v4 at-rules, variables and hex colors', () => {
		const cssCode = `@theme {
  --color-primary-500: #ff3e00;
  display: flex;
}`;
		const tokens = tokenizeCode(cssCode, 'css');
		expect(tokens).toHaveLength(4);

		const line0 = tokens[0].map((t) => ({ text: t.text, type: t.type }));
		expect(line0).toContainEqual({ text: '@theme', type: 'directive' });

		const line1 = tokens[1].map((t) => ({ text: t.text, type: t.type }));
		expect(line1).toContainEqual({ text: '--color-primary-500', type: 'macro' });
		expect(line1).toContainEqual({ text: '#ff3e00', type: 'number' });

		const line2 = tokens[2].map((t) => ({ text: t.text, type: t.type }));
		expect(line2).toContainEqual({ text: 'display', type: 'keyword' });
	});

	it('tokenizes svelte 5 runes and control flow blocks', () => {
		const svelteCode = `let count = $state(0);
{#if count > 0}
  <span>Positive</span>
{/if}`;
		const tokens = tokenizeCode(svelteCode, 'svelte');
		expect(tokens).toHaveLength(4);

		const line0 = tokens[0].map((t) => ({ text: t.text, type: t.type }));
		expect(line0).toContainEqual({ text: '$state', type: 'rune' });

		const line1 = tokens[1].map((t) => ({ text: t.text, type: t.type }));
		expect(line1).toContainEqual({ text: '{#if', type: 'directive' });

		const line3 = tokens[3].map((t) => ({ text: t.text, type: t.type }));
		expect(line3).toContainEqual({ text: '{/if', type: 'directive' });
	});

	it('tokenizes json object keys separately from string values', () => {
		const jsonCode = '{\n  "version": "2.0.2"\n}';
		const tokens = tokenizeCode(jsonCode, 'json');
		expect(tokens).toHaveLength(3);

		const line1 = tokens[1].map((t) => ({ text: t.text, type: t.type }));
		expect(line1).toContainEqual({ text: '"version"', type: 'attr' });
		expect(line1).toContainEqual({ text: '"2.0.2"', type: 'string' });
	});

	it('tokenizes bash environment variables and flags', () => {
		const bashCode = 'curl -s -L $API_URL --output file.txt';
		const tokens = tokenizeCode(bashCode, 'bash');
		expect(tokens).toHaveLength(1);

		const line0 = tokens[0].map((t) => ({ text: t.text, type: t.type }));
		expect(line0).toContainEqual({ text: 'curl', type: 'keyword' });
		expect(line0).toContainEqual({ text: '$API_URL', type: 'macro' });
		expect(line0).toContainEqual({ text: '--output', type: 'attr' });
	});

	it('maintains multiline block comments in typescript', () => {
		const tsCode = `/*
 * Description of function
 */
function test() {}`;
		const tokens = tokenizeCode(tsCode, 'typescript');
		expect(tokens).toHaveLength(4);
		expect(tokens[0][0].type).toBe('comment');
		expect(tokens[1][0].type).toBe('comment');
		expect(tokens[2][0].type).toBe('comment');
		expect(tokens[3].some((t) => t.text === 'function' && t.type === 'keyword')).toBe(true);
	});

	it('supports ES2026 and TypeScript 6 keywords, utility types, and modern numeric separators', () => {
		const modernCode = `import defer * as mod from './heavy-module';
using file = openFile();
class Service {
  accessor count = 0;
  override process() {}
}
function check(val: unknown): asserts val is string {
  if (typeof val !== 'string') throw new Error();
}
const amount = 1_000_000n;
const mask = 0xFF_AA_00;
type TaskResult = Awaited<Promise<Record<string, unknown>>>;`;

		const tokens = tokenizeCode(modernCode, 'typescript');
		expect(tokens.length).toBeGreaterThan(5);

		// Line 0: import defer
		const line0 = tokens[0].map((t) => ({ text: t.text, type: t.type }));
		expect(line0).toContainEqual({ text: 'import', type: 'keyword' });
		expect(line0).toContainEqual({ text: 'defer', type: 'keyword' });

		// Line 1: using file
		const line1 = tokens[1].map((t) => ({ text: t.text, type: t.type }));
		expect(line1).toContainEqual({ text: 'using', type: 'keyword' });

		// Line 3: accessor count
		const line3 = tokens[3].map((t) => ({ text: t.text, type: t.type }));
		expect(line3).toContainEqual({ text: 'accessor', type: 'keyword' });

		// Line 4: override process
		const line4 = tokens[4].map((t) => ({ text: t.text, type: t.type }));
		expect(line4).toContainEqual({ text: 'override', type: 'keyword' });

		// Line 6: asserts val is string
		const line6 = tokens[6].map((t) => ({ text: t.text, type: t.type }));
		expect(line6).toContainEqual({ text: 'asserts', type: 'keyword' });
		expect(line6).toContainEqual({ text: 'is', type: 'keyword' });
		expect(line6).toContainEqual({ text: 'unknown', type: 'macro' });
		expect(line6).toContainEqual({ text: 'string', type: 'macro' });

		// Line 9: amount = 1_000_000n
		const line9 = tokens[9].map((t) => ({ text: t.text, type: t.type }));
		expect(line9).toContainEqual({ text: '1_000_000n', type: 'number' });

		// Line 10: mask = 0xFF_AA_00
		const line10 = tokens[10].map((t) => ({ text: t.text, type: t.type }));
		expect(line10).toContainEqual({ text: '0xFF_AA_00', type: 'number' });

		// Line 11: Awaited utility type
		const line11 = tokens[11].map((t) => ({ text: t.text, type: t.type }));
		expect(line11).toContainEqual({ text: 'Awaited', type: 'macro' });
	});

	it('tokenizes YAML keys, anchors, aliases, tags, booleans and document markers', () => {
		const yamlCode = `---
# App configuration
name: "yaxa-app"
version: 2.1
enabled: true
maintenance: off
defaults: &base_config
  timeout: 30
production: *base_config
tag_demo: !custom_tag
created_at: 2026-10-27`;

		const tokens = tokenizeCode(yamlCode, 'yaml');
		expect(tokens).toHaveLength(11);

		// Line 0: ---
		expect(tokens[0][0]).toEqual({ text: '---', type: 'punctuation' });

		// Line 1: # App configuration
		expect(tokens[1][0]).toEqual({ text: '# App configuration', type: 'comment' });

		// Line 2: name: "yaxa-app"
		const line2 = tokens[2].map((t) => ({ text: t.text, type: t.type }));
		expect(line2).toContainEqual({ text: 'name', type: 'attr' });
		expect(line2).toContainEqual({ text: '"yaxa-app"', type: 'string' });

		// Line 4: enabled: true
		const line4 = tokens[4].map((t) => ({ text: t.text, type: t.type }));
		expect(line4).toContainEqual({ text: 'enabled', type: 'attr' });
		expect(line4).toContainEqual({ text: 'true', type: 'keyword' });

		// Line 5: maintenance: off
		const line5 = tokens[5].map((t) => ({ text: t.text, type: t.type }));
		expect(line5).toContainEqual({ text: 'maintenance', type: 'attr' });
		expect(line5).toContainEqual({ text: 'off', type: 'keyword' });

		// Line 6: defaults: &base_config
		const line6 = tokens[6].map((t) => ({ text: t.text, type: t.type }));
		expect(line6).toContainEqual({ text: 'defaults', type: 'attr' });
		expect(line6).toContainEqual({ text: '&base_config', type: 'macro' });

		// Line 8: production: *base_config
		const line8 = tokens[8].map((t) => ({ text: t.text, type: t.type }));
		expect(line8).toContainEqual({ text: 'production', type: 'attr' });
		expect(line8).toContainEqual({ text: '*base_config', type: 'macro' });

		// Line 9: tag_demo: !custom_tag
		const line9 = tokens[9].map((t) => ({ text: t.text, type: t.type }));
		expect(line9).toContainEqual({ text: 'tag_demo', type: 'attr' });
		expect(line9).toContainEqual({ text: '!custom_tag', type: 'directive' });

		// Line 10: created_at: 2026-10-27
		const line10 = tokens[10].map((t) => ({ text: t.text, type: t.type }));
		expect(line10).toContainEqual({ text: 'created_at', type: 'attr' });
		expect(line10).toContainEqual({ text: '2026-10-27', type: 'number' });
	});

	it('tokenizes TOML table headers, keys, dates, and multiline strings', () => {
		const tomlCode = `[server]
port = 8080
enabled = true
started = 1979-05-27T07:32:00Z
bio = """
Hello World
Multilined
"""`;

		const tokens = tokenizeCode(tomlCode, 'toml');
		expect(tokens).toHaveLength(8);

		// Line 0: [server]
		expect(tokens[0][0]).toEqual({ text: '[server]', type: 'directive' });

		// Line 1: port = 8080
		const line1 = tokens[1].map((t) => ({ text: t.text, type: t.type }));
		expect(line1).toContainEqual({ text: 'port', type: 'attr' });
		expect(line1).toContainEqual({ text: '8080', type: 'number' });

		// Line 2: enabled = true
		const line2 = tokens[2].map((t) => ({ text: t.text, type: t.type }));
		expect(line2).toContainEqual({ text: 'enabled', type: 'attr' });
		expect(line2).toContainEqual({ text: 'true', type: 'keyword' });

		// Line 3: started = 1979-05-27T07:32:00Z
		const line3 = tokens[3].map((t) => ({ text: t.text, type: t.type }));
		expect(line3).toContainEqual({ text: 'started', type: 'attr' });
		expect(line3).toContainEqual({ text: '1979-05-27T07:32:00Z', type: 'number' });

		// Multiline string across lines 4, 5, 6, 7
		expect(tokens[4].some((t) => t.type === 'string')).toBe(true);
		expect(tokens[5][0].type).toBe('string');
		expect(tokens[6][0].type).toBe('string');
		expect(tokens[7].some((t) => t.type === 'string')).toBe(true);
	});

	it('tokenizes Rust attributes, macros, lifetimes, and standard types to Tier 1 standard', () => {
		const rustCode = `#[derive(Debug, Clone)]
pub fn process<'a>(name: &'a str) -> Option<String> {
    let items: Vec<i32> = vec![1, 2, 3];
    println!("Processed: {}", name);
    Some(name.to_string())
}`;

		const tokens = tokenizeCode(rustCode, 'rust');
		expect(tokens).toHaveLength(6);

		// Line 0: #[derive(Debug, Clone)]
		expect(tokens[0][0].type).toBe('decorator');

		// Line 1: pub fn process<'a>(name: &'a str) -> Option<String>
		const line1 = tokens[1].map((t) => ({ text: t.text, type: t.type }));
		expect(line1).toContainEqual({ text: 'pub', type: 'keyword' });
		expect(line1).toContainEqual({ text: 'fn', type: 'keyword' });
		expect(line1).toContainEqual({ text: "'a", type: 'macro' });
		expect(line1).toContainEqual({ text: 'str', type: 'macro' });
		expect(line1).toContainEqual({ text: 'Option', type: 'macro' });
		expect(line1).toContainEqual({ text: 'String', type: 'macro' });

		// Line 2: let items: Vec<i32> = vec![1, 2, 3];
		const line2 = tokens[2].map((t) => ({ text: t.text, type: t.type }));
		expect(line2).toContainEqual({ text: 'Vec', type: 'macro' });
		expect(line2).toContainEqual({ text: 'i32', type: 'macro' });
		expect(line2).toContainEqual({ text: 'vec!', type: 'macro' });

		// Line 3: println!("...")
		const line3 = tokens[3].map((t) => ({ text: t.text, type: t.type }));
		expect(line3).toContainEqual({ text: 'println!', type: 'macro' });

		// Line 4: Some(...)
		const line4 = tokens[4].map((t) => ({ text: t.text, type: t.type }));
		expect(line4).toContainEqual({ text: 'Some', type: 'macro' });
	});

	it('tokenizes Go built-in functions and primitive types to Tier 1 standard', () => {
		const goCode = `package main
func NewBuffer(size int) (error, any) {
    buf := make([]byte, size)
    println(len(buf))
    return nil, buf
}`;

		const tokens = tokenizeCode(goCode, 'go');
		expect(tokens).toHaveLength(6);

		// Line 0: package main
		expect(tokens[0].some((t) => t.text === 'package' && t.type === 'keyword')).toBe(true);

		// Line 1: func NewBuffer(size int) (error, any)
		const line1 = tokens[1].map((t) => ({ text: t.text, type: t.type }));
		expect(line1).toContainEqual({ text: 'func', type: 'keyword' });
		expect(line1).toContainEqual({ text: 'int', type: 'macro' });
		expect(line1).toContainEqual({ text: 'error', type: 'macro' });
		expect(line1).toContainEqual({ text: 'any', type: 'macro' });

		// Line 2: make([]byte)
		const line2 = tokens[2].map((t) => ({ text: t.text, type: t.type }));
		expect(line2).toContainEqual({ text: 'make', type: 'function' });
		expect(line2).toContainEqual({ text: 'byte', type: 'macro' });

		// Line 3: len(buf)
		const line3 = tokens[3].map((t) => ({ text: t.text, type: t.type }));
		expect(line3).toContainEqual({ text: 'len', type: 'function' });
	});

	it('tokenizes SQL DDL, constraints, clauses, and data types to Tier 1 standard', () => {
		const sqlCode = `CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
SELECT id, email FROM users WHERE id IS NOT NULL ORDER BY created_at DESC LIMIT 10;`;

		const tokens = tokenizeCode(sqlCode, 'sql');
		expect(tokens).toHaveLength(7);

		// Line 0: CREATE TABLE users (
		const line0 = tokens[0].map((t) => ({ text: t.text.toUpperCase(), type: t.type }));
		expect(line0).toContainEqual({ text: 'CREATE', type: 'keyword' });
		expect(line0).toContainEqual({ text: 'TABLE', type: 'keyword' });

		// Line 1: id UUID PRIMARY KEY DEFAULT ...
		const line1 = tokens[1].map((t) => ({ text: t.text.toUpperCase(), type: t.type }));
		expect(line1).toContainEqual({ text: 'UUID', type: 'macro' });
		expect(line1).toContainEqual({ text: 'PRIMARY', type: 'keyword' });
		expect(line1).toContainEqual({ text: 'KEY', type: 'keyword' });
		expect(line1).toContainEqual({ text: 'DEFAULT', type: 'keyword' });

		// Line 2: VARCHAR
		const line2 = tokens[2].map((t) => ({ text: t.text.toUpperCase(), type: t.type }));
		expect(line2).toContainEqual({ text: 'VARCHAR', type: 'macro' });
		expect(line2).toContainEqual({ text: 'NOT', type: 'keyword' });
		expect(line2).toContainEqual({ text: 'NULL', type: 'keyword' });
		expect(line2).toContainEqual({ text: 'UNIQUE', type: 'keyword' });

		// Line 3: JSONB
		const line3 = tokens[3].map((t) => ({ text: t.text.toUpperCase(), type: t.type }));
		expect(line3).toContainEqual({ text: 'JSONB', type: 'macro' });

		// Line 4: TIMESTAMPTZ
		const line4 = tokens[4].map((t) => ({ text: t.text.toUpperCase(), type: t.type }));
		expect(line4).toContainEqual({ text: 'TIMESTAMPTZ', type: 'macro' });

		// Line 6: SELECT query
		const line6 = tokens[6].map((t) => ({ text: t.text.toUpperCase(), type: t.type }));
		expect(line6).toContainEqual({ text: 'SELECT', type: 'keyword' });
		expect(line6).toContainEqual({ text: 'FROM', type: 'keyword' });
		expect(line6).toContainEqual({ text: 'WHERE', type: 'keyword' });
		expect(line6).toContainEqual({ text: 'ORDER', type: 'keyword' });
		expect(line6).toContainEqual({ text: 'BY', type: 'keyword' });
		expect(line6).toContainEqual({ text: 'DESC', type: 'keyword' });
		expect(line6).toContainEqual({ text: 'LIMIT', type: 'keyword' });
	});

	it('tokenizes GraphQL queries, variables, directives, and scalar types to Tier 1 standard', () => {
		const gqlCode = `query GetUser($userId: ID!, $withDetails: Boolean = true) {
  user(id: $userId) {
    id
    name
    email @include(if: $withDetails)
  }
}`;

		const tokens = tokenizeCode(gqlCode, 'graphql');
		expect(tokens).toHaveLength(7);

		// Line 0: query GetUser($userId: ID!, $withDetails: Boolean = true)
		const line0 = tokens[0].map((t) => ({ text: t.text, type: t.type }));
		expect(line0).toContainEqual({ text: 'query', type: 'keyword' });
		expect(line0).toContainEqual({ text: '$userId', type: 'macro' });
		expect(line0).toContainEqual({ text: 'ID', type: 'macro' });
		expect(line0).toContainEqual({ text: '$withDetails', type: 'macro' });
		expect(line0).toContainEqual({ text: 'Boolean', type: 'macro' });

		// Line 4: email @include(if: $withDetails)
		const line4 = tokens[4].map((t) => ({ text: t.text, type: t.type }));
		expect(line4).toContainEqual({ text: '@include', type: 'decorator' });
	});

	it('tokenizes markup alias as HTML/XML tags and attributes', () => {
		const markupCode = `<svg viewBox="0 0 24 24"><path d="M0 0" /></svg>`;
		const tokens = tokenizeCode(markupCode, 'markup');
		const line0 = tokens[0].map((t) => ({ text: t.text, type: t.type }));
		expect(line0).toContainEqual({ text: '<svg', type: 'tag' });
		expect(line0).toContainEqual({ text: 'viewBox', type: 'attr' });
		expect(line0).toContainEqual({ text: '</svg', type: 'tag' });
	});

	it('tokenizes PowerShell comments, variables, type accelerators, cmdlets, parameters, and operators', () => {
		const psCode = `<#
Multiline block comment
#>
# Single line comment
param([string]$Path = $env:PATH)
$items = Get-ChildItem -Path $Path -Recurse
if ($items -ne $null -and $true) { Write-Output $items }`;

		const tokens = tokenizeCode(psCode, 'powershell');
		expect(tokens[0][0].type).toBe('comment');
		expect(tokens[1][0].type).toBe('comment');
		expect(tokens[2][0].type).toBe('comment');
		expect(tokens[3][0].type).toBe('comment');

		const line4 = tokens[4].map((t) => ({ text: t.text, type: t.type }));
		expect(line4).toContainEqual({ text: 'param', type: 'keyword' });
		expect(line4).toContainEqual({ text: '[string]', type: 'macro' });
		expect(line4).toContainEqual({ text: '$Path', type: 'macro' });
		expect(line4).toContainEqual({ text: '$env:PATH', type: 'macro' });

		const line5 = tokens[5].map((t) => ({ text: t.text, type: t.type }));
		expect(line5).toContainEqual({ text: 'Get-ChildItem', type: 'function' });
		expect(line5).toContainEqual({ text: '-Path', type: 'attr' });
		expect(line5).toContainEqual({ text: '-Recurse', type: 'attr' });

		const line6 = tokens[6].map((t) => ({ text: t.text, type: t.type }));
		expect(line6).toContainEqual({ text: '-ne', type: 'keyword' });
		expect(line6).toContainEqual({ text: '$null', type: 'keyword' });
		expect(line6).toContainEqual({ text: '-and', type: 'keyword' });
		expect(line6).toContainEqual({ text: '$true', type: 'keyword' });
	});

	it('tokenizes C23 and C++23 preprocessor directives, attributes, types, and keywords', () => {
		const c23Code = `#include <stdio.h>
#elifdef __STDC_VERSION__
[[nodiscard]] constexpr uint32_t add_one(typeof_unqual(1) x) {
  return x == 0 ? 0 : nullptr;
}`;
		const cTokens = tokenizeCode(c23Code, 'c23');
		expect(cTokens[0]).toContainEqual({ text: '#include', type: 'directive' });
		expect(cTokens[0]).toContainEqual({ text: '<stdio.h>', type: 'string' });
		expect(cTokens[1]).toContainEqual({ text: '#elifdef', type: 'directive' });
		expect(cTokens[2]).toContainEqual({ text: '[[nodiscard]]', type: 'decorator' });
		expect(cTokens[2]).toContainEqual({ text: 'constexpr', type: 'keyword' });
		expect(cTokens[2]).toContainEqual({ text: 'uint32_t', type: 'macro' });
		expect(cTokens[2]).toContainEqual({ text: 'typeof_unqual', type: 'keyword' });
		expect(cTokens[3]).toContainEqual({ text: 'nullptr', type: 'keyword' });

		const cpp23Code = `#include <print>
template <typename T>
concept Printable = requires(T t) { t; };
[[likely]] consteval auto make() -> std::expected<int, int> { co_yield 1; }`;
		const cppTokens = tokenizeCode(cpp23Code, 'cpp23');
		expect(cppTokens[0]).toContainEqual({ text: '#include', type: 'directive' });
		expect(cppTokens[0]).toContainEqual({ text: '<print>', type: 'string' });
		expect(cppTokens[2]).toContainEqual({ text: 'concept', type: 'keyword' });
		expect(cppTokens[2]).toContainEqual({ text: 'requires', type: 'keyword' });
		expect(cppTokens[3]).toContainEqual({ text: '[[likely]]', type: 'decorator' });
		expect(cppTokens[3]).toContainEqual({ text: 'consteval', type: 'keyword' });
		expect(cppTokens[3]).toContainEqual({ text: 'std', type: 'macro' });
		expect(cppTokens[3]).toContainEqual({ text: 'expected', type: 'macro' });
		expect(cppTokens[3]).toContainEqual({ text: 'co_yield', type: 'keyword' });
	});

	it('tokenizes Mermaid diagrams, Jinja2 templates, and Obsidian .canvas JSON', () => {
		const mermaidCode = `%% Flow diagram
flowchart TD
  subgraph Core
    A[Start] -->|Yes| B[Done]
  end`;
		const mTokens = tokenizeCode(mermaidCode, 'mermaid');
		expect(mTokens[0][0]).toEqual({ text: '%% Flow diagram', type: 'comment' });
		expect(mTokens[1]).toContainEqual({ text: 'flowchart', type: 'keyword' });
		expect(mTokens[1]).toContainEqual({ text: 'TD', type: 'keyword' });
		expect(mTokens[2]).toContainEqual({ text: 'subgraph', type: 'keyword' });
		expect(mTokens[3]).toContainEqual({ text: '-->', type: 'punctuation' });
		expect(mTokens[3]).toContainEqual({ text: '|Yes|', type: 'string' });
		expect(mTokens[4]).toContainEqual({ text: 'end', type: 'keyword' });

		const jinjaCode = `{#
Multiline template comment
#}
{% for item in items %}
  <div>{{ item.name | upper }}</div>
{% endfor %}`;
		const jTokens = tokenizeCode(jinjaCode, 'jinja2');
		expect(jTokens[0][0].type).toBe('comment');
		expect(jTokens[1][0].type).toBe('comment');
		expect(jTokens[2][0].type).toBe('comment');
		expect(jTokens[3]).toContainEqual({ text: '{%', type: 'directive' });
		expect(jTokens[3]).toContainEqual({ text: 'for', type: 'keyword' });
		expect(jTokens[3]).toContainEqual({ text: 'in', type: 'keyword' });
		expect(jTokens[3]).toContainEqual({ text: '%}', type: 'directive' });
		expect(jTokens[4]).toContainEqual({ text: '<div', type: 'tag' });
		expect(jTokens[4]).toContainEqual({ text: '{{', type: 'directive' });
		expect(jTokens[4]).toContainEqual({ text: 'upper', type: 'function' });
		expect(jTokens[4]).toContainEqual({ text: '}}', type: 'directive' });
		expect(jTokens[5]).toContainEqual({ text: 'endfor', type: 'keyword' });

		const canvasCode = `{"nodes": [{"id": "n1", "type": "text"}]}`;
		const canvasTokens = tokenizeCode(canvasCode, 'canvas');
		expect(canvasTokens[0]).toContainEqual({ text: '"nodes"', type: 'attr' });
		expect(canvasTokens[0]).toContainEqual({ text: '"n1"', type: 'string' });
	});

	it('tokenizes TypeScript 7.1 import source, Python 3.14/3.15 lazy imports & t-strings, and Svelte 5 {@attach}', () => {
		const ts71Code = `import source wasmMod from './mod.wasm';
declare module "*" with { type: "text" }`;
		const tsTokens = tokenizeCode(ts71Code, 'typescript');
		expect(tsTokens[0]).toContainEqual({ text: 'import', type: 'keyword' });
		expect(tsTokens[0]).toContainEqual({ text: 'source', type: 'keyword' });
		expect(tsTokens[1]).toContainEqual({ text: 'declare', type: 'keyword' });

		const py315Code = `lazy import pandas as pd
lazy from pathlib import Path
msg: Template = t"Hello {name}"`;
		const pyTokens = tokenizeCode(py315Code, 'python');
		expect(pyTokens[0]).toContainEqual({ text: 'lazy', type: 'keyword' });
		expect(pyTokens[0]).toContainEqual({ text: 'import', type: 'keyword' });
		expect(pyTokens[1]).toContainEqual({ text: 'lazy', type: 'keyword' });
		expect(pyTokens[1]).toContainEqual({ text: 'from', type: 'keyword' });
		expect(pyTokens[2]).toContainEqual({ text: 'Template', type: 'macro' });
		expect(pyTokens[2]).toContainEqual({ text: 't"Hello {name}"', type: 'string' });

		const svelteCode = `<div {@attach fromAction(tooltip)}>Hi</div>`;
		const svelteTokens = tokenizeCode(svelteCode, 'svelte');
		expect(svelteTokens[0]).toContainEqual({ text: '{@attach', type: 'directive' });
	});

	it('tokenizes JSDoc @tags and {Type} annotations inside /** ... */ while keeping /* ... */ plain', () => {
		const jsdocCode = `/* plain @param {string} comment */
/**
 * Fetches a user by id.
 * @param {string} id - User identifier
 * @returns {Promise<number>} Status code
 * @deprecated Use getUserV2 instead
 */`;
		const tokens = tokenizeCode(jsdocCode, 'typescript');
		expect(tokens[0]).toEqual([{ text: '/* plain @param {string} comment */', type: 'comment' }]);
		expect(tokens[3]).toContainEqual({ text: '@param', type: 'decorator' });
		expect(tokens[3]).toContainEqual({ text: '{string}', type: 'macro' });
		expect(tokens[4]).toContainEqual({ text: '@returns', type: 'decorator' });
		expect(tokens[4]).toContainEqual({ text: '{Promise<number>}', type: 'macro' });
		expect(tokens[5]).toContainEqual({ text: '@deprecated', type: 'decorator' });
	});

	it('tokenizes Java, C#, and Kotlin annotations, types, strings, and keywords', () => {
		const javaCode = `/** @param id User id */
public sealed record User(String id) permits Admin {
  @Override
  public Optional<String> label() { return Optional.empty(); }
}`;
		const jTokens = tokenizeCode(javaCode, 'java');
		expect(jTokens[0]).toContainEqual({ text: '@param', type: 'decorator' });
		expect(jTokens[1]).toContainEqual({ text: 'sealed', type: 'keyword' });
		expect(jTokens[1]).toContainEqual({ text: 'record', type: 'keyword' });
		expect(jTokens[1]).toContainEqual({ text: 'String', type: 'macro' });
		expect(jTokens[1]).toContainEqual({ text: 'permits', type: 'keyword' });
		expect(jTokens[2]).toContainEqual({ text: '@Override', type: 'decorator' });
		expect(jTokens[3]).toContainEqual({ text: 'Optional', type: 'macro' });

		const csCode = `#nullable enable
[HttpGet]
public async Task<string> GetAsync(CancellationToken ct) => $"ok";`;
		const csTokens = tokenizeCode(csCode, 'csharp');
		expect(csTokens[0]).toContainEqual({ text: '#nullable', type: 'directive' });
		expect(csTokens[1]).toContainEqual({ text: '[HttpGet]', type: 'decorator' });
		expect(csTokens[2]).toContainEqual({ text: 'async', type: 'keyword' });
		expect(csTokens[2]).toContainEqual({ text: 'Task', type: 'macro' });
		expect(csTokens[2]).toContainEqual({ text: 'string', type: 'macro' });
		expect(csTokens[2]).toContainEqual({ text: 'CancellationToken', type: 'macro' });
		expect(csTokens[2]).toContainEqual({ text: '$"ok"', type: 'string' });

		const ktCode = `@Composable
suspend fun load(items: Flow<String>): Unit {
  data class Item(val name: String)
}`;
		const ktTokens = tokenizeCode(ktCode, 'kotlin');
		expect(ktTokens[0]).toContainEqual({ text: '@Composable', type: 'decorator' });
		expect(ktTokens[1]).toContainEqual({ text: 'suspend', type: 'keyword' });
		expect(ktTokens[1]).toContainEqual({ text: 'fun', type: 'keyword' });
		expect(ktTokens[1]).toContainEqual({ text: 'Flow', type: 'macro' });
		expect(ktTokens[1]).toContainEqual({ text: 'Unit', type: 'macro' });
		expect(ktTokens[2]).toContainEqual({ text: 'data', type: 'keyword' });
		expect(ktTokens[2]).toContainEqual({ text: 'val', type: 'keyword' });
	});
});
