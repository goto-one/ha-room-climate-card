#!/usr/bin/env python3
"""Guard the sole runtime namespace and all published installation references."""
from pathlib import Path
import json
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
CARD = 'ha-room-temp-humidity-card'
EDITOR = 'ha-room-temp-humidity-card-editor'
ASSET = f'{CARD}.js'


class UniqueElementTests(unittest.TestCase):
    def test_only_one_card_and_one_editor(self):
        source = (ROOT / 'src/constants.js').read_text(encoding='utf-8')
        register = (ROOT / 'src/register.js').read_text(encoding='utf-8')
        self.assertIn(f"const CARD_TYPE = '{CARD}';", source)
        self.assertIn(f"const EDITOR_TYPE = '{EDITOR}';", source)
        self.assertNotIn('LEGACY_', source + register)
        self.assertEqual(register.count('customElements.define('), 2)
        self.assertNotIn('klima-card', register)
        self.assertNotIn('room-climate-card', register)

    def test_manifest_build_and_picker_agree(self):
        manifest = json.loads((ROOT / 'hacs.json').read_text(encoding='utf-8'))
        self.assertEqual(manifest['name'], 'Room Temp & Humidity Card')
        self.assertEqual(manifest['filename'], ASSET)
        self.assertTrue((ROOT / ASSET).is_file())
        self.assertFalse((ROOT / 'klima-card.js').exists())
        register = (ROOT / 'src/register.js').read_text(encoding='utf-8')
        self.assertIn("name: 'Room Temp & Humidity Card'", register)

    def test_example_types(self):
        for path in (ROOT / 'examples').glob('*.yaml'):
            with self.subTest(path=path.name):
                self.assertRegex(path.read_text(encoding='utf-8'), rf'(?m)^type:\s+custom:{CARD}$')

    def test_documented_breaking_migration(self):
        readme = (ROOT / 'README.md').read_text(encoding='utf-8')
        self.assertIn('type: custom:ha-room-temp-humidity-card', readme)
        self.assertIn('### Updating from an earlier version', readme)
        self.assertIn('### Umstieg von einer älteren Version', readme)
        self.assertIn('### Tested on a real Home Assistant installation', readme)
        self.assertIn('### Auf einem echten Home Assistant getestet', readme)
        self.assertIn('**Version 1.5.4**', readme)
        self.assertIn('functionality included in **v1.5.4** was verified', readme)
        self.assertIn('HACS** on a real Home Assistant installation', readme)
        self.assertIn('Die in **v1.5.4** enthaltene', readme)
        self.assertIn('https://raw.githubusercontent.com/goto-one/ha-room-temp-humidity-card/v1.5.4/docs/screenshots/room-light.webp', readme)
        self.assertNotIn('version **1.5.3** was installed through **HACS**', readme)
        self.assertNotIn('utm_source=', readme)
        self.assertNotIn('A real HA update test is still required.', readme)
        self.assertNotIn('The repository must be renamed', readme)
        self.assertNotIn('Before releasing, update the pending HACS catalog PR', readme)
        # Legacy names must be mentioned in migration guidance, but never registered.
        for heading in ('### Updating from an earlier version', '### Umstieg von einer älteren Version'):
            migration = readme.split(heading, 1)[1].split('\n### ', 1)[0]
            self.assertIn('type: custom:klima-card', migration)
            self.assertIn('type: custom:ha-room-temp-humidity-card', migration)
        self.assertNotIn('type: custom:room-climate-card', readme)

    def test_old_names_not_in_production_assets(self):
        asset = (ROOT / ASSET).read_text(encoding='utf-8')
        for old in ('goto-one-room-climate-card', 'klima-card-editor', "'klima-card'", "'room-climate-card'", 'RoomClimateCard'):
            with self.subTest(old=old):
                self.assertNotIn(old, asset)


if __name__ == '__main__':
    unittest.main()
