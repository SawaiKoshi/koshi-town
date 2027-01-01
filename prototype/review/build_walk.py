"""Rebuild the offline, single-file review from the actual walking prototype."""
import json
import re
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
    return as_script(page)


def as_script(page):
    """A page as a JavaScript string, safe inside the review's own <script>: no "</script>" or "<!--"
    can end or bend it."""
    return json.dumps(page, ensure_ascii=False).replace("</", "<\\/").replace("<!--", "<\\!--")


STAFF_MODULES = ("staff.mjs", "staff-call.mjs", "staff-call-journal.mjs", "staff-operation-contract.mjs",
                 "staff-operation-journal.mjs", "staff-operation-ui.mjs", "staff-operations.mjs")
STAFF_IMPORT = re.compile(r"from '\./([a-z-]+\.mjs)'")


def staff_module(name):
    """One staff module for the single file, with its imports of the other staff modules renamed.

    A module given as a data: URL cannot resolve "./staff-call.mjs" (a data: URL has no folder), so
    here, and only in review/walk.html, `from './x.mjs'` becomes `from 'omachido-staff/x.mjs'`, a name
    the import map hands the right data: URL. Nothing else changes, and the files in the repository
    stay as they are: the check below turns the names back and compares with the copied file.
    """
    text = (root / "omachido/staff/assets" / name).read_text(encoding="utf-8")
    assert set(STAFF_IMPORT.findall(text)) <= set(STAFF_MODULES), f"{name}: imports a module not copied"
    built = STAFF_IMPORT.sub(r"from 'omachido-staff/\1'", text)
    assert built.replace("from 'omachido-staff/", "from './") == text, f"{name}: the renaming is not reversible"
    assert "'./" not in built and '"./' not in built and "import(" not in built, f"{name}: another relative import"
    return built


def staff_pages():
    """The おまちどう staff pages (prototype/omachido/staff/) as two documents for the tablet's iframe (#33).

    As for the customer page, the stylesheet and the made-up connection go inside. The page's module
    tag becomes an inline `import "./assets/staff.mjs"`, because an import map does not apply to a
    script's src; omachido-staff-demo.js imports the same address, so both get the one module.
    """
    data = lambda text: "data:text/javascript;charset=utf-8," + quote(text, safe="")
    modules = {name: data(staff_module(name)) for name in STAFF_MODULES}
    imports = {f"omachido-staff/{name}": url for name, url in modules.items()}
    imports["./assets/staff.mjs"] = modules["staff.mjs"]
    css = (root / "omachido/staff/assets/staff.css").read_text(encoding="utf-8")
    demo = (root / "omachido-staff-demo.js").read_text(encoding="utf-8")
    pages = {}
    for name in ("index", "login"):
        page = (root / f"omachido/staff/{name}.html").read_text(encoding="utf-8")
        parts = {
            '<link rel="stylesheet" href="assets/staff.css">': "<style>" + css + "</style>",
            '<script src="../../omachido-staff-demo.js"></script>': "<script>" + demo + "</script>",
            '<script type="module" src="assets/staff.mjs"></script>':
                '<script type="importmap">' + json.dumps({"imports": imports}) + '</script>'
                + '<script type="module">import "./assets/staff.mjs";</script>',
        }
        for tag, inline in parts.items():
            # The update steps in prototype/README.md keep these tags; stop here if they changed.
            assert page.count(tag) == 1, f"prototype/omachido/staff/{name}.html: {tag} not found once"
            page = page.replace(tag, inline)
        pages[name] = page
    return "{" + ", ".join(f"{name}: {as_script(page)}" for name, page in pages.items()) + "}"


html = (root / "index.html").read_text(encoding="utf-8")
html = html.replace('<script src="omachido.js"></script>',
                    f'<script>window.omachidoPage = {omachido_page()};</script>'
                    f'<script>window.omachidoStaffPages = {staff_pages()};</script><script src="omachido.js"></script>')
css = (root / "town.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="town.css">', f"<style>{css}</style>")
for name in ("debug.js", "vendor/three.min.js", "neighborhood.js", "town.js", "pisola-room.js", "sister-room.js",
             "omachido-store.js", "omachido-history.js", "omachido.js", "walk.js"):
    script = (root / name).read_text(encoding="utf-8")
    html = html.replace(f'<script src="{name}"></script>', f"<script>{script}</script>")
license_text = (root / "vendor/three-LICENSE.txt").read_text(encoding="utf-8")
(review / "walk.html").write_text(
    html.replace("</body>", f"<!-- Three.js license\n{license_text}\n-->\n</body>"),
    encoding="utf-8",
)
