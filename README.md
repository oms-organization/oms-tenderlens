# OMS TenderLens
**Evidence-first opportunity and application readiness assistant — technology by OMS IT.**

TenderLens is a self-contained, browser-based workplace efficiency prototype. It helps entrepreneurs and small businesses turn pasted opportunity notices into a traceable review, using a small local multinomial Naive Bayes category classifier and transparent text-matching rules. It is not an authoritative eligibility checker, a tender portal, or a generative AI service.

## Try it locally
1. Run `python -m http.server 8080 --directory public` from this folder.
2. Open http://localhost:8080.
3. Load the illustrative notice (fictional) or paste a public notice and its HTTPS source URL.
4. Mark available/missing/not-checked evidence. Review exact quotes and line references, optional items and potential blockers.
5. Download the plain text report; optionally save or clear the review on this device.

Never paste confidential documents or personal identifiers. The app does not validate or retrieve a source URL, send your text to a model or third party, or submit applications. Verify all requirements, amendments, fee and deadline information yourself. The small handcrafted training set and rules limit recall and accuracy. The illustrative example is not real procurement evidence.

## Structure
- `public/`: static HTML, styling, browser modules and cover image.
- `tests/`: local logic and browser acceptance tests.
- `docs/`: actual validation and AWS skill provenance.
- `amplify.jsonc`: intended AWS Amplify Gen 3 static deployment configuration.

## Test
Requires Node.js with built-in test runner for logic tests:
```bash
node --test tests/engine.test.mjs
```
For browser acceptance, install Python Playwright and use a compatible Chromium executable (set `CHROMIUM_PATH` if necessary):
```bash
python tests/browser_acceptance.py
```
The sample dataset is fictional. Tests are local and do not prove real-world tender eligibility.

## AWS Amplify deployment (pending)
The official AWS Agent Toolkit's Amplify skill v3 was installed and used for the static architecture and configuration. See [the provenance record](docs/AMPLIFY-PROVENANCE.md). The project uses no backend or paid model API. No AWS resources have been created or hosted URL verified.

After account owner confirms the free plan, signs in securely with the official AWS CLI, and checks account region and existing app names:
```bash
aws --version
aws amplifygen3 app list --region us-east-1 --no-cli-pager
aws amplifygen3 create --name oms-tenderlens --region us-east-1
aws amplifygen3 deploy --prebuilt public --region us-east-1
```
Only create a new app if one does not already exist. Verify the actual returned deployment URL and its functionality. Verify costs/limits before deployment; do not enter credentials in chat, code or the public repository. Production and competition submission remain pending.

## License
MIT license for this newly authored prototype, proposed for the owner's public release. AWS tools and skill are upstream third-party software under their own license; the toolkit is not distributed in this archive. No association with, or endorsement by, AWS is claimed.
