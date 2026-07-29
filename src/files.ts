/**
 * Reading and writing files in the user's project.
 *
 * The plugin webview has no filesystem, so everything here goes through Node,
 * spawned by `shell.exec` in the project directory. Relative paths are
 * therefore relative to the project root.
 *
 * Content is always passed as **base64 in an argv slot**, never interpolated
 * into the script text — a style guide is full of quotes, backticks, arrows and
 * newlines, which is exactly what breaks naive string building.
 */
import type { Shell } from './types.ts';

/** UTF-8 safe, chunked so a large document can't blow the call stack. */
export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/** Read a UTF-8 file. Returns null when it doesn't exist or can't be read. */
export async function readFile(shell: Shell, path: string): Promise<string | null> {
  const script =
    "try{process.stdout.write(require('fs').readFileSync(process.argv[1],'utf8'))}catch(e){process.exit(1)}";
  const result = await shell.exec('node', ['-e', script, path], { timeout: 15 }).catch(() => null);
  return result && result.exit_code === 0 ? result.stdout : null;
}

/** Write a UTF-8 file, creating parent directories as needed. */
export async function writeFile(shell: Shell, path: string, content: string): Promise<void> {
  const script =
    "const fs=require('fs'),p=require('path');" +
    'fs.mkdirSync(p.dirname(process.argv[1]),{recursive:true});' +
    "fs.writeFileSync(process.argv[1],Buffer.from(process.argv[2],'base64').toString('utf8'));";
  const result = await shell.exec('node', ['-e', script, path, toBase64(content)], { timeout: 30 });
  if (result.exit_code !== 0) {
    throw new Error(`Could not write ${path}. ${result.stderr.trim()}`);
  }
}

export interface FileInfo {
  exists: boolean;
  /** Bytes. Only meaningful when `exists`. */
  size: number;
  /** ISO timestamp of the last modification. Empty when the file is new. */
  modified: string;
}

/**
 * Does this file already exist, and how old is it?
 *
 * Used before writing STYLEGUIDE.md so the confirm step can say *what* is
 * about to be replaced rather than just asking "are you sure?".
 */
export async function statFile(shell: Shell, path: string): Promise<FileInfo> {
  const script =
    "const fs=require('fs');" +
    'try{const s=fs.statSync(process.argv[1]);' +
    'process.stdout.write(JSON.stringify({exists:true,size:s.size,modified:s.mtime.toISOString()}))}' +
    'catch(e){process.stdout.write(JSON.stringify({exists:false,size:0,modified:""}))}';
  const result = await shell.exec('node', ['-e', script, path], { timeout: 15 }).catch(() => null);
  if (!result || result.exit_code !== 0) return { exists: false, size: 0, modified: '' };
  try {
    return JSON.parse(lastJsonLine(result.stdout)) as FileInfo;
  } catch {
    return { exists: false, size: 0, modified: '' };
  }
}

/**
 * Append a line to a file, but only if it isn't already there.
 *
 * Idempotent on purpose: pressing "add the pointer" twice should not leave two
 * identical lines in CLAUDE.md.
 */
export async function appendLineOnce(
  shell: Shell,
  path: string,
  lineText: string
): Promise<'added' | 'already-present'> {
  const script =
    "const fs=require('fs');" +
    'const target=process.argv[1];' +
    "const line=Buffer.from(process.argv[2],'base64').toString('utf8');" +
    "let current='';try{current=fs.readFileSync(target,'utf8')}catch(e){}" +
    "if(current.includes(line)){process.stdout.write('already-present')}" +
    "else{const sep=current && !current.endsWith('\\n')?'\\n':'';" +
    "fs.writeFileSync(target,current+sep+(current?'\\n':'')+line+'\\n');" +
    "process.stdout.write('added')}";
  const result = await shell.exec('node', ['-e', script, path, toBase64(lineText)], { timeout: 30 });
  if (result.exit_code !== 0) {
    throw new Error(`Could not update ${path}. ${result.stderr.trim()}`);
  }
  return result.stdout.trim() === 'already-present' ? 'already-present' : 'added';
}

/**
 * The last non-empty line of stdout.
 *
 * Node sometimes prints a warning before our output; parsing the last line
 * keeps a stray "ExperimentalWarning" from breaking a JSON.parse.
 */
export function lastJsonLine(stdout: string): string {
  const lines = stdout.split('\n').map((value) => value.trim()).filter(Boolean);
  return lines[lines.length - 1] ?? '';
}

/** Is `command` on the PATH the app hands to plugins? */
export async function commandExists(shell: Shell, command: string): Promise<boolean> {
  const result = await shell
    .exec('sh', ['-c', `command -v ${command}`], { timeout: 15 })
    .catch(() => null);
  return Boolean(result && result.exit_code === 0 && result.stdout.trim());
}
