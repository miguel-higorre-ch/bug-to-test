# Bug-to-Test

**Turn an incomplete bug report into a structured, executable Playwright test.**

[![Live demo](https://img.shields.io/badge/live%20demo-pending%20AWS%20deployment-orange)](#demo)
[![Tests](https://img.shields.io/badge/tests-17%20unit%20%2B%2011%20E2E-brightgreen)](#verification)
[![Quality Gate](https://img.shields.io/badge/Quality%20Gate-4%20blocking%20checks-6f42c1)](#what-makes-it-different)
[![GitHub](https://img.shields.io/badge/GitHub-source-181717?logo=github)](https://github.com/miguel-higorre-ch/bug-to-test)

Built for the **Código Facilito × AWS Hackathon — Challenge 5: Workplace productivity**.

## Demo

The public AWS Amplify deployment is **pending**: Lambda, Amplify, and the IAM role have not been provisioned in the AWS account yet. The application is fully implemented and verified locally; the deployment runbook is in [`docs/DEPLOY.md`](docs/DEPLOY.md).

When the Amplify URL is available, it will replace this placeholder:

```text
https://<amplify-app-domain>.amplifyapp.com
```

## Problem and solution

1. Bug reports often arrive as fragments: a title, a screenshot, and a vague sentence.
2. QA and developers spend time reconstructing reproduction steps and environment details.
3. Bug-to-Test accepts a natural-language description or a pasted ticket and offers optional context fields.
4. It returns a structured report, the missing information, and a runnable Playwright test.
5. A deterministic Quality Gate rejects brittle patterns before the test reaches a reviewer.

## Product tour

| Generator workspace | Generated result |
|---|---|
| [![Generator workspace](docs/assets/workspace.png)](docs/assets/workspace.png) | [![Generated result](docs/assets/result.png)](docs/assets/result.png) |

The result view brings the bug analysis, expected vs. actual behavior, reproduction steps, test scenario, missing information, readiness, Quality Gate, and generated script into one place. Screenshots use the built-in sample scenario and a mocked API response; no production data or live model output is shown.

## Architecture

```mermaid
flowchart LR
  U["QA engineer or developer"] -->|"bug text and mode"| FE["React + Vite + TypeScript<br/>hosted on AWS Amplify"]
  FE -->|"POST /generate"| L["AWS Lambda<br/>Node.js 20 · Function URL"]
  L -->|"Converse API"| B["Amazon Bedrock<br/>Nova 2 Lite"]
  B -->|"structured JSON"| L
  L --> G["Deterministic Quality Gate<br/>4 blocking checks + 1 warning"]
  G -->|"report, steps, test, quality_gate"| FE
  FE -->|"JSZip in the browser"| Z["bug-report.md<br/>repro.spec.ts"]
```

### AWS services

| Service | Role in the solution |
|---|---|
| **AWS Amplify Hosting** | Builds and serves the React/Vite single-page application. `VITE_API_URL` points the UI at the Lambda Function URL. |
| **AWS Lambda** | Node.js 20 function behind a Function URL. Validates the input, calls Bedrock, parses the model response, and applies the deterministic Quality Gate. |
| **Amazon Bedrock** | Converse API with **Nova 2 Lite** (`MODEL_ID=amazon.nova-2-lite-v1:0`) generates the structured report and Playwright TypeScript test. |
| **Amazon S3** | **Not used in the MVP.** The ZIP is assembled in the browser with JSZip, so there is no bucket, signed URL, or storage permission to manage. |

### API contract

`POST /generate` accepts exactly two fields:

```json
{
  "input": "Bug description or pasted ticket, up to 4,000 characters",
  "mode": "ui | api"
}
```

The response is structured JSON with `title`, `severity`, `environment`, `steps`, `expected`, `actual`, `missing_info`, `playwright_test`, and `quality_gate` (`passed`, `total`, `checks`). Invalid input returns `400`; generation failures return a generic `500`. Optional URL, environment, browser/device, error message, and technical notes are composed into `input` by the UI, so the API contract does not grow.

## What makes it different

- **Executable output, not just a summary.** Every result includes a Playwright TypeScript test that is intended to fail while the bug exists and pass after the fix, plus a downloadable `bug-report.md`.
- **A deterministic Quality Gate.** Four blocking checks run in code, not through an LLM: at least one `expect()`, no `waitForTimeout`, no `Math.random` or `Date.now`, and no XPath or fragile CSS selectors. An `await` check is shown as a non-scoring warning.
- **`missing_info` instead of invented facts.** The model is instructed not to invent facts or environment details, and unknown values are surfaced explicitly instead of being filled in. Readiness is derived from the gate and the available context.
- **Context without changing the contract.** Teams can add a real application URL, environment, device, error message, or notes; the UI folds them into the existing `input` field.
- **Local-first artifacts.** The report and test are bundled into a ZIP in the browser. There is no database, login, or report storage to secure.

## Use cases

The three built-in examples prefill the form; they do not start a generation automatically, so the input can be reviewed or edited first.

| Example | Mode | Example input (abridged) | Result highlights |
|---|---|---|---|
| **Shopping cart total** | UI | “When the quantity is set to zero, the cart total is not recalculated and still shows the previous amount.” | Reproduction steps, expected/actual behavior, and a Playwright UI test that asserts the total updates. `missing_info` captures any absent cart or product configuration. |
| **Unexpected API error** | API | “`GET /users` returns HTTP 500; I expected 200 with the list of users.” | A Playwright API test using the `request` fixture and a status assertion. Missing base URL or test data appears in `missing_info`. |
| **Mobile save button** | UI | “On mobile, Save does not respond when a required field is empty; I expected a validation message.” | A semantic UI test for the validation state. If the device, browser, or application URL is absent, readiness is reported as **Needs configuration** rather than claiming the test is ready. |

Readiness has three values: **Draft** (a blocking gate check failed), **Needs configuration** (the gate passed but details such as the URL or missing information remain), and **Ready for execution**. It describes the generated artifact, not a test run.

## Run locally

**Prerequisites:** Node.js 20.19+ or 22+, npm, and a deployed Lambda Function URL for real generation.

```bash
git clone https://github.com/miguel-higorre-ch/bug-to-test.git
cd bug-to-test
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env`. Set `VITE_API_URL` to the Function URL origin, without a trailing slash or `/generate`:

```dotenv
VITE_API_URL=https://<function-url>
```

Start the development server:

```bash
npm run dev
```

The UI opens at `http://localhost:5173`. The unit and E2E suites run without AWS: Playwright intercepts `/generate` with a mocked response, which keeps the tests fast and deterministic.

### Verification

| Command | What it checks |
|---|---|
| `npm test` | 17 Vitest tests for the Quality Gate, Bedrock response parsing, and retry behavior. |
| `npm run test:e2e` | 11 Playwright tests for the landing page, examples, validation, loading, results, copy/download, URL validation, error handling, and request composition. Starts Vite automatically. |
| `npm run lint` | Static linting with oxlint. |
| `npm run build` | TypeScript compilation and a production Vite build. |

## Deploy to AWS

The full checklist, including IAM policy details and CORS rules, is in [`docs/DEPLOY.md`](docs/DEPLOY.md). In short:

1. **Amazon Bedrock:** confirm model access for Nova 2 Lite in `us-east-1` and test a Converse call.
2. **AWS Lambda:** package `backend/` as a Node.js 20 function, set `MODEL_ID`, attach a least-privilege role (`bedrock:InvokeModel` and CloudWatch Logs), and create a Function URL with CORS limited to the Amplify origin.
3. **AWS Amplify:** connect the `main` branch, set `VITE_API_URL` to the Function URL, and deploy the Vite build.
4. **Smoke test:** run the three examples against the public URL and check the report, missing information, Quality Gate, and generated script.

## Limitations and future work

### Current limitations

- **The public demo is not deployed yet.** AWS resources must be created in the account; the application has been verified locally with mocked API responses.
- **Generated scripts are drafts.** Bug-to-Test does not execute them against the target application. Selectors and test data may need adjustment, and the UI states this explicitly.
- **No real-model regression run is published yet.** Bedrock was verified separately; a public end-to-end run against the three examples is pending deployment.
- **OpenAPI import is not supported.** It requires a new backend contract; the UI discloses the limitation and suggests pasting the relevant operation.
- **No accounts, history, or persistence.** Each request is stateless; there is no login, saved report, or project workspace. The UI is English-only.
- **Lambda still uses Node.js 20**, which AWS has marked deprecated. A runtime migration is planned.

### Future work

- Publish the AWS demo and run real-model smoke tests in CI.
- Execute generated tests against a seeded target app and report pass/fail evidence.
- Add OpenAPI ingestion with a versioned backend contract.
- Add report history, team sharing, and adapters for Cypress or pytest.
- Migrate Lambda to a supported Node.js runtime.

## Security and data handling

- **No secrets in the repository.** There are no credentials, account IDs, or real ARNs in the source, documentation, or screenshots; deployment uses placeholders and local configuration.
- **Test data only.** The three scenarios are fictional examples. Do not paste production data, customer records, or personal information into a public demo.
- **Public configuration is explicit.** `VITE_API_URL` is a public frontend build value, never a secret. Bedrock credentials are provided by the Lambda IAM role; `MODEL_ID` is set as a Lambda environment variable.
- **Least privilege and bounded input.** The deployment plan uses a Lambda role limited to the required model and logs, restricts Function URL CORS to the Amplify origin, and enforces the 4,000-character limit in both the UI and the handler.
- **No storage surface.** ZIP files are created client-side with JSZip; the MVP does not use S3 or a database.

---

For the product decisions and fixed API contract, see [`docs/00-fuente-de-verdad.md`](docs/00-fuente-de-verdad.md). For the test evidence and known blockers, see [`docs/TEST-REPORT.md`](docs/TEST-REPORT.md).
