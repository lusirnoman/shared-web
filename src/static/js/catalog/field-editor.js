import { safeInit } from './safe-init.js';

/**
 * Inline editing of a form's text fields. Each `.field-row[data-field]` shows its value
 * (`.field-display`) until the edit trigger swaps in the control (`.field-input`). A `line` row
 * (`data-field-type="line"`) commits on Enter and cancels when focus leaves; a `block` row commits
 * only through its accept button, since Enter must add a line. A commit copies the value into the
 * display, hides the control, and saves `{<field>: value}` as JSON to the root's
 * `data-session-fields-url`. Cancel restores the value the row had when the page loaded.
 *
 * Without this script the controls stay hidden and the page shows the values without editing.
 */
export function initFieldEditor(root, win = root.ownerDocument.defaultView) {
  const sessionFieldsURL = root.dataset.sessionFieldsUrl;

  const autosave = (field, value) => {
    win.fetch(sessionFieldsURL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: value }),
      credentials: 'include',
    });
  };

  root.querySelectorAll('.field-row[data-field]').forEach((row) => {
    const field = row.dataset.field;
    const type = row.dataset.fieldType;
    const display = row.querySelector('.field-display');
    const input = row.querySelector('.field-input');
    const editBtn = row.querySelector('.field-edit-trigger');
    const acceptBtn = row.querySelector('.field-accept-trigger');
    const cancelBtn = row.querySelector('.field-cancel-trigger');
    const originalValue = input.value;

    const setEditing = (editing) => {
      display.hidden = editing;
      input.hidden = !editing;
      editBtn.hidden = editing;
      if (acceptBtn) acceptBtn.hidden = !editing;
      if (cancelBtn) cancelBtn.hidden = !editing;
    };
    const commit = () => {
      display.textContent = input.value;
      setEditing(false);
      autosave(field, input.value);
    };
    const cancel = () => {
      input.value = originalValue;
      setEditing(false);
    };

    editBtn.addEventListener('click', () => {
      setEditing(true);
      input.focus();
      if (type === 'line') input.select();
    });
    acceptBtn?.addEventListener('click', commit);
    cancelBtn?.addEventListener('click', cancel);

    if (type === 'line') {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
        }
      });
      // Deferred so a click on accept or cancel, which blurs the input first, runs its own
      // handler before this one. Click-away reads as "changed my mind": cancel, not save.
      input.addEventListener('blur', () => {
        setTimeout(() => {
          if (!input.hidden) cancel();
        }, 150);
      });
    }
  });
}

if (typeof document !== 'undefined') {
  safeInit('[data-field-editor]', (root) => initFieldEditor(root));
}
