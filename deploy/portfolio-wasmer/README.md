# Portfolio front page on Wasmer Edge
This packages the existing ParaDome portfolio front page as a static site, with a new Services section.
The original Django install remains untouched. The engineering lab and ParaDome sign-in are links to
the PythonAnywhere site, not migrated Django routes. The existing public résumé and portfolio images
are copied from the repository. No server, customer database, credentials, or booking calendar are included.

## Build and preview
From the repository root, copy the seven reviewed, static demo exports into one directory, preserving these slugs:
`cod-reconcile`, `supplier-stock-check`, `client-onboarding`, `renewal-tracker`, `arabic-subtitle-qa`,
`restore-evidence`, `slot-waitlist`. Massar stays at its current live address.
Run these commands using Python 3.10+:

```sh
python deploy/portfolio-wasmer/build.py --demos-dir /path/to/exports
python -m http.server 8800 --bind 127.0.0.1 --directory deploy/portfolio-wasmer/public
```

Open http://127.0.0.1:8800/#section-services. For a portfolio-only preview, pass `--portfolio-only`
instead; that renders inquiry buttons rather than broken links for the seven unbundled demos.
Every build requires a fresh output directory so a failed bundle cannot appear to succeed with stale files.
The Django template likewise defaults to inquiry buttons; only pass `portfolio_demos_available`
in a deployment that actually serves the seven demo paths.

## Deploy
Follow [Wasmer's static site guide](https://docs.wasmer.io/edge/guides/static-site/) and
[local manifest example](https://docs.wasmer.io/edge/guides/react-static-site/).
Copy `app.yaml.example` and `wasmer.toml.example` to `app.yaml` and `wasmer.toml`, replace the Wasmer owner
with the intended account, and confirm the app name and plan. Wasmer's [pricing page](https://wasmer.io/pricing)
lists Hobby for personal, noncommercial projects. Before publishing a Services page that solicits client work,
verify that the account's plan permits this use. Do not start a paid plan or trial without the owner's approval.
From this directory, after securely authenticating the CLI, run `wasmer deploy`. The two live manifests and the generated
`public/` tree are intentionally ignored by Git. Do not copy credentials or environment files
into the package. Verify the public URL and each demo after publication.

## Inquiries
The form validates input locally, makes a draft, and opens an email application on explicit click.
Nothing leaves the page until the visitor sends it. The copy button works as a fallback; call dates
and time zones are suggestions, not bookings and not calendar availability checks.
