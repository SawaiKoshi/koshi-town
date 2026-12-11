"""Rebuild the offline, single-file review from the actual walking prototype."""
import json
from pathlib import Path
from urllib.parse import quote

review = Path(__file__).resolve().parent
root = review.parent


def omachido_page():
    """The おまちどう screen (prototype/omachido/) as one document for the tablet's iframe.

    A page opened from a file cannot load modules from other files, so its stylesheet, the made-up
    connection and both modules go inside it. reception.mjs imports "./prediction-preview.mjs";
    an import map hands it that module from a data: URL. The copied files are used as they are.
    """
    page_dir = root / "omachido"
    page = (page_dir / "index.html").read_text(encoding="utf-8")
    parts = {
        '<link rel="stylesheet" href="static/reception.css">':
            "<style>" + (page_dir / "static/reception.css").read_text(encoding="utf-8") + "</style>",
        '<script src="../omachido-demo.js"></script>':
            "<script>" + (root / "omachido-demo.js").read_text(encoding="utf-8") + "</script>",
        '<script type="module" src="static/reception.mjs"></script>':
            '<script type="importmap">' + json.dumps({"imports": {"./prediction-preview.mjs":
                "data:text/javascript;charset=utf-8,"
                + quote((page_dir / "static/prediction-preview.mjs").read_text(encoding="utf-8"), safe="")}})
            + '</script><script type="module">'
            + (page_dir / "static/reception.mjs").read_text(encoding="utf-8") + "</script>",
    }
    for tag, inline in parts.items():
        # The update steps in prototype/README.md keep these tags; stop here if they changed.
        assert page.count(tag) == 1, f"prototype/omachido/index.html: {tag} not found once"
        page = page.replace(tag, inline)
    # Safe inside the review's own <script>: no "</script>" or "<!--" can end or bend it.
    return json.dumps(page, ensure_ascii=False).replace("</", "<\\/").replace("<!--", "<\\!--")


html = (root / "index.html").read_text(encoding="utf-8")
html = html.replace('<script src="omachido.js"></script>',
                    f'<script>window.omachidoPage = {omachido_page()};</script><script src="omachido.js"></script>')
css = (root / "town.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="town.css">', f"<style>{css}</style>")
for name in ("debug.js", "vendor/three.min.js", "neighborhood.js", "town.js", "pisola-room.js", "omachido.js", "walk.js"):
    script = (root / name).read_text(encoding="utf-8")
    html = html.replace(f'<script src="{name}"></script>', f"<script>{script}</script>")
license_text = (root / "vendor/three-LICENSE.txt").read_text(encoding="utf-8")
(review / "walk.html").write_text(
    html.replace("</body>", f"<!-- Three.js license\n{license_text}\n-->\n</body>"),
    encoding="utf-8",
)
