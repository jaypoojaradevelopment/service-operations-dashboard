# ServiceOps

Historical service operations dashboard. Node 22 required. Run `npm start` and open http://localhost:4000. Development: `npm install && npm run dev`. Quality gates: `npm run lint`, `npm run typecheck`, `npm test`.

## Architecture

`packages/shared` owns Zod contracts; `packages/server/src/domain` contains pure cleaning and metrics; `app.ts` builds the Fastify API and `server.ts` listens. `packages/web/src` contains the React shell, overview feature, common components and typed API client. All four API endpoints accept service/from/to/q. No database needed.

## Data handling

Raw JSON unchanged: 241 rows, 30 dates, eight canonical services. Oct 5 media-resize and Oct 15 auth-api missing latency retained; Oct 9 search negative cost nullified; Oct 12 payments-api exact duplicate removed; Oct 19 Payments-API quarantined (canonical payments-api already present, web-gateway missing); missing web-gateway observation reported; Oct 25 ledger out of order sorted. Expected 239 accepted rows. Missing values are not zero. Weighted error rate uses matched valid counts; cost efficiency uses matched cost/request records. Median daily p95 is not a global percentile. Latest seven days vs preceding seven anchored to selected end date, independent of start date. Search alone regresses in default window (0.8405% to 2.6951%; 264 to 1102 ms). No regression is not SLA compliance.

## Verification and limitations

Raw data independently checked with Python. npm registry DNS resolution failed in the implementation environment; dependencies could not be installed and build, lint, typecheck and Vitest are unverified. No lockfile generated. UI uses lightweight native primitives rather than full shadcn; mobile sidebar is responsive but not a Sheet; UI tests and sparklines deferred. Docker not verified. Do not treat this as a validated submission until local checks pass.

## One thing I would change

Add authoritative service identifiers and ingestion validation to resolve ambiguous identities safely.

## Follow-up review

Fixed cross-region service collisions and added metric-specific coverage and four regression tests (22 total written). npm installation retry timed out; tests remain unexecuted. Dataset byte comparison and git diff whitespace check passed.

### Code formatting and organization

Prettier is a root development dependency. Run `npm run format` to format the workspace and `npm run format:check` to check formatting. The original dataset and generated files are excluded by `.prettierignore`. React components have individual files; overview sections, shared schemas, and backend date/filter helpers are separated by responsibility.

### UI controls and loading states

The light-only interface uses local shadcn-style primitives in `packages/web/src/components/ui`, with Radix Select and Slot, CVA, clsx and tailwind-merge. Native date inputs are retained for simplicity. Dashboard and data-quality loading placeholders are separate components; background refetches retain previous data with an updating message. Test initial loading with DevTools network throttling and a fresh page load. Check keyboard focus, dropdown spacing and search clearing. Run `npm install`, `npm run format`, `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` after upgrading. The two new skeleton tests and new dependencies have not been runtime-verified in the authoring environment.
