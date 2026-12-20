"""Assemble src/ en un seul fichier index.html autonome (polices, image et scripts intégrés)."""
import base64, pathlib, re
root = pathlib.Path(__file__).parent
src = root / "src"
def b64(p, mime): return f"data:{mime};base64," + base64.b64encode((root / p).read_bytes()).decode()
css = (src / "style.css").read_text()
css = re.sub(r"url\(\.\./fonts/([^)]+)\)", lambda m: "url(" + b64("fonts/" + m.group(1), "font/woff2") + ")", css)
html = (src / "index.html").read_text()
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + css + "\n</style>")
coa = b64("assets/armoiries.png", "image/png")
def inline(name, body): return f'<script src="{name}"></script>', "<script>\n" + body + "\n</script>"
for name in ["assets.js", "data.js", "i18n.js", "docx.js", "app.js"]:
    body = f'window.COA_SRC = "{coa}";' if name == "assets.js" else (src / name).read_text()
    a, b = inline(name, body)
    assert a in html, name
    html = html.replace(a, b)
assert "</script" not in "".join((src / n).read_text() for n in ["data.js", "i18n.js", "docx.js", "app.js"])
(root / "index.html").write_text(html)
print("index.html", len(html) // 1024, "Ko")
