import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const schema = JSON.parse(
  readFileSync(new URL('../v3/schema/packages.json', import.meta.url), 'utf8'),
);
const packageProperties = schema.properties.packages.items.properties;
const fileProperties = packageProperties.files.items.properties;

const accepts = ({ pattern }, value) => new RegExp(pattern, 'u').test(value);

const safePaths = [
  'example.auf',
  'plugins/example.auf',
  'plugins\\example.auf',
  '日本語 フォルダ/ファイル.txt',
  '.',
  './a',
  'a/',
  'a..b/c',
  '...',
  'a/...',
  '..a',
  'a..',
  'ab:c',
  'dir/C:',
];
const unsafePaths = [
  '',
  '/a',
  '\\a',
  '\\\\server\\share',
  'C:/a',
  'c:a',
  '..',
  '../a',
  '..\\a',
  'a/..',
  'a/../b',
  'a\\..\\b',
  'a\u2028b/../c',
  'a\nb',
  'a\u0000',
  'a\n',
  '\u007f',
];

for (const name of ['filename', 'archivePath']) {
  test(`files[].${name} accepts only relative paths that stay in the folder`, () => {
    assert.deepEqual(
      [...safePaths, ...unsafePaths].filter((value) =>
        accepts(fileProperties[name], value),
      ),
      safePaths,
    );
  });
}

test('installer accepts only a file name', () => {
  const fileNames = ['setup.exe', 'セットアップ 1.0.exe', '...', '..a', 'C:'];
  const others = ['', '.', '..', 'a/b', 'a\\b', '/a', 'a\n', 'a\u007f'];
  assert.deepEqual(
    [...fileNames, ...others].filter((value) =>
      accepts(packageProperties.installer, value),
    ),
    fileNames,
  );
});
