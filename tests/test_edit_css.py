"""catalog-web's edit pages take their file-input and layout rules from edit.css."""
from pathlib import Path

CSS = (Path(__file__).parent.parent / "src/static/css/catalog/edit.css").read_text()


def test_hidden_file_input_stays_focusable_and_its_label_shows_the_ring():
    block = CSS.split(".file-input-hidden {", 1)[1].split("}", 1)[0]
    assert "display: none" not in block
    ring = CSS.split("label:has(~ .file-input-hidden:focus-visible) {", 1)[1].split("}", 1)[0]
    assert "outline: 2px solid" in ring


def test_cover_column_keeps_the_left_on_wide_screens_with_the_form_first_in_the_dom():
    wide = CSS.split("@media (min-width: 721px) {", 1)[1]
    assert ".new-volume-page.detail-layout > .detail-cover-column" in wide
    assert ".new-volume-page.detail-layout > .new-volume-main" in wide
    assert "grid-column: 1;" in wide and "grid-column: 2;" in wide
