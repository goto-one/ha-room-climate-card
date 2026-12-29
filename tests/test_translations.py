#!/usr/bin/env python3
"""Regression tests for build-time localization, using isolated source copies."""
from pathlib import Path
import json
import shutil
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from build import translations
from translation_keys import collect_keys, referenced_keys


class TranslationCoverageTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.src = Path(self.temp.name) / 'src'
        shutil.copytree(ROOT / 'src', self.src)
        self.catalog = self.src / 'translations.json'

    def modify(self, name, old, new):
        path = self.src / name
        text = path.read_text(encoding='utf-8')
        self.assertIn(old, text)
        path.write_text(text.replace(old, new, 1), encoding='utf-8')

    def edit_catalog(self, edit):
        messages = json.loads(self.catalog.read_text(encoding='utf-8'))
        edit(messages)
        self.catalog.write_text(json.dumps(messages, ensure_ascii=False), encoding='utf-8')

    def assert_missing(self, key, location):
        self.edit_catalog(lambda messages: messages.pop(key))
        with self.assertRaisesRegex(ValueError, 'missing .*' + location):
            translations(self.src)

    def test_complete_source_catalog(self):
        messages = translations(self.src)
        self.assertTrue(messages)
        self.assertEqual(set(messages), set(referenced_keys(self.src)))
        self.assertTrue(all(len(variants) == 6 for variants in messages.values()))

    def test_missing_direct_call_in_all_languages(self):
        self.assert_missing('Ungültige Konfiguration', r'card\.js:')

    def test_missing_nested_template_interpolation(self):
        self.assert_missing('Luftfeuchtigkeit', r'card\.js:')

    def test_missing_editor_helper_key(self):
        self.assert_missing('Stufe {n} entfernen', r'editor-previews\.js:')

    def test_missing_html_text(self):
        self.assert_missing('Raum und Sensoren', r'templates/editor\.html:')

    def test_missing_html_accessibility_attribute(self):
        self.assert_missing('Darstellungsvorschau auf Schachbrettmuster', r'templates/editor\.html:')

    def test_missing_html_picker_label(self):
        self.assert_missing('Temperatur außen', r'templates/editor\.html:')

    def test_missing_default_message(self):
        self.assert_missing('Lüften empfohlen', r'constants\.js:')

    def test_missing_icon_preset(self):
        self.assert_missing('Kinderzimmer', r'constants\.js:')

    def test_new_html_text_requires_translation(self):
        self.modify('templates/editor.html', '<legend>Raum und Sensoren</legend>', '<legend>Neuer Text</legend>')
        with self.assertRaisesRegex(ValueError, r"missing 'Neuer Text'.*templates/editor\.html:"):
            translations(self.src)

    def test_new_icon_preset_requires_translation(self):
        self.modify('constants.js', "['mdi:sofa', 'Wohnen']", "['mdi:sofa', 'Wohnbereich']")
        with self.assertRaisesRegex(ValueError, r"missing 'Wohnbereich'.*constants\.js:"):
            translations(self.src)

    def test_unresolved_dynamic_key_rejected(self):
        self.modify('editor-pickers.js', "oEditor._tr('Passende Sensoren')", 'oEditor._tr(sUnvalidatedKey)')
        with self.assertRaisesRegex(ValueError, r'editor-pickers\.js:.*unresolved translation key'):
            translations(self.src)

    def test_changed_dynamic_default_key_rejected(self):
        self.modify('card.js', '`ventilation_${sStatus}_text`', '`different_${sStatus}_text`')
        with self.assertRaisesRegex(ValueError, r'card\.js:.*unresolved translation key'):
            translations(self.src)

    def test_unchecked_alias_rejected(self):
        self.modify('card.js', "function moreInfo(", "const fnOther = translate;\nfunction moreInfo(")
        with self.assertRaisesRegex(ValueError, 'unsupported translator reference'):
            translations(self.src)

    def test_card_template_text_requires_runtime_translation(self):
        self.modify('templates/card.html', '<span class="name"></span>', '<span class="name">Neuer Text</span>')
        with self.assertRaisesRegex(ValueError, 'must use runtime localization'):
            translations(self.src)

    def test_empty_variant_rejected(self):
        self.edit_catalog(lambda messages: messages['Raumname'].__setitem__(0, '  '))
        with self.assertRaisesRegex(ValueError, 'missing translation'):
            translations(self.src)

    def test_missing_variant_rejected(self):
        self.edit_catalog(lambda messages: messages['Raumname'].pop())
        with self.assertRaisesRegex(ValueError, 'expected six translations'):
            translations(self.src)

    def test_placeholder_multiplicity_rejected(self):
        self.edit_catalog(lambda messages: messages['Stufe {n} entfernen'].__setitem__(0, 'Remove {n} {n}'))
        with self.assertRaisesRegex(ValueError, 'placeholder mismatch'):
            translations(self.src)

    def test_duplicate_catalog_key_rejected(self):
        self.catalog.write_text('{"Klima": [], "Klima": []}', encoding='utf-8')
        with self.assertRaisesRegex(ValueError, 'Duplicate translation key'):
            translations(self.src)

    def test_unused_key_rejected(self):
        self.edit_catalog(lambda messages: messages.__setitem__('Unbenutzter Schlüssel', ['unused'] * 6))
        with self.assertRaisesRegex(ValueError, 'unused .*Unbenutzter Schlüssel'):
            translations(self.src)

    def test_language_column_order_rejected(self):
        self.modify('constants.js', "['de', 'en', 'fr'", "['de', 'fr', 'en'")
        with self.assertRaisesRegex(ValueError, 'language order'):
            translations(self.src)

    def test_lexer_ignores_comments_and_literal_text_but_reads_interpolation(self):
        source = "// translate(lang, 'comment')\nconst x = `translate(lang, 'literal') ${translate(lang, 'real')}`;"
        self.assertEqual(set(collect_keys(source, 'sample.js', set())), {'real'})


if __name__ == '__main__':
    unittest.main(verbosity=2)
