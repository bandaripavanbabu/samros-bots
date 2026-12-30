"""Check that the site, desktop prompts and downloadable kit use the same reviewed workflows."""
import hashlib
import json
import unittest
from unittest.mock import patch
from zipfile import ZipFile

import connectors
import serve


class Crew(unittest.TestCase):
    def test_bundles(self):
        bots = serve.SITE / 'bots'
        roles = json.loads((serve.ROOT / 'kit/roles.json').read_text())
        self.assertEqual(roles, serve.ROLES)
        self.assertEqual(len(roles), 14)
        archive = bots / 'samros.zip'
        self.assertEqual(hashlib.sha256(archive.read_bytes()).hexdigest(), (bots/'SHA256SUMS').read_text().split()[0])
        research = set()
        with ZipFile(archive) as kit:
            self.assertEqual(json.loads(kit.read('roles.json')), roles)
            for key, role in roles.items():
                entries = connectors.call(dict(op='bundled', role=key))['entries']
                names = {item['name'] for item in entries}
                self.assertGreaterEqual(len(role['workflows']), 2)
                self.assertIn(role['judgment'], entries[0]['body'])
                for name, note in role['workflows'].items():
                    self.assertIn(name, names)
                    self.assertIn(name, role['guides'])
                    self.assertIn(note, entries[0]['body'])
                    base = f'agents/{key}/references/{name}'
                    self.assertTrue(kit.read(base+'.md'))
                    if b'github.com/ScrapeCreators/' in kit.read(base+'.LICENSE.txt'):
                        research.add(name)
        self.assertEqual(len(research), 13)

    def test_runtime(self):
        for key, role in serve.ROLES.items():
            with patch('serve.runtime.draft') as draft:
                serve.generate(dict(role=key, chat=0, engine='hermes', brief='Plan this'))
                prompt = draft.call_args.args[0]['messages'][0]['content']
                for note in role['workflows'].values():
                    self.assertIn(note, prompt)
                self.assertIn(role['judgment'], prompt)
                self.assertNotIn('allowed-tools:', prompt)
                self.assertEqual('ScrapeCreators' in prompt, key == 'vela')
