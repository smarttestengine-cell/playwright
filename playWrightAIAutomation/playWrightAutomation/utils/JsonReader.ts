import * as fs from 'fs';
import * as path from 'path';

/**
 * JsonReader — Centralised utility for reading JSON files at runtime.
 *
 * Usage:
 *   import { readJson, readTestConfig, readTestData } from '../utils/JsonReader';
 *
 *   const config = readTestConfig();               // reads testdata/config.json
 *   const users  = readTestData('testUsers.json'); // reads testdata/testUsers.json
 *   const custom = readJson<MyType>('/abs/path/to/file.json');
 *
 * Why runtime reads instead of ESM import assertions?
 *   ESM dynamic JSON imports require `assert { type: 'json' }` and specific Node flags.
 *   fs.readFileSync works correctly in both CommonJS and ESM environments.
 */

/**
 * Read any JSON file and parse it into the given type.
 * @param filePath Absolute path OR a path relative to process.cwd()
 */
export function readJson<T = any>(filePath: string): T {
  const resolved = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), filePath);

  const raw = fs.readFileSync(resolved, 'utf8');
  return JSON.parse(raw) as T;
}

/**
 * Read a file from the `testdata/` directory.
 * @param filename  Filename only (e.g. 'config.json', 'testUsers.json')
 */
export function readTestData<T = any>(filename: string): T {
  return readJson<T>(path.join(process.cwd(), 'testdata', filename));
}

/**
 * Convenience shortcut — returns the parsed `testdata/config.json`.
 */
export function readTestConfig(): { testConfig: Record<string, any> } {
  return readTestData<{ testConfig: Record<string, any> }>('config.json');
}
