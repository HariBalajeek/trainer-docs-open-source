# Trainer Docs

Free, open-source professional document maker for technical trainers, freelancers and independent professionals. MIT licensed. No account, server-side document processing, database, paid API, or third-party JavaScript dependencies.

## Features

- Workshop payment requests, invoices, quotations, expense reimbursements, receipts and formal letters.
- Automatic INR calculations and amount in words; three professional A4 designs.
- Unique invoice/document reference: `INV-YYYYMMDD-TRAINER-NAME-RANDOM_ID`. The 96-bit random suffix is generated when a new document is created; the same draft and its JSON exports retain it. Name and date are reflected in the reference. Choose **New document** to generate a different ID.
- Reusable profile and bank details, saved drafts, JSON import/export.
- Optional trainer photo and PAN card image (JPEG, PNG, WebP; 15 MB input limit). Photos are resized locally; PAN images have a 2,000-pixel maximum long edge.
- PDF: choose **Save PDF** and use the browser/OS native print-to-PDF option. Supporting images are printed on a separate page when included.
- Excel: choose **Save Excel** to download a real .xlsx file. Payment quantities, rates, row formulas and total are editable. PAN card/photo are embedded on a separate Attachments worksheet when enabled. The workbook and PDF filenames use the unique invoice reference. Logo/signature are PDF appearance options.
- Mobile-responsive editor and live preview.

## Local use

With Python installed, from this directory:
 
```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open http://127.0.0.1:8000. Alternatively, serve the public folder with any static web server. No dependency installation or build needed.

## Publish on GitHub and deploy to Vercel

1. Create a **public** GitHub repository (suggested name: trainer-docs).
2. Commit the contents of this folder, including LICENSE and README. Never add actual PAN cards, bank details, private JSON backups, PDFs or XLSX exports to the repository.
3. Import the repo on Vercel. Choose Other as the framework preset if prompted. Keep the supplied vercel.json and use `public` as the output directory. No build command or environment variables are required.
4. Deploy and test in desktop and mobile browsers.

This is a static public tool. Each visitor uses their own browser and cannot see another user's data via the site.

## Privacy

Data is processed in the browser. The app performs no network requests for document content, and has no analytics. Browser localStorage retains profile, bank details and saved drafts on the same origin and device; it is not encrypted and does not sync. Only save information on personal/trusted devices.

PAN card and photo images are optional, processed in memory, and **not saved with local drafts or reusable profiles**. Reattach them after refreshing or opening a saved copy. JSON export explicitly asks whether to include these images. If included, the backup can contain sensitive identity documents. PDF and Excel exports also include selected supporting images only when enabled. Review all files before sending; do not share sensitive documents publicly. Use Clear all saved local data on shared devices.

The tool accepts PAN card images, not PDF attachments. Convert a PDF PAN card to a clear image locally first. The general invoice template is not a specialized GST/tax invoice system.

## Tests

```sh
npm test
```

Uses Node's built-in test runner. Tests check calculations, invoice references, attachment inclusion, local draft privacy, Excel package validity and formula-safe text. For a release, smoke-test the live UI and print-to-PDF flow in Chrome/Safari and mobile. Verify the exported XLSX opens in Excel or a compatible viewer.

## License

MIT. Contributions are welcome.
