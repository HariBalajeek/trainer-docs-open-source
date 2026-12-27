# Ansnicore Invoice Generator

A standalone client-specific invoice editor. The main branch remains Trainer Docs; deploy this branch as a separate Vercel project with output directory `public` and no build command.

- Freelance invoice only, prefilled recipient Ansnicore Solutions.
- Trainer name and mandatory contact number, invoice date and time; filenames use these values in `INV-TRAINER-NAME-YYYYMMDD-HHMM` format. No generated invoice number is displayed or exported.
- Type of Training in additional information; optional PAN number in bank details. Training honorarium, accommodation and travel expense lines; INR totals and amount in words.
- Optional PAN card (one image), accommodation bills (up to 10 images), and travel bills (up to 10 images). Select multiple images at once or add them in batches; remove individual receipts or clear a category. PNG, JPEG or WebP up to 15 MB each. PDF/Excel exports include all selected images.
- A4 preview, PDF via browser print, Excel workbook, and one local draft; no saved-document library. No reusable profile or JSON import/export.
- The local storage key is separate from Trainer Docs. Drafts and bank details are stored unencrypted in the browser; PAN number and attachments remain in memory and must be selected again after reload. No document uploads to a server.

## Local use

```sh
python3 -m http.server 5500 -d public
````

Open http://localhost:5500. Use `npm test` for automated tests.

Never commit real PAN cards, bank details, invoices or receipt images to GitHub.

## License and attribution

Copyright (c) 2026 Hari Balajee K — [Devloom Studio](https://devloom.co.in/). Licensed under the MIT License; retain the original copyright and permission notice in copies or substantial portions of the software. See [LICENSE](LICENSE).
