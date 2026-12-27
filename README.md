# Ansnicore Invoice Generator

A standalone client-specific invoice editor. The main branch remains Trainer Docs; deploy this branch as a separate Vercel project with output directory `public` and no build command.

- Freelance invoice only, prefilled recipient Ansnicore Solutions.
- Trainer name, invoice date and time; filenames use these values in `INV-TRAINER-NAME-YYYYMMDD-HHMM` format. No generated invoice number is displayed or exported.
- Training honorarium, accommodation and travel expense lines; INR totals and amount in words.
- Optional PAN card, accommodation bill and travel bill images (one image in each slot; PNG, JPEG or WebP up to 15 MB). PDF/Excel exports include selected images.
- A4 preview, PDF via browser print, Excel workbook, and local draft copies. No reusable profile or JSON import/export.
- The local storage key is separate from Trainer Docs. Drafts and bank details are stored unencrypted in the browser; attachments remain in memory and must be selected again after reload. No document uploads to a server.

## Local use

```sh
python3 -m http.server 5500 -d public
````

Open http://localhost:5500. Use `npm test` for automated tests.

Never commit real PAN cards, bank details, invoices or receipt images to GitHub.
