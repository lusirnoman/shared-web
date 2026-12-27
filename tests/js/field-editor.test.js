import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { initFieldEditor } from '../../src/static/js/catalog/field-editor.js';

const html = `<form id="f" data-field-editor data-session-fields-url="/s/fields">
  <div class="field-row" data-field="title" data-field-type="line">
    <h1 class="field-display">Rusthaven</h1>
    <input class="field-input" name="title" value="Rusthaven" hidden>
    <button type="button" class="field-edit-trigger">edit</button>
    <button type="button" class="field-accept-trigger" hidden>ok</button>
    <button type="button" class="field-cancel-trigger" hidden>no</button>
  </div>
  <div class="field-row" data-field="notes" data-field-type="block">
    <p class="field-display">Old</p>
    <textarea class="field-input" name="notes" hidden>Old</textarea>
    <button type="button" class="field-edit-trigger">edit</button>
    <button type="button" class="field-accept-trigger" hidden>ok</button>
    <button type="button" class="field-cancel-trigger" hidden>no</button>
  </div>
</form>`;

function setup() {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  const calls = [];
  dom.window.fetch = (url, init) => {
    calls.push({ url, init });
    return Promise.resolve({ ok: true });
  };
  initFieldEditor(document.getElementById('f'));
  const row = (field) => document.querySelector(`.field-row[data-field="${field}"]`);
  const q = (field, sel) => row(field).querySelector(sel);
  const click = (field, sel) => q(field, sel).dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  return { dom, q, click, calls };
}

test('edit shows the control and hides the display', () => {
  const { q, click } = setup();
  click('title', '.field-edit-trigger');
  assert.equal(q('title', '.field-input').hidden, false);
  assert.equal(q('title', '.field-display').hidden, true);
  assert.equal(q('title', '.field-accept-trigger').hidden, false);
});

test('accept shows the new value and saves it to the session', () => {
  const { q, click, calls } = setup();
  click('notes', '.field-edit-trigger');
  q('notes', '.field-input').value = 'New text';
  click('notes', '.field-accept-trigger');
  assert.equal(q('notes', '.field-display').textContent, 'New text');
  assert.equal(q('notes', '.field-input').hidden, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, '/s/fields');
  assert.deepEqual(JSON.parse(calls[0].init.body), { notes: 'New text' });
});

test('cancel restores the original value and saves nothing', () => {
  const { q, click, calls } = setup();
  click('title', '.field-edit-trigger');
  q('title', '.field-input').value = 'Changed';
  click('title', '.field-cancel-trigger');
  assert.equal(q('title', '.field-input').value, 'Rusthaven');
  assert.equal(q('title', '.field-display').hidden, false);
  assert.equal(calls.length, 0);
});

test('Enter commits a line field and does not submit the form', () => {
  const { dom, q, click, calls } = setup();
  click('title', '.field-edit-trigger');
  q('title', '.field-input').value = 'Renamed';
  const event = new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  q('title', '.field-input').dispatchEvent(event);
  assert.equal(event.defaultPrevented, true);
  assert.equal(q('title', '.field-display').textContent, 'Renamed');
  assert.equal(calls.length, 1);
});

test('Enter in a block field does not commit', () => {
  const { dom, q, click, calls } = setup();
  click('notes', '.field-edit-trigger');
  q('notes', '.field-input').dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  assert.equal(q('notes', '.field-input').hidden, false);
  assert.equal(calls.length, 0);
});

test('leaving a line field cancels it after a short delay', async () => {
  const { dom, q, click } = setup();
  click('title', '.field-edit-trigger');
  q('title', '.field-input').value = 'Abandoned';
  q('title', '.field-input').dispatchEvent(new dom.window.Event('blur'));
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(q('title', '.field-input').value, 'Rusthaven');
  assert.equal(q('title', '.field-input').hidden, true);
});
