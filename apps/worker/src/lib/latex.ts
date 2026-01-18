import path from 'path';
import fs from 'fs-extra';
import { type CompileRequest, type ResolutionConfig } from '@resogen/shared';

export function writeToLatexFiles(
  latexResolution: CompileRequest,
  folder: string,
) {
  const { resolution } = latexResolution;
  const { headers, preambles, operatives } = resolution;

  fs.writeFileSync(
    path.join(folder, 'resolution', 'preams.tex'),
    `${wrapPreambles(preambles)}\n`,
  );
  fs.writeFileSync(
    path.join(folder, 'resolution', 'operatives.tex'),
    `${wrapOperatives(operatives)}\n`,
  );
  fs.writeFileSync(
    path.join(folder, 'resolution', 'headers.tex'),
    `${getConfig(headers)}\n`,
  );
}

function wrapPreambles(preambles: string[]): string {
  return preambles
    .map(cleanString)
    .map((preamble) => wrapInOperator('pream', preamble))
    .join('\n\n');
}

/**
 * LaTeX special characters that must be escaped to prevent injection attacks.
 * These characters have special meaning in LaTeX and could be exploited
 * to execute arbitrary commands (e.g., \write18 for shell execution).
 */
const LATEX_SPECIAL_CHARS: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '{': '\\{',
  '}': '\\}',
  $: '\\$',
  '&': '\\&',
  '#': '\\#',
  '%': '\\%',
  _: '\\_',
  '^': '\\textasciicircum{}',
  '~': '\\textasciitilde{}',
  '<': '\\textless{}',
  '>': '\\textgreater{}',
  '|': '\\textbar{}',
  '"': '\\textquotedbl{}',
};

/**
 * Escapes a string for safe use in LaTeX documents.
 * This prevents LaTeX injection attacks by escaping all special characters.
 */
function escapeLatex(str: string): string {
  if (typeof str !== 'string') {
    return '';
  }

  let result = '';
  for (const char of str) {
    result += LATEX_SPECIAL_CHARS[char] ?? char;
  }
  return result.trim();
}

/**
 * Sanitizes a string for LaTeX by escaping special characters.
 * @deprecated Use escapeLatex instead - kept for backwards compatibility
 */
function cleanString(str: string): string {
  return escapeLatex(str);
}

function wrapOperatives(operatives: string[]): string {
  return operatives
    .map(cleanString)
    .map((operative) => wrapInOperator('operative', operative))
    .join('\n\n');
}

function wrapInOperator(operator: string, content: string): string {
  const split = content.split(' ');

  if (split.length === 0) {
    return '';
  }

  const head = split[0];
  const tail = split.slice(1).join(' ');

  return `\\${operator}{${head}}{${tail}}`;
}

function getConfig(config: ResolutionConfig): string {
  return (
    `\\resNum{${cleanString(config.resolutionNumber)}}\n` +
    `\\resDate{${cleanString(config.date)}}\n` +
    `\\resYear{${cleanString(config.resolutionYear)}}\n` +
    `\\committee{${cleanString(config.committee)}}\n` +
    `\\seqNum{${cleanString(config.sequenceNumber)}}\n` +
    `\\meetingNum{${cleanString(config.meetingNumber)}}\n`
  );
}
