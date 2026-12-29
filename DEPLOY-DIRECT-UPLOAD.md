# Direct Upload deploy (GitHub Actions)

Ready dist tarball: https://drive.google.com/file/d/1qH1sXJgRNueIsPT39fNTTf313KBEsE4w/view?usp=drivesdk
SHA-256: 09983d8c49c003c87ddf7539401763e27ae094b2c69fd0aba3d028c0e65c77c4

The workflow file `.github/workflows/deploy-direct-upload.yml` could not be
pushed by the Muse GitHub App (403: no workflows permission). Add it manually
on this branch via GitHub web UI (Add file -> Create new file), then add
repository secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, then run
Actions -> "Deploy ready dist (Direct Upload)" -> Run workflow.
