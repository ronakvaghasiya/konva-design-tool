# Neon Sample (Fabric.js)

Open **neon-sample.html** in the browser (or via dev server: http://localhost:5173/neon-sample.html).

## Setup

1. **productOptions.json** – Place your `productOptions.json` in this directory (`public/`) so the sample can load it at `./productOptions.json`. If missing, the sample still runs with default font/size and shows an error in the status bar.

2. **Font files** – Place all `.ttf` font files in the same directory as `neon-sample.html` (i.e. `public/`). The sample loads fonts by the `font_url` entries in product options (e.g. `anjelika rose.ttf`, `aerolite.ttf`).

## Features

- **Tabs**: Fonts, Sizes, Colors (from product options and fixed color list).
- **Add New Line**: Adds a text line (max 5); default text "Your Text", default font "anjelika rose", default size Large.
- **Delete**: Select a text object and press Delete or Backspace.
- **Rulers**: Top = width in product inches; right = height in product inches.
- **Line regions**: Each of the 5 lines has a fixed vertical band; text is clamped so it does not overlap or leave the canvas.
- **Real font scaling**: Size buttons (Small … Supersized) apply scaling from product option `font_sizes` (per-font, per-size character dimensions in inches).
