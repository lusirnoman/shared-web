import { test } from 'node:test';
import assert from 'node:assert/strict';
import { duplicateNames, normalizeName } from '../../src/static/js/catalog/entity-duplicates.js';

const options = [
  { id: '1', name: 'Acme Press' },
  { id: '2', name: 'Café Games (pending)' },
  { id: '3', name: 'Other' },
];

test('a name matches ignoring case', () => {
  assert.deepEqual(duplicateNames('ACME press', options, 'pending'), ['Acme Press']);
});

test('surrounding whitespace is ignored', () => {
  assert.deepEqual(duplicateNames('  Acme Press \n', options, 'pending'), ['Acme Press']);
});

test('an own pending record matches on its name without the marker suffix', () => {
  assert.deepEqual(duplicateNames('café games', options, 'pending'), ['Café Games (pending)']);
});

test('the suffix comes from the caller, so another marker word works', () => {
  const localized = [{ id: '9', name: 'Spiele (ausstehend)' }];
  assert.deepEqual(duplicateNames('Spiele', localized, 'ausstehend'), ['Spiele (ausstehend)']);
  assert.deepEqual(duplicateNames('Spiele', localized, 'pending'), []);
});

test('composed and decomposed accents match each other', () => {
  const typed = 'Café Games';
  assert.equal(normalizeName(typed), normalizeName('Café Games'));
  assert.deepEqual(duplicateNames(typed, options, 'pending'), ['Café Games (pending)']);
});

test('a partial name is not a match', () => {
  assert.deepEqual(duplicateNames('Acme', options, 'pending'), []);
});

test('an empty or blank name matches nothing', () => {
  assert.deepEqual(duplicateNames('', options, 'pending'), []);
  assert.deepEqual(duplicateNames('   ', options, 'pending'), []);
});

test('the same listed name is reported once', () => {
  const twice = [options[0], { id: '1b', name: 'Acme Press' }];
  assert.deepEqual(duplicateNames('acme press', twice, 'pending'), ['Acme Press']);
});
