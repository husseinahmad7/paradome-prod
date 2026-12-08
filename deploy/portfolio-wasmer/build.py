"""Build the public portfolio shell without the Django application or its data."""
import argparse
import re
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "HusseinAh"
ORIGIN = "https://paradome.pythonanywhere.com"
SLUGS = (
    "cod-reconcile", "supplier-stock-check", "client-onboarding", "renewal-tracker",
    "arabic-subtitle-qa", "restore-evidence", "slot-waitlist",
)
ASSET_EXTENSIONS = {".avif", ".css", ".csv", ".html", ".ico", ".jpg", ".jpeg", ".js", ".json", ".mjs",
                    ".pdf", ".png", ".srt", ".svg", ".txt", ".vtt", ".webp", ".woff2"}
SKIP_DIRS = {"tests", "test", "node_modules", "docs"}


def render(source: str, include_demos: bool) -> tuple[str, set[str]]:
    assets = set(re.findall(r"{% static '([^']+)' %}", source))
    source = re.sub(r"{% static '([^']+)' %}", r"static/\1", source)
    source = source.replace("{% load static %}", "")
    source = source.replace(' nonce="{{ CSP_NONCE }}"', "")
    source, labs = re.subn(r"{% if engineering_lab_enabled %}(.*?){% endif %}", r"\1", source, flags=re.S)
    if labs != 1:
        raise ValueError(f"Expected one engineering-lab link, got {labs}")

    nav_demo = '<a class="portfolio-button" href="' + ORIGIN + '/#section-intro">Try demo on ParaDome</a>'
    hero_demo = '<a class="portfolio-button" href="' + ORIGIN + '/#section-intro">Try ParaDome on original site</a>'
    source, forms = re.subn(
        r'<form class="demo-form(?: demo-form-nav)?" method="post" action="{% url \'users:demo_login\' %}">.*?</form>',
        lambda m: nav_demo if "demo-form-nav" in m[0] else hero_demo,
        source,
        flags=re.S,
    )
    if forms != 2:
        raise ValueError(f"Expected two ParaDome login forms, got {forms}")
    source = source.replace("{% url 'engineering:index' %}", ORIGIN + "/engineering/")

    def toggle_link(match):
        if include_demos:
            return match.group(1)
        return match.group(2)

    source, count = re.subn(
        r"{% if portfolio_demos_available %}(.*?){% else %}(.*?){% endif %}", toggle_link, source, flags=re.S
    )
    if count != len(SLUGS) or "{%" in source or "{{" in source:
        raise ValueError("Unexpected Django template tags: review the static exporter.")
    if not include_demos:
        source = source.replace("· Interactive demo</p>", "· Demo by request</p>")
    return source, assets


def copy_public_demo(src: Path, dest: Path):
    if not (src / "index.html").is_file() or src.is_symlink():
        raise ValueError(f"Missing demo entry point: {src}")
    for path in src.rglob("*"):
        relative = path.relative_to(src)
        if path.is_symlink():
            raise ValueError(f"Unexpected symlink in demo: {path}")
        if (not path.is_file() or path.suffix.lower() not in ASSET_EXTENSIONS or
                any(part.startswith(".") or part in SKIP_DIRS for part in relative.parts) or
                path.name.lower() in {"license.txt", "package.json", "package-lock.json"} or
                ".test." in path.name or ".spec." in path.name):
            continue
        target = dest / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)


def build(out: Path, demos: Path | None):
    template = (SITE / "templates/HusseinAh/myPortfolio.html").read_text(encoding="utf-8")
    page, assets = render(template, demos is not None)
    if out.exists():
        raise ValueError(f"Choose a fresh output directory (already exists: {out}).")
    out.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix="portfolio-export-", dir=out.parent) as temp:
        stage = Path(temp) / "public"
        stage.mkdir()
        (stage / "index.html").write_text(page, encoding="utf-8")
        for asset in sorted(assets):
            destination = stage / "static" / asset
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(SITE / "static" / asset, destination)
        if demos is not None:
            for slug in SLUGS:
                copy_public_demo(demos / slug, stage / "demos" / slug)
        stage.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--demos-dir", type=Path, help="directory containing seven reviewed static demo exports")
    mode.add_argument("--portfolio-only", action="store_true", help="build without demo assets; cards offer inquiry")
    parser.add_argument("--out", type=Path, default=Path(__file__).parent / "public")
    args = parser.parse_args()
    build(args.out, args.demos_dir)
    print(f"Portfolio ready in {args.out}")


if __name__ == "__main__":
    main()
