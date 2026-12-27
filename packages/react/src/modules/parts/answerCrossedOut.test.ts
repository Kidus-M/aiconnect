// The words an answer crosses out between two pairs of tildes, such as an old price, and the tildes that stay text.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inlineRuns } from './answerInline.ts';

test('words between two pairs of tildes are crossed out, and hold bold words and a link', () => {
  assert.deepEqual(inlineRuns('Now ~~$40~~ **$30**'), [
    { kind: 'text', text: 'Now ' },
    { kind: 'del', runs: [{ kind: 'text', text: '$40' }] },
    { kind: 'text', text: ' ' },
    { kind: 'strong', runs: [{ kind: 'text', text: '$30' }] },
  ]);
  assert.deepEqual(inlineRuns('**~~$40~~ $30**'), [{
    kind: 'strong', runs: [{ kind: 'del', runs: [{ kind: 'text', text: '$40' }] }, { kind: 'text', text: ' $30' }],
  }]);
  assert.deepEqual(inlineRuns('~~**old** [page](https://example.com/p)~~'), [{
    kind: 'del',
    runs: [
      { kind: 'strong', runs: [{ kind: 'text', text: 'old' }] },
      { kind: 'text', text: ' ' },
      { kind: 'link', runs: [{ kind: 'text', text: 'page' }], href: 'https://example.com/p' },
    ],
  }]);
});

test('tildes that cross nothing out stay as they are written', () => {
  for (const text of ['~5 km or ~10 km', '~~$40', '~~$40~', '~~ $40 ~~', '~~~~', 'a ~~~ b', 'cd ~/a and ~/b']) {
    assert.equal(inlineRuns(text).map((run) => (run.kind === 'text' ? run.text : `<${run.kind}>`)).join(''), text);
  }
  assert.deepEqual(inlineRuns('\x60~~a~~\x60'), [{ kind: 'code', text: '~~a~~' }]);
  assert.deepEqual(inlineRuns('~~use \x60a~~b\x60 now~~'), [{
    kind: 'del',
    runs: [{ kind: 'text', text: 'use ' }, { kind: 'code', text: 'a~~b' }, { kind: 'text', text: ' now' }],
  }]);
});
