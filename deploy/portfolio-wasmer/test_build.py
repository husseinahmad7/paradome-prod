"""Run: python -m unittest discover -s deploy/portfolio-wasmer"""
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from build import SLUGS, build


class PortfolioExport(unittest.TestCase):
    def test_portfolio_only_uses_inquiry_for_unbundled_demos(self):
        with TemporaryDirectory() as d:
            out = Path(d) / "public"
            build(out, None)
            text = (out / "index.html").read_text()
            self.assertIn('href="#section-services"', text)
            self.assertIn('id="request-form"', text)
            self.assertIn("Request a demo", text)
            self.assertNotIn('href="demos/', text)
            self.assertNotIn("csrfmiddlewaretoken", text)
            self.assertNotIn("/users/demo-login/", text)
            self.assertIn("https://paradome.pythonanywhere.com/engineering/", text)
            self.assertTrue((out / "static/js/portfolio-services.js").is_file())
            with self.assertRaises(ValueError):
                build(out, None)

    def test_full_export_requires_every_demo_and_excludes_build_inputs(self):
        with TemporaryDirectory() as d:
            base = Path(d)
            demos, out = base / "demos", base / "public"
            demos.mkdir()
            with self.assertRaises(ValueError):
                build(out, demos)
            self.assertFalse(out.exists())
            for slug in SLUGS:
                work = demos / slug
                work.mkdir()
                (work / "index.html").write_text(f"<h1>Fixture: {slug}</h1>")
                (work / ".env.json").write_text("{}")
                (work / "module.test.mjs").write_text("")
            build(out, demos)
            text = (out / "index.html").read_text()
            for slug in SLUGS:
                self.assertIn(f'href="demos/{slug}/"', text)
                work = out / "demos" / slug
                self.assertTrue((work / "index.html").is_file())
                self.assertFalse((work / ".env.json").exists())
                self.assertFalse((work / "module.test.mjs").exists())


if __name__ == "__main__":
    unittest.main()
