# PartGauge CAD Preflight Benchmark & Zero-Upload CSP Verifier

[![Live Air-Gapped Workbench](https://img.shields.io/badge/Live%20Tool-partgauge.berylapps.com-06b6d4)](https://partgauge.berylapps.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](./LICENSE)

Open-source **`.DXF` / `.STEP` / `.IGES` RFQ test packs**, **OpenCASCADE WebAssembly geometry accuracy benchmarks**, and an **independent Playwright zero-upload & Content-Security-Policy audit script** for **[PartGauge](https://partgauge.berylapps.com/)** — a 100% browser-local CAD preflight, 1-click DXF Auto-Fix, 3D assembly BOM, 2D sheet nesting, and quoting workbench built for ITAR/NDA job shops.

---

## Free Browser-Local Tools (Zero Login, Zero Uploads, Works Offline)

- **Full Workbench (Mixed `.ZIP`/`.DXF`/`.STEP`/`.IGES`)**: https://partgauge.berylapps.com/
- **1-Click DXF Auto-Fix & Layer Cleaner**: https://partgauge.berylapps.com/dxf-cleaner-auto-repair/
- **DXF Cut Length & Pierce Count Calculator**: https://partgauge.berylapps.com/dxf-cut-length-calculator/
- **DXF Open Contour & Duplicate Line Checker**: https://partgauge.berylapps.com/dxf-open-contour-checker/
- **3D STEP / IGES Volume, Billet Box & Metal Weight Calculator**: https://partgauge.berylapps.com/step-volume-weight-calculator/

Single-file inspection and 1-click DXF Auto-Fix are **free forever** with no account required. Install as an offline desktop PWA and disconnect Wi-Fi/Ethernet — all parsing, repair, nesting, Excel `.xlsx`, and PDF generation run strictly inside your local Web Worker + WASM sandbox.

---

## Verified WebAssembly Geometry Accuracy (`benchmarks/wasm-benchmark-baseline.json`)

Measured locally on Node v22 (`occt-import-js` OpenCASCADE WASM + `dxf-parser`):

| Test Case | Analytical Ground Truth | Measured Locally | Accuracy / Performance |
| :--- | :--- | :--- | :--- |
| Clean `.DXF` plate (`100×50 mm` + 4 × `r=5 mm` holes) | `425.6637 mm` cut length, `5` pierces | `425.6637 mm`, `5` pierces, `0` defects | **`0.000001%` error** |
| Defective `.DXF` plate (`0.5 mm` open gap + 2 dup lines) | `2` open endpoints, `2` duplicate segments | `2` open endpoints, `2` duplicates | **`100%` defect detection** |
| Batch `50` `.DXF` files (`220` entities/file) | — | `22.16 ms` total (`0.44 ms/file`) | `9.22 MB` heap |
| ISO `.STEP` cube (`300×300×300 mm`) | `27,000,000 mm³` vol / `540,000 mm²` area | `27,000,000 mm³` / `540,000 mm²` | **`0.000%` error**, `6.89 ms/file` |
| CAX-IF 18-part `.STEP` assembly (`as1_pe_203.stp`) | `18` meshes, `3,848` triangles | `88.67 ms/file` (20-file loop) | `85.02 MB` RSS |

---

## Verify Zero-Upload & Strict CSP Yourself

Don't take any web tool's "zero upload" claim on trust. PartGauge locks its CAD Web Worker with a dedicated `Content-Security-Policy` header (`default-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'; connect-src 'self'`).

Run our standalone Playwright audit against `https://partgauge.berylapps.com/`:

```bash
npm install playwright
node scripts/verify-zero-upload-csp.mjs
```

It opens the live site, loads the built-in 8-part mixed `.DXF` + `.STEP` + `.IGES` RFQ pack, runs 1-click DXF Auto-Fix, exports both `.xlsx` and `.pdf`, and asserts:
- `cadUploadBytesSent === 0`
- `nonGetRequests.length === 0`
- `workerCsp` locks `connect-src 'self'`

---

## Included Realistic RFQ Test Packs (`samples/`)

1. **`samples/pack1-clean-sheetmetal-rfq/`** — Clean laser-cut sheet-metal plates, arcs, slots, and spline gussets.
2. **`samples/pack2-defective-laser-preflight/`** — Deliberate micro-gaps, open corners, and overlapping duplicate burn lines for testing DXF Auto-Fix.
3. **`samples/pack3-mixed-cnc-rfq/`** — Mixed `.DXF` + 3D `.STEP` (billet, turned round bar, 4-part assembly) + `.IGES` + `sample-bom.csv`.

---

## License

MIT License for all benchmark files, sample CAD packs, and verification scripts in this repository. OpenCASCADE (`occt-import-js`) is licensed under LGPL-2.1.
