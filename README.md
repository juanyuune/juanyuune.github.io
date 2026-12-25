# juanyuune.github.io

Personal website of **Juan Peter Timothy Yuune**, PhD researcher in bioinformatics at Yuan Ze University, Taiwan. My research uses protein language models for immunology.

**Visit: <https://juanyuune.github.io/>**

[![Juan Yuune beside a 3D immune protein](share.jpg)](https://juanyuune.github.io/)

## What is on the site

- Research, papers, work and contact details, in English and Chinese, with light and dark themes
- A 3D immune protein (HLA-A\*02 with its peptide), drawn from the real atom positions in PDB entry 5C0B
- A peptide search over real epitopes from the Immune Epitope Database (IEDB)
- A portrait drawn as thousands of dots in 3D

## How it is built

Plain HTML, CSS and JavaScript, with [three.js](https://threejs.org/) for the 3D. There is no build step. GitHub Pages serves the `main` branch.

```
index.html          the page: text, styles and navigation
share.jpg           link preview picture
assets/
  js/               3D molecule scene and dot portrait
  data/             atom positions, epitopes and portrait dots
  images/           icon, publication pictures, still pictures for when 3D is off
```

To see it on your own computer:

```
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Data sources

- Protein structure: [PDB 5C0B](https://www.rcsb.org/structure/5C0B)
- Epitopes: [Immune Epitope Database](https://www.iedb.org/)

## Contact

[LinkedIn](https://www.linkedin.com/in/juanyuune/) · [Google Scholar](https://scholar.google.com/citations?user=XKrc0Z0AAAAJ) · [ORCID](https://orcid.org/0009-0001-0492-8434)
