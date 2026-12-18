"""Rebuild the course's offline HTML readers from the canonical .ipynb files."""
from html import escape
from pathlib import Path

import nbformat
from nbconvert import HTMLExporter

ROOT = Path(__file__).resolve().parents[1] / "public" / "practice"
exporter = HTMLExporter(template_name="basic", exclude_input_prompt=True,
                        exclude_output_prompt=True)


def page(title, navigation, content):
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | CS4308 practice</title><link rel="stylesheet" href="reader.css">
</head><body><a class="skip" href="#main">Skip to content</a>
<header><div class="mast"><b>CS4308 / Graph Machine Learning</b>{navigation}</div></header>
{content}</body></html>
"""


cards = []
for path in sorted(ROOT.glob("week-*.ipynb")):
    notebook = nbformat.read(path, as_version=4)
    nbformat.validate(notebook)
    meta = notebook.metadata.cs4308
    title = escape(meta.title)
    week = f"Week {meta.week:02d}"
    body, _ = exporter.from_notebook_node(notebook)
    jumps = []
    for cell in notebook.cells:
        if cell.cell_type == "markdown" and cell.source.startswith("## "):
            heading = escape(cell.source.splitlines()[0][3:])
            jumps.append(f'<li><a href="#cell-id={cell.id}">{heading}</a></li>')
    navigation = '<nav><a href="index.html">All weeks</a> ' + (
        f'<a class="download" download href="{path.name}">Download .ipynb</a></nav>')
    sidebar = '<aside><nav aria-label="Notebook sections"><b>In this notebook</b><ul>' + ''.join(jumps) + '</ul></nav></aside>'
    reader = f'<div class="reader">{sidebar}<main id="main"><p class="week">{week} / Practice</p>{body}</main></div>'
    path.with_suffix(".html").write_text(page(title, navigation, reader), encoding="utf-8")
    cards.append(f'<li><a href="{path.stem}.html"><small>{week}</small><strong>{title}</strong></a></li>')

index = '<main id="main" class="library"><h1>Practice notebooks</h1><p>Each week has four tasks planned for 3 hours 30 minutes. Read the worked starter cells here, or download a notebook to run and edit in JupyterLab.</p><ol class="weeks">' + ''.join(cards) + '</ol></main>'
(ROOT / "index.html").write_text(page("Practice notebooks", '<a href="/">Course slides</a>', index), encoding="utf-8")
