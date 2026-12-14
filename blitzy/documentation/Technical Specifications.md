# Technical Specification

# 1. Introduction

## 1.1 Executive Summary

The `hao-backprop-test` repository is a deliberately inert fixture project. Eleven tracked files sit in a single flat root directory, committed once, and the only executable code is a fourteen-line Node.js HTTP server that answers every request with the same fourteen-byte greeting. Its README states the intent in two lines: `# hao-backprop-test` followed by `test project for backprop integration. Do not touch!` (`README.md`). Everything the repository contains — a JavaScript server, two npm manifests, a CSV taxonomy, a PDF specification, a photograph, a legacy Word document, a non-compiling Java stub and two empty text files — exists to give an external integration or analysis process a small, fixed, multi-format corpus whose behaviour cannot drift.

### 1.1.1 Project Overview

| Attribute | Value | Evidence |
|---|---|---|
| Repository | `hao-backprop-test` | `README.md` |
| npm package | `hello_world` at `1.0.0`, MIT, author `hxu` | `package.json` |
| Tracked files | 11, all at repository root, no sub-directories | `git ls-tree -r --name-only HEAD` |
| Executable surface | `server.js` only (14 lines) | `server.js` |
| Runtime contract | `GET http://127.0.0.1:3000/` → `200`, `text/plain`, body `Hello, World!\n` | `server.js` lines 6-13 |
| External dependencies | None | `package.json`, `package-lock.json` |

The repository carries no product identity beyond the npm metadata: `package.json` declares `main: "index.js"` (a file that does not exist), a `test` script that prints `Error: no test specified` and exits `1`, and no `dependencies`, `engines`, `repository` or `keywords` fields. Its single commit, `c82e433` titled `Add files via upload`, added all eleven files at once — the shape of a corpus assembled for ingestion rather than a codebase grown over time.

### 1.1.2 The Business Problem Being Solved

The problem this repository addresses is not a user-facing one. It is the problem of **attributing failures when an automated integration touches a codebase**: if a parsing, analysis or documentation pipeline misbehaves on a real project, the cause could be the tool, the project's complexity, its dependency tree, its build scripts or its configuration. This repository removes every one of those variables.

| Confounding variable in real projects | How this repository removes it |
|---|---|
| Unbounded code surface | One handler function; no branches, no conditional logic beyond a constant response |
| Dependency and version drift | `package.json` declares no runtime dependencies; `package-lock.json` (`lockfileVersion` 3) contains a single package entry restating the root module and no `resolved` or `integrity` data |
| Toolchain and build variability | No build system, no bundler, no transpiler, no CI configuration and no `.gitignore` at HEAD |
| External state | No database, no environment-variable read (`grep -n "process\." server.js` finds none), no outbound network call |
| Single-format blind spots | Nine distinct file extensions across text, JSON, CSV, PDF, JPEG, legacy OLE2 Word, Java and empty files |

The result is a corpus in which a byte-level difference between expected and observed output is unambiguously a tool defect, because the repository itself cannot produce variation. The `Do not touch!` instruction in `README.md` is the governance rule that keeps that property intact.

### 1.1.3 Key Stakeholders and Users

| Stakeholder | Role | Interest | Evidence |
|---|---|---|---|
| Repository author (`hxu`) | Owner and fixture custodian | Keep the corpus byte-stable; holds the `Do not touch!` rule | `package.json` `author` field; `README.md` |
| Committing engineer (`Sandeep01Kumar`) | Loaded the corpus into version control | Single atomic import of all assets | Commit `c82e433`, 19 Dec 2025 |
| QA / verification operators | Exercise builds against the fixture across environments | Repeatable startup, deterministic replies, per-platform parity | Branches `QA-14-dec-win-vm-branch`, `origin/QA-26-aug-branch`, `origin/Win-QA-Branch-19-dec` |
| Documentation and specification consumers | Read and maintain the written specification of the system | Statements that match the code actually at HEAD | `100Pages.pdf`; prior specification on `origin/QA-26-aug-branch` |

There is no end-user population, no customer segment and no operator of a production service: the only interface a human uses directly is the loopback HTTP port, and the only human workflow is starting the process and observing one reply.

### 1.1.4 Value Proposition

| Property | How the repository provides it | Why it matters |
|---|---|---|
| Determinism | A single inline handler ignores the request object entirely and always emits `Hello, World!\n` | Any deviation observed downstream originates outside this repository |
| Byte-exact contract | Response is exactly 14 bytes with a declared `Content-Type: text/plain` and no dynamic content | Assertions can compare literal bytes instead of patterns |
| Format breadth in miniature | Nine extensions covering source, manifest, data, document, image and empty-file cases | Exercises format detection, binary handling and empty-file edge cases in one pass |
| Zero setup cost | `node server.js` is the entire installation and run procedure; no package install required | Removes ambiguous "works on my machine" dependency failures |
| Bounded blast radius | Bind address is the constant `127.0.0.1`, port `3000` | A test run cannot expose the service off-host or collide with a remote system |


## 1.2 System Overview

### 1.2.1 Project Context

#### Business Context and Market Positioning

The repository occupies no market position and is not a product. It is an internal artifact whose stated purpose is to be a constant target for an external integration process, written on the first line of its own documentation and reinforced by the imperative `Do not touch!` (`README.md`). The npm metadata is generic tutorial material — description `Hello world in Node.js`, author `hxu`, licence `MIT` — and asserts nothing commercial: no `repository`, `homepage`, `keywords`, `files` or `publishConfig` field exists in `package.json`, so the package has never been prepared for distribution.

Consequently the specification that follows documents a **fixture and its observable contract**, not a product roadmap. Every requirement in this document is traceable to a file in the repository root, and the repository's own governance rule — do not modify it — makes the contract in §1.2.2 effectively immutable.

#### Current System Limitations

The limitations below are intentional properties of the fixture, but they define the exact envelope a consumer may rely on, so each is recorded with its observed evidence.

| Limitation | Observed evidence | Consequence for a consumer |
|---|---|---|
| No routing or method discrimination | `server.js` lines 6-10 never read `req`; `POST /nope` returns `200` with the same body as `GET /` | Unknown paths and unsupported methods cannot be used to probe error handling |
| Loopback binding only | `const hostname = '127.0.0.1'` (line 3) | Unreachable from any other host; no TLS, no proxy or ingress tier |
| Minimal header set | Only `Content-Type: text/plain` is set (line 8); Node adds `Date`, `Connection`, `Keep-Alive`, `Content-Length` | Absent are HSTS, CSP, `X-Frame-Options`, CORS and every other hardening header |
| No automated tests | `scripts.test` is the npm-init placeholder `echo "Error: no test specified" && exit 1`; verified exit code `1` | No regression protection exists in the repository |
| Manifest points at a missing file | `main: "index.js"` declared; `index.js` absent from the tree | Module resolution of the package root fails; there is no `start` script either |
| Unguarded bind failure | No `'error'` listener on the server; a second instance on the same port exits `1` with an `EADDRINUSE` stack trace on stderr | Startup failure is loud and unformatted, and the trace exposes local filesystem paths |
| Inert Java source | `LoginTest.java` holds one `main` method whose body is the bare identifier `Web` (line 7), with no imports | The file cannot compile; no Java build file (`pom.xml`, `build.gradle`) exists to attempt it |
| No configuration or state | No `process.*` read in `server.js`; no database, cache or file write anywhere in the tree | Behaviour is identical in every environment; nothing can be tuned at deploy time |

#### Embedded Documentation Divergence

The repository root holds a 1,080-page PDF, `100Pages.pdf` (its name suggests 100 pages; the file actually renders 1,080), produced by Chromium and `pdf-lib` on 2025-10-29. Its cover names the document `Technical Specifications` for a project identifier `existing_project_2810_lakshya_ADO_1`, and its page 2 opens an `0. Agent Action Plan` that proposes replacing a zero-dependency Node.js HTTP server with an HTTPS service hardened by `helmet.js`, plus CORS and input-validation middleware.

That document describes a **target state this checkout does not contain**. The divergence is recorded here because a reader who finds the PDF in the tree will otherwise treat it as authoritative.

| Artifact claim | State at HEAD |
|---|---|
| Server sets six security headers (CSP, HSTS, `X-Frame-Options`, `X-XSS-Protection`, `X-Content-Type-Options`, `Referrer-Policy`) | `server.js` sets one header, `Content-Type: text/plain` |
| Three-tier input validation exists (method whitelist, header validation, URL validation) | No request parsing of any kind; every method and path is answered identically |
| Express.js migration required as a prerequisite | `server.js` uses only the Node core `http` module; `package.json` declares no dependency |
| Corpus presented as eight root files with 44 industry rows | Eleven tracked files; `industry.csv` holds a header plus 43 data rows |

The same specification text also exists as `blitzy/documentation/Technical Specifications.md` on the `origin/QA-26-aug-branch` and `origin/blitzy-f2018e61-…` branches, together with an Express-based `server.js` that adds `GET /good-evening`, a `CONNECT` 404 handler and `express@5.2.1` as the sole dependency. None of those files, and no `node_modules` directory, exist on the checked-out branch; they are history, not baseline.

#### Integration with the Existing Enterprise Landscape

The system integrates with nothing. It makes no outbound call, reads no credential and binds no shared resource; its entire environmental footprint is one TCP listener on the loopback interface plus the plain files a reader opens.

```mermaid
flowchart LR
    subgraph Corpus["Repository corpus at HEAD"]
        Srv["server.js<br/>HTTP listener"]
        Man["package.json<br/>package-lock.json"]
        Tax["industry.csv<br/>43 data rows"]
        Doc["100Pages.pdf<br/>sample.doc"]
        Img["demo.jpg<br/>3840x2160"]
        Stub["LoginTest.java<br/>two empty .txt files"]
    end
    subgraph Actors["Actors"]
        Op["Operator / QA run"]
        Tool["Integration or analysis process"]
    end
    Op -->|"node server.js"| Srv
    Op -->|"HTTP on 127.0.0.1:3000"| Srv
    Tool -->|"reads"| Man
    Tool -->|"reads"| Tax
    Tool -->|"reads"| Doc
    Tool -->|"reads"| Img
    Tool -->|"reads"| Stub
```

### 1.2.2 High-Level Description

#### Primary System Capabilities

| Capability | Behaviour | Location |
|---|---|---|
| Serve one static greeting | Every request, any method, any path → `200`, `Content-Type: text/plain`, body `Hello, World!\n` (14 bytes, verified) | `server.js` lines 6-10 |
| Bind a fixed loopback endpoint | Listener on `127.0.0.1:3000`, established at process start | `server.js` lines 3-4, 12 |
| Announce readiness | One stdout line, `Server running at http://127.0.0.1:3000/`; nothing else is ever logged | `server.js` lines 12-14 |
| Supply a mixed-format ingestion corpus | Nine extensions: `.js`, `.json`, `.md`, `.java`, `.csv`, `.pdf`, `.jpg`, `.doc`, `.txt` | repository root |
| Supply reference data | An `Industry` header plus 43 rows, from `Accounting/Finance` to `Other` | `industry.csv` |

#### Major System Components

| Component | Type | Role | Status |
|---|---|---|---|
| `server.js` | Node.js CommonJS module | The only executable code; starts the listener, holds the single handler | Functional |
| `package.json` | npm manifest | Declares `hello_world@1.0.0`, MIT, the `test` placeholder; no dependencies | Present, `main` unresolved |
| `package-lock.json` | npm lockfile | `lockfileVersion` 3; one root entry; asserts a dependency-free tree | Consistent with manifest |
| `README.md` | Markdown, 2 lines | Names the project and states the do-not-modify rule | Authoritative intent |
| `industry.csv` | CSV data | 44 lines: header plus 43 industry taxonomy rows | Static data |
| `100Pages.pdf` | PDF, 1,080 pages | Rendered specification of a different project identifier and a security-hardening target state | Document fixture |
| `sample.doc` | OLE2 binary (98,304 bytes) | IEEE conference paper template by Frank Anderson, Sam B. Niles, Jr. and Theodore C. Donald | Document fixture |
| `demo.jpg` | JPEG, 3,840 × 2,160, RGB | Photograph of a scarlet macaw; no EXIF metadata | Media fixture |
| `LoginTest.java` | Java source, 12 lines | Package `com.blitzyTest`, class `LoginTest`, one `main` method containing the bare identifier `Web` | Cannot compile |
| `test.py.txt`, `test.txt.txt` | Text, 0 bytes each | Placeholders contributing nothing to build, runtime or analysis | Empty |

#### Core Technical Approach

1. **Single file, single responsibility.** All executable behaviour lives in `server.js`; there is no module split, no framework, no middleware chain. `require('./server.js')` returns an empty export object, confirming the file exists purely for its startup side effect.
2. **Core-module only.** The single `require` targets `http`, a built-in Node module (line 1), so no install step exists and the lockfile pins nothing.
3. **Constants over configuration.** Host and port are module-level `const` declarations rather than environment lookups, which fixes the deployment-independent behaviour of the fixture.
4. **One response path.** The handler sets a status, sets one header and ends the response with a literal string; there is no branching, so timing and payload cannot vary between requests.

```mermaid
flowchart TD
    Launch["node server.js"] --> Bind{"server.listen<br/>127.0.0.1 : 3000"}
    Bind -->|"port free"| Ready["Startup line logged to stdout"]
    Bind -->|"EADDRINUSE"| Fail["Unhandled 'error' event<br/>stack trace on stderr, exit code 1"]
    Ready --> Accept["Accept any HTTP request"]
    Accept --> Handle["Handler: statusCode 200<br/>Content-Type: text/plain"]
    Handle --> Emit["res.end with 14-byte greeting"]
    Emit --> Accept
```

### 1.2.3 Success Criteria

Success for this system means the fixture behaves exactly as described, every time, in every environment — not that it meets a service-level target.

| Objective | Verification method | Value observed at HEAD |
|---|---|---|
| Listener starts on the documented endpoint | Start the process, read stdout | `Server running at http://127.0.0.1:3000/` |
| Greeting is byte-exact | `curl -i http://127.0.0.1:3000/` | `200 OK`, `Content-Length: 14`, body `Hello, World!\n` |
| Media type is declared | Inspect response headers | `Content-Type: text/plain` |
| Behaviour is independent of method and path | Send `HEAD /` and `POST /nope` | Both `200` |
| Installation requires no package fetch | Inspect `package.json` and `package-lock.json` | No `dependencies` key; no external lockfile entries |
| No hidden runtime inputs | `grep` for `process.` in `server.js` | No match |

**Critical success factors**

1. **Byte stability of the response** — the contract is a literal 14-byte payload, so any edit to `server.js` invalidates every downstream assertion built on it.
2. **Immutability of the corpus** — the `Do not touch!` rule in `README.md` is what keeps comparisons valid across runs.
3. **Dependency-free reproducibility** — the moment a package is added, environment variance enters and attribution of failures weakens.
4. **Loopback isolation** — keeping the bind address at `127.0.0.1` guarantees a run cannot affect or be affected by another host.

**Key performance indicators**

| KPI | Definition | Value at HEAD |
|---|---|---|
| Tracked files | Files under version control | 11 |
| Runtime dependencies | Entries in `dependencies` | 0 |
| Compiling source files | Source files that build in this tree | 1 of 2 (`server.js` compiles at runtime; `LoginTest.java` cannot compile and has no build file) |
| Documented-and-implemented surface | Stated capabilities verified by execution | 1 endpoint contract, verified |


## 1.3 Scope

### 1.3.1 In-Scope Elements

#### Core Features and Functionalities

**Must-have capabilities.** The repository is in scope for this specification exactly as checked out at commit `c82e433` on branch `QA-14-dec-win-vm-branch`: eleven root-level files, one of which runs.

| Capability | Defined behaviour | Where it lives |
|---|---|---|
| Static HTTP response | Every request → `200`, `text/plain`, `Hello, World!\n` | `server.js` lines 6-10 |
| Fixed loopback binding | `127.0.0.1` on port `3000`, set as module constants | `server.js` lines 3-4, 12 |
| Startup announcement | Exactly one stdout line naming the listening URL | `server.js` lines 12-14 |
| Package metadata | `hello_world@1.0.0`, MIT, author `hxu`, placeholder `test` script | `package.json`, `package-lock.json` |
| Reproducible lockfile | `lockfileVersion` 3 with a single root entry and no resolved dependencies | `package-lock.json` |
| Mixed-format corpus | Nine extensions spanning source, manifests, data, documents, an image and empty files | repository root |
| Reference dataset | `Industry` header plus 43 taxonomy rows | `industry.csv` |

**Primary user workflows.**

1. **Start the fixture.** Run `node server.js` from the repository root. No install step is required, because the only import is the built-in `http` module. Success is indicated by the single line `Server running at http://127.0.0.1:3000/`.
2. **Exercise the endpoint.** Issue any HTTP request — any method, any path — to `http://127.0.0.1:3000/` and read the 14-byte greeting with its `text/plain` media type.
3. **Ingest the corpus.** Point an analysis, parsing or documentation process at the repository root and read all eleven files, including the binary PDF, JPEG and OLE2 Word document and the two zero-byte placeholders.
4. **Compare runs.** Re-run workflows 1-3 against the unchanged commit and diff the outputs; the fixture's purpose is that this diff is empty.

**Essential integrations.**

| Interface | Direction | Contract | Notes |
|---|---|---|---|
| HTTP on `127.0.0.1:3000` | Inbound | Request-agnostic `200 text/plain` response | Loopback only; no other network surface exists |
| npm manifest and lockfile | Outbound, descriptor only | Declares identity, licence and a failing `test` script; no dependency graph | Consumed by readers, not by a package manager at runtime |
| Filesystem | Outbound, read-only at runtime | `server.js` reads no file; the corpus is read by external tooling | No write path anywhere in the tree |

There are no authentication providers, message brokers, databases, third-party APIs or cloud services in scope, because none appears in the tree.

**Key technical requirements.**

| Requirement | Statement | Evidence |
|---|---|---|
| Language and module system | JavaScript executed by Node.js in CommonJS form (`require`, no `import`, no `"type": "module"`) | `server.js` line 1; `package.json` |
| Zero runtime dependencies | No package may be added to the `dependencies` block; the lockfile must keep zero external entries | `package.json`; `package-lock.json` |
| Deterministic output | The response payload and headers outside Node's own (`Date`, `Connection`, `Keep-Alive`, `Content-Length`) must not vary | `server.js` lines 6-10 |
| Byte-exact payload | `Hello, World!\n` — 14 bytes, trailing newline included | measured response body |
| No configuration inputs | Host, port and payload are literals; `server.js` must not read `process.env` | `server.js` |
| No persistent state | No database, cache, log file or temp-file write | entire tree |

### 1.3.2 Implementation Boundaries

| Boundary | Included | Excluded |
|---|---|---|
| Process and network | One Node.js process; one loopback listener on port `3000` | TLS termination, proxying, ingress, port discovery, clustering |
| Code surface | `server.js` (executable) and the manifests that describe it | Any module, route, middleware or handler beyond the single inline function |
| Data surface | Static fixtures only: CSV taxonomy, PDF, JPEG, OLE2 document, empty text files | Any datastore, schema, migration, index or cached value |
| Lifecycle | Process start, listener bind, request/response, process exit | Graceful shutdown, health checks, restarts, supervision, signals handling |

**User groups covered.** The system serves people and processes that read or run the fixture from the same machine: the repository owner bound by the `Do not touch!` rule (`README.md`), QA and verification operators running it per platform (evidenced by the `QA-…` and `Win-…` branches), and automated analysis or documentation processes that ingest the corpus. No external or unauthenticated user group is served, because the listener is unreachable off-host.

**Geographic and market coverage.** None. The loopback bind address `127.0.0.1` (`server.js` line 3) restricts every request to the local machine, and there is no localisation, timezone-dependent or region-dependent behaviour anywhere in the code.

**Data domains included.** Two domains only: (a) the process-local constant greeting emitted over HTTP, and (b) the static corpus committed at the root — the 43-row industry taxonomy in `industry.csv`, the specification content of `100Pages.pdf`, the IEEE template content of `sample.doc`, the image data in `demo.jpg`, the inert Java source and the two empty placeholders. No personal, financial, regulated or tenant data is present, and no data is created, transformed or stored at runtime.

### 1.3.3 Out-of-Scope Elements

**Explicitly excluded capabilities.**

| Excluded capability | Status in the repository | Note |
|---|---|---|
| Routing, path matching, 404 and error pages | Absent — every path returns `200` | A `404` policy exists only on other branches' Express variant |
| HTTPS/TLS and security headers | Absent — plain HTTP with one header | Proposed only in the `100Pages.pdf` target state |
| CORS policy and origin controls | Absent | Same |
| Input validation, body parsing, method whitelisting | Absent — the handler never reads the request | Same |
| Authentication and authorisation | Absent | No credential, session or token concept exists |
| Persistence and reference-data service | Absent — `industry.csv` is a static file | No datastore to design |
| Test automation and CI | Absent — `npm test` exits `1` by design | No test framework, no workflow definition |
| Java execution | Absent — `LoginTest.java` cannot compile; no build file or JDK configuration exists | The stub exercises source parsing only |
| Packaging and publication | Absent — `main` resolves to no file; no `start` script; no `repository` or `files` field | The package is not installable as a dependency |
| Observability | Absent — one startup line, no metrics, traces, log levels or health endpoint | Failure surfaces only as an uncaught `EADDRINUSE` stack trace |
| Containerisation and deployment | Absent — no Dockerfile, manifest, or infrastructure definition | The documented run procedure is `node server.js` |

**Future-phase considerations.** Two candidate futures are visible in the repository's own history, and both are outside this specification's baseline rather than scheduled work: the Express 5.2.1 server with `GET /` and `GET /good-evening`, response-hardening and a `CONNECT` 404 handler (`origin/QA-26-aug-branch`, commits `fab7224` through `c90ddb2`), and the security-hardening plan in `100Pages.pdf` for HTTPS, `helmet.js`, CORS and validation. Neither is present at HEAD; a future revision of this document would need to re-baseline against whichever lands.

**Integration points not covered.** No enterprise system is integrated or planned: no identity provider, no API gateway, no log aggregation, no metrics backend, no secret store and no outbound HTTP client. Because the server reads no environment variable, there is no configuration contract to document and no deployment-time interface to integrate against.

**Unsupported use cases.** The repository is not a template for production services, a library other packages can depend on, a multi-endpoint API, a test harness for HTTP semantics (it cannot produce error status codes), a data-processing pipeline (the CSV is inert), or a Java build target. It also cannot validate concurrency or load behaviour meaningfully, since every request takes the identical code path and returns a constant payload.


## 1.4 References

- `README.md` — established the project name `hao-backprop-test`, the stated purpose as a backprop integration test project, and the `Do not touch!` governance rule.
- `package.json` — established package identity `hello_world@1.0.0`, MIT licence, author `hxu`, the `main: "index.js"` reference to an absent file, the failing `test` placeholder script, and the absence of any dependency or engine declaration.
- `package-lock.json` — established `lockfileVersion` 3 with a single root package entry and no external `resolved` or `integrity` entries.
- `server.js` — established the entire runtime contract: core `http` import, constant host `127.0.0.1` and port `3000`, the single inline handler returning `200 text/plain Hello, World!\n`, the startup log line, no exports and no `process.*` reads.
- `LoginTest.java` — established the inert Java stub: package `com.blitzyTest`, one `main` method containing the bare identifier `Web`, no imports, therefore non-compilable.
- `industry.csv` — established the reference dataset: `Industry` header plus 43 data rows from `Accounting/Finance` to `Other`.
- `100Pages.pdf` — established the 1,080-page rendered specification asset, its cover identifier `existing_project_2810_lakshya_ADO_1`, its 2025-10-29 Chromium/`pdf-lib` provenance, and the HTTPS/`helmet.js`/CORS target state that HEAD does not implement.
- `sample.doc` — established the 98,304-byte OLE2 compound document containing the IEEE conference paper template by Frank Anderson, Sam B. Niles, Jr. and Theodore C. Donald.
- `demo.jpg` — established the 3,840 × 2,160 RGB JPEG photograph of a scarlet macaw with no EXIF metadata.
- `test.py.txt`, `test.txt.txt` — established the two zero-byte placeholder files.
- Repository root (`""`) — established the flat eleven-file structure with no sub-directories, no `.gitignore`, no CI configuration, no build file and no `node_modules`.
- Git history and refs at `c82e433` (`QA-14-dec-win-vm-branch`) and `origin/QA-26-aug-branch` / `origin/blitzy-f2018e61-ebb8-445a-9415-5216556b30c9` — established the single-file import commit, the branch landscape, and the history-only Express 5.2.1 variant with `GET /good-evening` and a `CONNECT` 404 handler.
- `blitzy/documentation/Technical Specifications.md` and `blitzy/documentation/Project Guide.md` (read at `origin/QA-26-aug-branch`) — established the prior specification and status documents that exist only off-HEAD, and their section structure used to align this document's numbering.


# 2. Product Requirements

## 2.1 Feature Catalog

The repository at HEAD (`QA-14-dec-win-vm-branch`, commit `c82e433`) implements seven discrete features. Each is traceable to a file at the repository root, and each is **Completed**: the code that realises it is present and was exercised or read directly during this analysis. No feature is proposed, planned or partially built; the only plans that exist in the tree (`100Pages.pdf`) and in history (`origin/QA-26-aug-branch`) describe a target state HEAD does not contain, so they contribute no entries to this catalog.

| Feature ID | Feature Name | Category | Priority |
|---|---|---|---|
| F-001 | Static Greeting Response Service | Core HTTP Service | Critical |
| F-002 | Fixed Loopback Endpoint Binding | Networking | Critical |
| F-003 | Startup Readiness Announcement | Observability | High |
| F-004 | Uniform Request Handling | HTTP Semantics | High |
| F-005 | Mixed-Format Fixture Corpus | Test Fixture Data | Critical |
| F-006 | Industry Taxonomy Reference Dataset | Reference Data | Medium |
| F-007 | Dependency-Free Package Manifest | Packaging | Medium |

### 2.1.1 Catalog Summary

The table below records where each feature lives and how its presence was established. "Executed" means the behaviour was reproduced against a running process on Node.js v22.23.5; "read" means the evidence is the file content itself.

| Feature ID | Status | Primary Evidence | Established By |
|---|---|---|---|
| F-001 | Completed | `server.js` lines 6-10 | Executed: `200` with a 14-byte body |
| F-002 | Completed | `server.js` lines 3-4, 12 | Executed: listener on `127.0.0.1:3000` |
| F-003 | Completed | `server.js` lines 12-14 | Executed: one stdout line at startup |
| F-004 | Completed | `server.js` line 6 (handler ignores `req`) | Executed: six methods, five paths, all `200` |
| F-005 | Completed | repository root, 11 tracked files | Read: `git ls-tree -r HEAD`, magic bytes |
| F-006 | Completed | `industry.csv` | Read: 44 lines, 43 unique values |
| F-007 | Completed | `package.json`, `package-lock.json` | Read: no dependency or engine key |

Feature priority reflects the fixture's purpose rather than user traffic: F-001, F-002 and F-005 are Critical because the fixture is unusable without a deterministic endpoint, a reachable bind address and a multi-format corpus. F-003 and F-004 are High because they are the observable evidence that startup succeeded and that request variance cannot change the reply. F-006 and F-007 are Medium because they supply data and identity that consumers read but the runtime never depends on.

### 2.1.2 F-001 Static Greeting Response Service

| Attribute | Value |
|---|---|
| Feature ID | F-001 |
| Feature Name | Static Greeting Response Service |
| Category | Core HTTP Service |
| Priority | Critical |
| Status | Completed |
| Implementation | `server.js` lines 6-10 (handler), line 12 (registration) |
| Verification | `curl -i http://127.0.0.1:3000/` → `200 OK`, `Content-Length: 14`, body `Hello, World!\n` |

**Description**

- **Overview.** The single response path of the system. `http.createServer` is given one inline arrow handler that sets `res.statusCode = 200`, sets `Content-Type: text/plain` and calls `res.end('Hello, World!\n')` (`server.js` lines 6-10). The handler never reads `req`, so the reply is a compile-time constant.
- **Business Value.** This is the fixture's measuring point: because the reply is a literal, any difference between an expected and an observed response can be attributed to the consuming tool rather than to the repository. The README's `Do not touch!` rule (`README.md` line 2) exists to preserve that property.
- **User Benefits.** A QA operator or an automated verifier gets a byte-exact assertion target — status `200`, one declared header, a 14-byte body including the trailing newline — that can be compared literally instead of by pattern.
- **Technical Context.** The handler is the only executable surface in the repository; `require('./server.js')` yields an empty export object, so the file exists solely for the side effect of creating and binding the server. No framework, middleware, router or template engine participates.

**Dependencies**

- **Prerequisite Features.** None. F-001 is the root of the feature graph and needs only a Node.js runtime.
- **System Dependencies.** The Node.js core `http` module (`server.js` line 1). `package.json` declares no `dependencies`, and `package-lock.json` (`lockfileVersion` 3) carries a single root entry with no `resolved` or `integrity` fields, so nothing beyond the Node standard library is required.
- **External Dependencies.** None: no outbound request, no filesystem read, no datastore.
- **Integration Requirements.** An inbound HTTP client that can reach whichever address F-002 binds. The consumer supplies no parameters and receives no dynamic data.

### 2.1.3 F-002 Fixed Loopback Endpoint Binding

| Attribute | Value |
|---|---|
| Feature ID | F-002 |
| Feature Name | Fixed Loopback Endpoint Binding |
| Category | Networking |
| Priority | Critical |
| Status | Completed |
| Implementation | `server.js` line 3 (`hostname`), line 4 (`port`), line 12 (`listen`) |
| Verification | Listener reachable at `http://127.0.0.1:3000/`; unreachable from any other host |

**Description**

- **Overview.** The process binds one HTTP listener to `127.0.0.1` on TCP port `3000`. Both values are module-level `const` declarations, so the endpoint is fixed at build time and cannot be redirected by the environment.
- **Business Value.** A fixed loopback endpoint removes the two most common sources of cross-run variance in a fixture: port discovery and host reachability. A run cannot affect, or be affected by, another machine.
- **User Benefits.** The operator knows the target URL before starting the process, and the reply is reachable only from the same host, so an experiment cannot leak to a shared network.
- **Technical Context.** `server.listen(port, hostname, callback)` is the only call that mutates process-wide state. There is no `'error'` listener on the returned `http.Server`, so a bind conflict is fatal and unformatted rather than handled.

**Dependencies**

- **Prerequisite Features.** None, though F-001 supplies the handler the listener serves and F-002 must succeed before F-001 is observable.
- **System Dependencies.** The Node.js `net`/`http` listener machinery (core modules only). No TLS library is used.
- **External Dependencies.** Exclusivity of TCP port `3000` on the loopback interface of the host.
- **Integration Requirements.** The only integration surface in the system. Nothing else — no sidecar, proxy, ingress or service registry — sits in front of it.

### 2.1.4 F-003 Startup Readiness Announcement

| Attribute | Value |
|---|---|
| Feature ID | F-003 |
| Feature Name | Startup Readiness Announcement |
| Category | Observability |
| Priority | High |
| Status | Completed |
| Implementation | `server.js` lines 12-14 (listen callback with `console.log`) |
| Verification | stdout contains exactly `Server running at http://127.0.0.1:3000/` |

**Description**

- **Overview.** When the bind succeeds, the listen callback writes one line to stdout naming the listening URL. Nothing else in the repository logs anything, at any level, ever.
- **Business Value.** The single line is the fixture's only readiness signal, and its presence distinguishes a successful bind from a silent failure. Because it is a fixed string, a harness can wait on it deterministically.
- **User Benefits.** An operator running `node server.js` learns immediately whether the port was acquired and what URL to call, without inspecting process state.
- **Technical Context.** The line is produced by the global `console`, interleaved with nothing else; stdout carries the announcement and stderr carries only Node's own crash output.

**Dependencies**

- **Prerequisite Features.** F-002 — the callback fires only after the listener is established.
- **System Dependencies.** Node's `console` (core). No logger package is installed.
- **External Dependencies.** None. A consumer that captures stdout must keep the process attached to a terminal or pipe.
- **Integration Requirements.** Any supervisor or harness that treats stdout as a readiness probe. On a bind conflict nothing is printed to stdout at all.

### 2.1.5 F-004 Uniform Request Handling

| Attribute | Value |
|---|---|
| Feature ID | F-004 |
| Feature Name | Uniform Request Handling |
| Category | HTTP Semantics |
| Priority | High |
| Status | Completed |
| Implementation | `server.js` line 6 — the handler takes `(req, res)` and never reads `req` |
| Verification | `GET`, `HEAD`, `POST`, `DELETE`, `OPTIONS *`, `TRACE` and arbitrary paths all answered `200` |

**Description**

- **Overview.** Every request that reaches the handler is answered identically. Method, path, query string, headers and body are all ignored, so `GET /`, `POST /nope` and `GET /a/b/c?x=1` are indistinguishable in their responses (`server.js` lines 6-10).
- **Business Value.** Path- and method-independence means a consumer cannot accidentally pass a run by choosing a lucky URL; there is no route table to drift and no branch to leave untested.
- **User Benefits.** Verification scripts can probe any URL and expect the same result, and no request can trigger a code path that does not exist.
- **Technical Context.** The uniformity is a property of the implementation, not of a routing rule: there is no `req.url` or `req.method` comparison anywhere in the file. One documented exception exists at the protocol layer — a `CONNECT` request is delivered to the server's `'connect'` event, which has no listener, so the socket closes with no HTTP response at all (see §2.4.1).

**Dependencies**

- **Prerequisite Features.** F-001 (the constant reply) and F-002 (a listener able to receive the request).
- **System Dependencies.** Node's HTTP request parser, which must successfully parse the request before the handler runs.
- **External Dependencies.** None.
- **Integration Requirements.** Callers must tolerate a `200` for semantically inappropriate requests; conversely no caller can rely on any error status, `404` page or redirect from this system.

### 2.1.6 F-005 Mixed-Format Fixture Corpus

| Attribute | Value |
|---|---|
| Feature ID | F-005 |
| Feature Name | Mixed-Format Fixture Corpus |
| Category | Test Fixture Data |
| Priority | Critical |
| Status | Completed |
| Implementation | The 11 files tracked at the repository root |
| Verification | `git ls-tree -r --name-only HEAD` lists 11 paths, none below the root |

**Description**

- **Overview.** Eleven files across nine extensions give an ingestion or analysis process a small corpus that exercises text, structured data, rendered documents, binary documents, images, source code and empty files in one pass.

| File | Bytes | Format | Role |
|---|---|---|---|
| `server.js` | 342 | JavaScript (CommonJS) | Executable source of F-001 to F-004 |
| `package.json` | 251 | JSON | npm manifest of F-007 |
| `package-lock.json` | 247 | JSON | Lockfile of F-007 |
| `README.md` | 73 | Markdown | Project name and the `Do not touch!` rule |
| `industry.csv` | 749 | CSV | Reference dataset of F-006 |
| `LoginTest.java` | 128 | Java source | Parsing fixture; cannot compile (line 7 is the bare identifier `Web`, no imports, no build file) |
| `100Pages.pdf` | 9,456,545 | PDF 1.7 | Rendered specification fixture for a different project identifier |
| `sample.doc` | 98,304 | OLE2 compound document | Legacy binary document fixture |
| `demo.jpg` | 2,123,398 | JPEG (APP1/Exif segment) | Image fixture |
| `test.py.txt` | 0 | Empty file | Zero-byte edge case |
| `test.txt.txt` | 0 | Empty file | Zero-byte edge case, doubled extension |

- **Business Value.** Format breadth inside a directory small enough to read in full is what makes the fixture useful for format detection, binary handling and empty-file edge cases without the confounders of a real project.
- **User Benefits.** A tool author gets one repository that covers the awkward cases — a non-compiling source file, a 9 MB binary, an OLE2 document, two zero-byte files — and can attribute every difference to the tool.
- **Technical Context.** All files sit directly in the root; there is no sub-directory, no build artifact and no generated content. `git status` is clean at `c82e433`, and the two empty files hash to the empty blob, so the corpus is byte-stable by construction.

**Dependencies**

- **Prerequisite Features.** None. F-005 is independent of the runtime; the server reads none of these files.
- **System Dependencies.** A source-control checkout only. No archiver, converter or renderer is invoked by the repository.
- **External Dependencies.** None at runtime. Consumers that parse the PDF, JPEG or OLE2 document bring their own decoders.
- **Integration Requirements.** Read access to the repository root for whichever process ingests the corpus.

### 2.1.7 F-006 Industry Taxonomy Reference Dataset

| Attribute | Value |
|---|---|
| Feature ID | F-006 |
| Feature Name | Industry Taxonomy Reference Dataset |
| Category | Reference Data |
| Priority | Medium |
| Status | Completed |
| Implementation | `industry.csv` — one column, 44 lines |
| Verification | 43 data rows, 43 distinct values, no duplicates |

**Description**

- **Overview.** A flat, single-column CSV: the header `Industry` followed by 43 industry labels running from `Accounting/Finance` to `Other`. The file uses LF line endings, contains no quoted fields and no byte-order mark.
- **Business Value.** It is the only real data in the repository, so it gives a consumer structured content to parse, count and validate rather than only source code and binaries.
- **User Benefits.** A parser or loader can be exercised against a realistic, small, closed vocabulary — 44 rows fit on one screen, so an expected result can be written by hand.
- **Technical Context.** The file is inert: `server.js` never opens it, and no code path in the tree reads, writes or transforms it. Its content is identical across runs because it is committed at `c82e433`.

**Dependencies**

- **Prerequisite Features.** None.
- **System Dependencies.** None. The dataset is plain text with no encoding declaration and no delimiter escaping.
- **External Dependencies.** None.
- **Integration Requirements.** Any consumer must treat the first row as a header and the remaining 43 as data; nothing in the repository records that convention programmatically.

### 2.1.8 F-007 Dependency-Free Package Manifest

| Attribute | Value |
|---|---|
| Feature ID | F-007 |
| Feature Name | Dependency-Free Package Manifest |
| Category | Packaging |
| Priority | Medium |
| Status | Completed |
| Implementation | `package.json`, `package-lock.json` |
| Verification | No `dependencies` or `engines` key; lockfile holds one root entry |

**Description**

- **Overview.** `package.json` declares the package as `hello_world@1.0.0`, description `Hello world in Node.js`, author `hxu`, licence `MIT`, `main: "index.js"` and a `test` script that prints `Error: no test specified` and exits `1`. `package-lock.json` (`lockfileVersion` 3, `requires: true`) repeats that identity in a single `""` package entry and contains no `resolved` URL or `integrity` hash.
- **Business Value.** A manifest that asserts zero dependencies is the written guarantee behind F-001's reproducibility: no install step exists, so no version can drift between environments.
- **User Benefits.** `node server.js` is the entire setup procedure, and `npm install` has nothing to fetch, so a run cannot fail on registry access.
- **Technical Context.** The metadata is npm-init material and is not internally consistent: `main` points at `index.js`, which is absent, and there is no `start` script, so the package is not installable or launchable through npm. `npm test` reliably fails by design, which is why automated tests are out of scope (§1.3.3).

**Dependencies**

- **Prerequisite Features.** None.
- **System Dependencies.** npm conventions for reading `name`, `version`, `license` and `lockfileVersion`; npm itself is not required to run the server.
- **External Dependencies.** None — deliberately none, and that absence is the feature.
- **Integration Requirements.** Readers that need package identity (name, version, licence, author) rather than a dependency graph.


## 2.2 Functional Requirements Tables

Thirty requirements are derived from the seven catalogued features. Every requirement is stated so that a verifier holding only this document and a checkout can decide pass or fail; each cites the code that satisfies it. Requirement IDs follow `F-XXX-RQ-YYY`, where `XXX` matches the feature and `YYY` runs from `001` in each feature.

### 2.2.1 Requirement Conventions

| Field | Allowed Values | Meaning Here |
|---|---|---|
| Priority | Must-Have / Should-Have / Could-Have | Must-Have breaks the fixture if absent; Should-Have is required for the stated contract but tolerant of environment variance; Could-Have is present-but-incidental |
| Complexity | High / Medium / Low | Low where a single statement satisfies the requirement; Medium where a binary or multi-file artifact must be handled |
| Acceptance | Observable command or file inspection | Each criterion is reproducible with `curl`, a socket, `git` or a text read |
| Status | Implemented | All thirty requirements are satisfied at `c82e433`; none is open |

### 2.2.2 F-001 Requirements — Static Greeting Response Service

| Req ID | Description and Acceptance Criteria | Priority | Complexity |
|---|---|---|---|
| F-001-RQ-001 | Answer every request with HTTP `200` and the body `Hello, World!\n`. Accept: `curl -i http://127.0.0.1:3000/` shows `200 OK` and `Content-Length: 14`. | Must-Have | Low |
| F-001-RQ-002 | Declare the media type as `text/plain`. Accept: the `Content-Type` header reads exactly `text/plain`. | Must-Have | Low |
| F-001-RQ-003 | Keep the payload byte-exact, trailing newline included. Accept: `curl -s ... | wc -c` returns `14`. | Must-Have | Low |
| F-001-RQ-004 | Derive nothing in the response from the request. Accept: all response headers except Node's own (`Date`, `Connection`, `Keep-Alive`, `Content-Length`) are identical for two requests that differ in method, path, headers and body. | Must-Have | Low |
| F-001-RQ-005 | Set no response header beyond `Content-Type`. Accept: no `X-Powered-By`, `Server`, `ETag`, `Last-Modified`, CSP, HSTS or CORS header appears in the reply. | Should-Have | Low |

| Req ID | Input Parameters | Output / Response | Performance Criteria |
|---|---|---|---|
| F-001-RQ-001 | None read; request object unused (`server.js` line 6) | `200`, body `Hello, World!\n` | Constant time; request path is one statement sequence |
| F-001-RQ-002 | None | Header `Content-Type: text/plain` (`server.js` line 8) | Not applicable — static header |
| F-001-RQ-003 | None | 14-byte body (`server.js` line 9) | Not applicable — literal string |
| F-001-RQ-004 | None | Identical reply for every input | Measured: five concurrent `GET`s answered in 0.7–2.2 ms each |
| F-001-RQ-005 | None | Single declared header | Not applicable |

| Req ID | Business Rule / Data Validation | Security Requirement | Compliance Requirement |
|---|---|---|---|
| F-001-RQ-001 | No status other than `200` may be produced; error pages do not exist | Body leaks no host or environment detail | Deterministic output is the fixture's contract |
| F-001-RQ-002 | Media type must be declared, never inferred | `text/plain` prevents browser-side HTML interpretation | None beyond media-type correctness |
| F-001-RQ-003 | Payload must not be reformatted or trimmed | None | Byte-level reproducibility across platforms |
| F-001-RQ-004 | Reply must not echo any request value | No request header, path or body value may reach the response | None |
| F-001-RQ-005 | Header set must stay minimal | Absence of hardening headers is accepted because the listener is loopback-only (`server.js` line 3) | Recorded as a known gap in §2.4.4 |

**Data requirements.** One process-local constant string; no persistence, no schema, no input.

### 2.2.3 F-002 Requirements — Fixed Loopback Endpoint Binding

| Req ID | Description and Acceptance Criteria | Priority | Complexity |
|---|---|---|---|
| F-002-RQ-001 | Bind the loopback address `127.0.0.1`. Accept: the process is reachable on `127.0.0.1` and refuses connections addressed to any other interface of the host. | Must-Have | Low |
| F-002-RQ-002 | Listen on TCP port `3000`. Accept: `curl http://127.0.0.1:3000/` succeeds and no other port is opened by the process. | Must-Have | Low |
| F-002-RQ-003 | Take host and port from code, never from configuration. Accept: `grep -n "process\." server.js` returns nothing; `node server.js` with an altered environment still binds `127.0.0.1:3000`. | Must-Have | Low |
| F-002-RQ-004 | Fail fast and visibly when the port is occupied. Accept: a second `node server.js` exits with code `1` and prints an `EADDRINUSE` trace on stderr while the first process keeps serving. | Should-Have | Low |

| Req ID | Input Parameters | Output / Response | Performance Criteria |
|---|---|---|---|
| F-002-RQ-001 | Constant `hostname = '127.0.0.1'` (`server.js` line 3) | Listening socket on loopback | Bind completes before the readiness line is written |
| F-002-RQ-002 | Constant `port = 3000` (`server.js` line 4) | One listening TCP socket | Port acquisition is immediate on a free port |
| F-002-RQ-003 | No configuration source | Same endpoint in every environment | Not applicable |
| F-002-RQ-004 | None | Exit code `1`, stack trace on stderr | Failure is reported at startup, before any request is served |

| Req ID | Business Rule / Data Validation | Security Requirement | Compliance Requirement |
|---|---|---|---|
| F-002-RQ-001 | Address must remain the loopback literal | No off-host reachability; no TLS, so plaintext never leaves the machine | Isolation is the control that substitutes for transport security |
| F-002-RQ-002 | Port must be the documented value | Port cannot be redirected to a shared or privileged service | Endpoint stability across runs |
| F-002-RQ-003 | No environment, argument or file may alter the endpoint | Removes configuration-injection surface | Reproducibility requirement |
| F-002-RQ-004 | A bind conflict must not be silently swallowed | The unhandled trace discloses local filesystem paths on stderr — accepted for a loopback fixture, recorded in §2.4.4 | None |

**Data requirements.** Two string/number constants; no external state.

### 2.2.4 F-003 Requirements — Startup Readiness Announcement

| Req ID | Description and Acceptance Criteria | Priority | Complexity |
|---|---|---|---|
| F-003-RQ-001 | Write exactly one readiness line to stdout after a successful bind. Accept: captured stdout contains one line and the process then stays in the foreground. | Must-Have | Low |
| F-003-RQ-002 | Emit the literal text `Server running at http://127.0.0.1:3000/`. Accept: line-for-line string comparison succeeds. | Must-Have | Low |
| F-003-RQ-003 | Log nothing per request. Accept: stdout and stderr gain no output while requests are served. | Must-Have | Low |

| Req ID | Input Parameters | Output / Response | Performance Criteria |
|---|---|---|---|
| F-003-RQ-001 | Successful `listen` callback (`server.js` line 12) | One stdout line | Emitted once, immediately after the bind |
| F-003-RQ-002 | `hostname` and `port` constants interpolated | Exact URL string | Not applicable |
| F-003-RQ-003 | None | No output | No per-request I/O cost |

| Req ID | Business Rule / Data Validation | Security Requirement | Compliance Requirement |
|---|---|---|---|
| F-003-RQ-001 | Exactly one line, never repeated | No credential, path or environment value in the line | Harness may use the line as a readiness probe |
| F-003-RQ-002 | Text must not vary between runs and platforms | None | Cross-platform parity, the reason the `QA-…` and `Win-…` branches exist |
| F-003-RQ-003 | Request logging is prohibited by design | No request data may be recorded anywhere | No log-retention obligation, since nothing is retained |

**Data requirements.** None stored; stdout is transient.

### 2.2.5 F-004 Requirements — Uniform Request Handling

| Req ID | Description and Acceptance Criteria | Priority | Complexity |
|---|---|---|---|
| F-004-RQ-001 | Treat every HTTP method identically. Accept: `GET`, `HEAD`, `POST`, `PUT`, `DELETE`, `OPTIONS *` and `TRACE` all return `200`; `HEAD` returns the same headers with no body. | Must-Have | Low |
| F-004-RQ-002 | Ignore path and query string. Accept: `/`, `/nope`, `/a/b/c?x=1` all return `200` with the greeting; no `404` is ever produced. | Must-Have | Low |
| F-004-RQ-003 | Ignore request bodies without parsing them. Accept: a `POST` carrying a form body returns `200` with the 14-byte greeting; no parser error is raised. | Should-Have | Low |
| F-004-RQ-004 | Record the `CONNECT` behaviour as a known exception. Accept: a raw `CONNECT` request receives an empty close — zero response bytes — because no `'connect'` listener exists. | Could-Have | Low |

| Req ID | Input Parameters | Output / Response | Performance Criteria |
|---|---|---|---|
| F-004-RQ-001 | Method token, ignored | `200` with greeting; `HEAD` bodyless | Uniform cost; no branching |
| F-004-RQ-002 | `req.url`, ignored | `200` with greeting | Uniform cost |
| F-004-RQ-003 | Request body, ignored (Node may read it from the socket but no code consumes it) | `200` with greeting | No parser, so no body-size limit is imposed by the application |
| F-004-RQ-004 | `CONNECT` method | Socket closed, no HTTP response | Not applicable |

| Req ID | Business Rule / Data Validation | Security Requirement | Compliance Requirement |
|---|---|---|---|
| F-004-RQ-001 | No method whitelist may be introduced | Unsupported methods cannot be used to reach a different code path | Documented as a divergence from HTTP semantics, not a defect |
| F-004-RQ-002 | No routing table may exist | Path traversal has no meaning because no path is read | None |
| F-004-RQ-003 | Bodies must not be buffered or validated | No deserialisation surface, so no injection vector through a body parser | None |
| F-004-RQ-004 | The exception must stay documented | Empty close on `CONNECT` is the only non-`200` outcome | Recorded in §2.4.1 and §2.4.4 |

**Data requirements.** None. No request value is stored, logged or echoed.

### 2.2.6 F-005 Requirements — Mixed-Format Fixture Corpus

| Req ID | Description and Acceptance Criteria | Priority | Complexity |
|---|---|---|---|
| F-005-RQ-001 | Track exactly eleven files, all at the repository root, with no sub-directory. Accept: `git ls-tree -r --name-only HEAD` prints eleven root-level paths. | Must-Have | Low |
| F-005-RQ-002 | Cover nine extensions: `js`, `json`, `md`, `csv`, `pdf`, `jpg`, `doc`, `java`, `txt`. Accept: every extension appears at least once in the root listing. | Must-Have | Low |
| F-005-RQ-003 | Include three distinct binary formats: PDF 1.7, JPEG with an APP1/Exif segment, OLE2 compound document. Accept: magic bytes `25 50 44 46`, `ff d8 ff e1` and `d0 cf 11 e0 a1 b1 1a e1`. | Must-Have | Medium |
| F-005-RQ-004 | Include zero-byte files. Accept: two files of length `0` whose SHA-256 is the empty-input digest `e3b0c442…`. | Must-Have | Low |
| F-005-RQ-005 | Keep the corpus byte-stable. Accept: `git status --porcelain` is empty, and every consumer's diff against a previous run is empty. | Must-Have | Low |
| F-005-RQ-006 | Retain the non-compiling Java source as a parsing fixture. Accept: `LoginTest.java` still holds the bare identifier `Web` on line 7, imports nothing, and no `pom.xml` or `build.gradle` exists. | Could-Have | Low |

| Req ID | Input Parameters | Output / Response | Performance Criteria |
|---|---|---|---|
| F-005-RQ-001 | None | Eleven tracked paths | Repository checkout completes in ordinary time; largest file 9.0 MiB |
| F-005-RQ-002 | None | Extension set of nine | Not applicable |
| F-005-RQ-003 | None | Parsable binaries of three families | Consumers must stream the 9,456,545-byte PDF rather than load it whole |
| F-005-RQ-004 | None | Two empty files | Not applicable |
| F-005-RQ-005 | None | Unchanged tree | Not applicable |
| F-005-RQ-006 | None | One Java source, non-compilable | Not applicable |

| Req ID | Business Rule / Data Validation | Security Requirement | Compliance Requirement |
|---|---|---|---|
| F-005-RQ-001 | No sub-directory may be added | No secrets, credentials or environment files are present | None |
| F-005-RQ-002 | Extension coverage must not shrink | None | Representation of every common ingestion format |
| F-005-RQ-003 | Binaries must remain genuine, not renamed text | Fixed binary test data only; no executable content is added | Media typed by content, verifiable by magic bytes |
| F-005-RQ-004 | Empty files must stay empty | None | Explicit zero-byte edge case |
| F-005-RQ-005 | The `Do not touch!` rule (`README.md`) governs every file | None | Change control is the immutability requirement |
| F-005-RQ-006 | Java file must remain non-compilable; no build file may appear | None | Exercises source parsing without needing a JDK |

**Data requirements.** Static files only: 2,123,398 bytes of JPEG, 9,456,545 bytes of PDF, 98,304 bytes of OLE2, 749 bytes of CSV and the small text artifacts; no runtime read of any of them by `server.js`.

### 2.2.7 F-006 Requirements — Industry Taxonomy Reference Dataset

| Req ID | Description and Acceptance Criteria | Priority | Complexity |
|---|---|---|---|
| F-006-RQ-001 | Open with the single header cell `Industry`. Accept: `head -1 industry.csv` prints `Industry`. | Must-Have | Low |
| F-006-RQ-002 | Provide 43 data rows, each a distinct label. Accept: `wc -l` returns `44` and `sort | uniq -d` after dropping the header returns nothing. | Must-Have | Low |
| F-006-RQ-003 | Use plain LF-separated unquoted cells with no BOM. Accept: byte inspection shows no `\r`, no `"` and no `EF BB BF` prefix. | Should-Have | Low |
| F-006-RQ-004 | Remain inert at runtime. Accept: `server.js` contains no filesystem call and greps clean for `fs.`. | Must-Have | Low |

| Req ID | Input Parameters | Output / Response | Performance Criteria |
|---|---|---|---|
| F-006-RQ-001 | None | First line `Industry` | Not applicable |
| F-006-RQ-002 | None | 43 rows, `Accounting/Finance` through `Other` | 749 bytes; loads in a single read |
| F-006-RQ-003 | None | LF-delimited plain text | Not applicable |
| F-006-RQ-004 | None | No runtime effect | Zero cost — the server never opens the file |

| Req ID | Business Rule / Data Validation | Security Requirement | Compliance Requirement |
|---|---|---|---|
| F-006-RQ-001 | Column count must stay one | No personal or client data in the labels | None |
| F-006-RQ-002 | No duplicates; ordering is author-chosen | None | Closed vocabulary, so a consumer can assert the exact set |
| F-006-RQ-003 | Delimiter and encoding must not change | None | Cross-platform parseability |
| F-006-RQ-004 | The dataset must not become a runtime dependency | Not reachable over HTTP; only filesystem readers see it | None |

**Data requirements.** 43 taxonomy strings, 749 bytes total; no schema, no key, no referential integrity.

### 2.2.8 F-007 Requirements — Dependency-Free Package Manifest

| Req ID | Description and Acceptance Criteria | Priority | Complexity |
|---|---|---|---|
| F-007-RQ-001 | Declare package identity `hello_world@1.0.0`, description `Hello world in Node.js`, author `hxu`, licence `MIT`. Accept: all five values present in `package.json`. | Must-Have | Low |
| F-007-RQ-002 | Declare zero runtime dependencies and a lockfile with one root entry. Accept: no `dependencies` key exists and `package-lock.json` holds only the `""` entry, with no `resolved` or `integrity` field. | Must-Have | Low |
| F-007-RQ-003 | Keep `main` unresolved and provide no `start` script, as recorded. Accept: `main` names `index.js`, that file is absent, and `scripts` has no `start` key. | Could-Have | Low |
| F-007-RQ-004 | Keep the placeholder test script failing. Accept: `npm test` prints `Error: no test specified` and exits `1`. | Could-Have | Low |

| Req ID | Input Parameters | Output / Response | Performance Criteria |
|---|---|---|---|
| F-007-RQ-001 | None | Metadata block consumed by readers | Not applicable |
| F-007-RQ-002 | None | `lockfileVersion` 3 with one package entry | No install step, so no fetch latency exists |
| F-007-RQ-003 | None | Unresolvable `main`; no `start` | Not applicable |
| F-007-RQ-004 | None | `npm test` exit code `1` | Fails immediately, no test process is spawned |

| Req ID | Business Rule / Data Validation | Security Requirement | Compliance Requirement |
|---|---|---|---|
| F-007-RQ-001 | Values must match the lockfile's root entry | No repository URL, homepage or secret in the metadata | Declared MIT licence |
| F-007-RQ-002 | No package may be added to `dependencies` | No transitive dependency can introduce a supply-chain surface | Dependency-free posture is the audit answer |
| F-007-RQ-003 | Inconsistency is documented, not corrected | None | Keeps the fixture byte-identical |
| F-007-RQ-004 | No CI or test framework may be added | None | Automation is explicitly out of scope (§1.3.3) |

**Data requirements.** Manifest and lockfile only; 251 and 247 bytes respectively, no generated or cached artifacts.


### 2.2.9 Command-Level Verification Recipes

These recipes state the exact command for the requirements whose acceptance depends on shell pipelines. They are the authoritative verification procedure and can be run from the repository root against a process started with `node server.js`.

**F-001 — response contract.**

```bash
curl -s -i http://127.0.0.1:3000/            # expect 200 OK, Content-Type: text/plain
curl -s http://127.0.0.1:3000/ | wc -c       # expect 14
```

**F-001-RQ-004 and F-004 — uniformity.** Compare the header block and body of a `GET /` against a `POST /nope` and a `DELETE /`; after discounting `Date`, `Connection`, `Keep-Alive` and `Content-Length`, they must be identical. A `HEAD /` must return the same headers with no body.

**F-002-RQ-003 and F-003 — no hidden inputs, one log line.**

```bash
grep -n "process\." server.js                # expect no match
node server.js > /tmp/out.log 2> /tmp/err.log &
```

`/tmp/out.log` must contain the single line `Server running at http://127.0.0.1:3000/`; `/tmp/err.log` must stay empty while requests are served. A second `node server.js` while the first runs must exit `1` with `EADDRINUSE` on stderr.

**F-005 — corpus shape and byte stability.**

```bash
git ls-tree -r --name-only HEAD | wc -l      # expect 11
git status --porcelain                       # expect empty
sha256sum test.py.txt test.txt.txt           # expect e3b0c442... for both
```

Magic bytes are read with `od -An -tx1 -N8 <file>`: `25 50 44 46 2d 31 2e 37` for `100Pages.pdf`, `ff d8 ff e1` for `demo.jpg`, `d0 cf 11 e0 a1 b1 1a e1` for `sample.doc`.

**F-006 — dataset shape.**

```bash
head -1 industry.csv                         # expect Industry
wc -l industry.csv                           # expect 44
tail -n +2 industry.csv | sort -u | wc -l    # expect 43
tail -n +2 industry.csv | sort | uniq -d     # expect no output
```

**F-007 — dependency-free manifest.**

```bash
grep -c '"dependencies"' package.json        # expect 0
grep -n '"resolved"\|"integrity"' package-lock.json   # expect no match
npm test                                     # expect exit code 1
```


## 2.3 Feature Relationships

### 2.3.1 Feature Dependency Map

Only dependencies visible in the code and files are drawn. The runtime chain is four features wired by three statements in `server.js`; the corpus chain is three features related by containment in the same flat directory. Nothing links the two chains: `server.js` reads no corpus file.

```mermaid
flowchart TD
    subgraph RuntimeChain["Runtime chain — executed by node server.js"]
        F001["F-001 Static Greeting<br/>Response Service"]
        F002["F-002 Fixed Loopback<br/>Endpoint Binding"]
        F003["F-003 Startup Readiness<br/>Announcement"]
        F004["F-004 Uniform<br/>Request Handling"]
    end
    subgraph StaticChain["Static chain — read, never executed"]
        F005["F-005 Mixed-Format<br/>Fixture Corpus"]
        F006["F-006 Industry Taxonomy<br/>Reference Dataset"]
        F007["F-007 Dependency-Free<br/>Package Manifest"]
    end
    F002 -->|"provides the listening socket"| F001
    F001 -->|"supplies the constant reply"| F004
    F002 -->|"successful bind fires the callback"| F003
    F007 -->|"asserts zero dependencies"| F001
    F005 -->|"contains industry.csv"| F006
    F005 -->|"contains both manifests"| F007
```

| Dependent Feature | Depends On | Nature of Dependency | Evidence |
|---|---|---|---|
| F-001 | F-002 | The handler is unreachable until a socket is bound | `server.js` line 12 |
| F-004 | F-001, F-002 | Uniformity is a property of the single constant handler served by the listener | `server.js` lines 6-10 |
| F-003 | F-002 | The announcement is the listen callback's body | `server.js` lines 12-14 |
| F-007 | F-001 | The manifest's absence of dependencies is what makes the reply reproducible across environments | `package.json` |
| F-006, F-007 | F-005 | Both files are members of the corpus; the corpus feature is their container | `git ls-tree -r HEAD` |

No feature depends on F-006, and no feature reads F-005 at runtime. The graph is a shallow forest, not a service mesh.

### 2.3.2 Integration Points

| Feature | Interface and Direction | Contract | Consumer |
|---|---|---|---|
| F-001 | Inbound HTTP response | `200`, `Content-Type: text/plain`, 14-byte body | Any same-host HTTP client |
| F-002 | Inbound TCP listener, loopback only | One listening socket on `127.0.0.1:3000`, plaintext | F-001; QA operator |
| F-003 | Outbound stdout text | One line, `Server running at http://127.0.0.1:3000/` | Operator, supervisor, harness |
| F-004 | Inbound request acceptance | Any method, path, query, header or body accepted without inspection | Verification scripts |
| F-005 | Outbound filesystem read | Eleven files readable at the root path | Analysis and ingestion processes |
| F-006 | Outbound filesystem read | 44-line single-column CSV | Data loaders and parsers |
| F-007 | Outbound descriptor read | Package identity, licence, lockfile version | Readers; no package manager at runtime |

The only bidirectional interface is the HTTP listener. F-003 and F-005 to F-007 are one-way surfaces: the repository emits bytes (a log line or file content) and receives nothing. There is no message broker, database connection, third-party API, identity provider or webhook in the tree — `grep` across `server.js` and both manifests finds no `fs.`, `fetch`, `axios`, `http.request` or datastore client call.

### 2.3.3 Shared Components

| Component | Shared By | Role | Evidence |
|---|---|---|---|
| Node core `http` module | F-001, F-002, F-003, F-004 | Provides `createServer`, the listener and the request pipeline | `server.js` line 1 |
| `server` binding | F-001, F-002, F-003 | The single `http.Server` instance: handler attached, then bound, then announced | `server.js` lines 6, 12 |
| `hostname` and `port` constants | F-002, F-003 | Same two values drive the bind and the text of the log line, so the announcement cannot disagree with the socket | `server.js` lines 3-4, 13 |
| Greeting literal `Hello, World!\n` | F-001, F-004 | The one payload; F-004's uniformity is measured against it | `server.js` line 9 |
| Flat repository root | F-005, F-006, F-007 | Shared namespace with no module boundary, so every file is a peer of every other | `git ls-tree -r --name-only HEAD` |
| `README.md` governance rule | F-005 (and, transitively, all features) | `Do not touch!` is the change-control statement that keeps requirement acceptance valid across runs | `README.md` line 2 |

### 2.3.4 Common Services and Deliberate Absences

The repository has no shared service tier. Every cross-cutting concern a multi-feature system normally factors out is absent, and each absence is itself part of the contract because it removes a way for behaviour to vary.

| Cross-Cutting Service | Status | Evidence | Consequence for Features |
|---|---|---|---|
| Configuration service | Absent | No `process.env` or argument read in `server.js` | F-002's endpoint and F-001's payload cannot be tuned |
| Logging framework | Absent | Only one `console.log`, in the listen callback | F-003 is the complete observability surface |
| Authentication or session service | Absent | No token, cookie or credential handling anywhere | No feature can accept or reject a caller |
| Shared data access layer | Absent | No datastore client; `industry.csv` is opened by nothing | F-006 is inert data, not a service |
| Middleware chain | Absent | `http.createServer` with one inline handler, no framework dependency | F-004 has no interception point |
| Error-handling layer | Absent | No `'error'` listener on the server; no `try` block | Bind failure escapes to the process (see §2.4.1) |
| Health or metrics endpoint | Absent | No route other than the catch-all reply | Readiness is F-003's stdout line only |


## 2.4 Implementation Considerations

### 2.4.1 Technical Constraints

| Feature | Constraint | Evidence | Consequence |
|---|---|---|---|
| F-001 | CommonJS only; no module system switch and no framework | `server.js` line 1 uses `require`; `package.json` has no `"type"` field | The handler cannot be tested or extended without editing the file that defines the contract |
| F-001 | Payload is a literal, not a template or file read | `server.js` line 9 | Any wording change is a breaking change for every downstream assertion |
| F-002 | Bind address and port are module constants | `server.js` lines 3-4 | Two instances cannot coexist, and no port is offered as configuration |
| F-002 | No `'error'` listener and no `try` block around the bind | `server.js` lines 6-14 | A second instance throws an unhandled `EADDRINUSE` event, prints a stack trace that includes local paths to stderr, and exits `1` |
| F-003 | Readiness can only be observed through stdout | `server.js` line 13 | A consumer must attach to the process stream; nothing is written to a file or socket |
| F-004 | `CONNECT` bypasses the request handler entirely | Node dispatches `CONNECT` to the server's `'connect'` event, which has no listener | A raw `CONNECT` receives an empty close with zero response bytes — the single non-`200` outcome in the system |
| F-004 | HTTP/1.0 requests without `Host` are still answered | Measured: `200` with `Connection: close` and no `Content-Length` | Framing differs by protocol version even though the body does not |
| F-005 | Binary fixtures are large relative to the code | `100Pages.pdf` is 9,456,545 bytes; `demo.jpg` is 2,123,398 bytes | Consumers must stream rather than buffer; the PDF is 1,080 pages |
| F-005 | The Java source cannot compile | `LoginTest.java` line 7 is the bare identifier `Web`; no imports; no `pom.xml` or `build.gradle` | The file exercises parsing only; it is excluded from every build |
| F-006 | Dataset carries no schema, key or type declaration | `industry.csv` header is a single cell, `Industry` | Consumers must agree out-of-band that row 1 is a header |
| F-007 | `main` resolves to a file that does not exist and there is no `start` script | `package.json` lines 5-8 | `npm start` and package-root resolution both fail; the documented run procedure is `node server.js` |

**Assumptions.**

1. The consumer starts the process from the repository root, where `server.js` resolves with no path configuration.
2. TCP port `3000` on `127.0.0.1` is free for the run; nothing in the repository can pick another port.
3. The corpus is read at the commit under test, that is, `c82e433`; the `Do not touch!` rule (`README.md`) holds.
4. Node.js provides the HTTP server and default headers; Node v22.23.5 was the version used for every measurement in this section.

### 2.4.2 Performance Requirements

No service-level objective, throughput target or latency budget exists anywhere in the repository: there is no configuration, no metric and no test that states one. The table therefore records what the implementation bounds and what was measured, not a promised figure.

| Feature | Bound in the Implementation | Measured or Derived | Verification |
|---|---|---|---|
| F-001 | One handler, no I/O, no branching | Five concurrent `GET`s answered in 0.7–2.2 ms each on the development host | `curl -w "%{time_total}"` |
| F-002 | One listener, default backlog, no keep-alive tuning | Connections accepted immediately after the readiness line | Start process, then issue a request |
| F-003 | One write at startup | One line, once per process | Captured stdout |
| F-004 | Request body never parsed or buffered by application code | Cost is independent of path length and of method | Repeated requests with differing paths |
| F-005 | Repository size dominated by two binary fixtures | 11,765,296 bytes total across 11 files, of which 11,579,943 are the PDF and JPEG | `ls -l` |
| F-006 | Single 749-byte file | Whole file loads in one read | `wc -c industry.csv` |
| F-007 | No install, so no fetch or resolution latency | `node server.js` starts with no package installation step | Run without `npm install` |

The determinism property means variability, not speed, is the meaningful measure: because the reply is a constant, latency differences between runs carry no information about correctness, and the only performance failure mode a consumer can detect is a refused connection.

### 2.4.3 Scalability Considerations

| Feature | Scalability Property | Limit Observed | Evidence |
|---|---|---|---|
| F-001 | Stateless handler; each request is independent | Bounded only by the Node event loop and socket backlog | `server.js` lines 6-10 |
| F-002 | Fixed single-process, single-port design | A second instance cannot bind; the design admits no horizontal scaling or clustering | `EADDRINUSE` on the second process |
| F-003 | One readiness line per process | A supervisor that expects repeated heartbeats would find none | `server.js` line 13 |
| F-004 | No per-request state, so no memory growth with load | No queue, cache or session store exists to saturate | `server.js` line 6 |
| F-005 | Corpus is fixed in size and read-only | Growth would mean new files, which the `Do not touch!` rule forbids | `README.md` |
| F-006 | Static dataset; nothing indexes or partitions it | 43 rows are always read whole | `industry.csv` |
| F-007 | Dependency-free tree cannot grow a transitive graph | Adding a package would end the reproducibility guarantee | `package.json` |

Scalability is deliberately out of scope: `127.0.0.1` binding (`server.js` line 3) means no load from another host can reach the system, so concurrency beyond a single machine's local clients cannot occur.

### 2.4.4 Security Implications

| Feature | Security Posture | Gap or Risk | Evidence |
|---|---|---|---|
| F-001 | Fixed, non-echoing reply | No security headers: no CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options` or `Referrer-Policy` | `server.js` line 8 sets one header only |
| F-002 | Loopback-bound plaintext listener | No TLS, so no confidentiality control — acceptable only because traffic cannot leave the host | `server.js` lines 3-4 |
| F-002 | Fatal bind error surfaces a stack trace | The trace discloses local filesystem paths on stderr; exit code `1` is correct but the message is unformatted | Measured `EADDRINUSE` trace |
| F-003 | Startup line carries no sensitive value | None material; the line names only the loopback URL | `server.js` line 13 |
| F-004 | No parsing of path, headers or body | No injection surface through a body parser or router; conversely no method whitelist, no CORS policy and no `404` policy | `server.js` line 6 ignores `req` |
| F-004 | `CONNECT` closes with no response | A proxy-style request is silently dropped; no information is disclosed | Raw-socket test |
| F-005 | No credential, key or environment file in the tree | The PDF is a rendered specification for a different project identifier, so it is fixture content rather than project truth | `git ls-tree -r HEAD`; `100Pages.pdf` page 1 |
| F-006 | No personal or regulated data | None — the labels are generic industry names | `industry.csv` |
| F-007 | No dependency, therefore no supply-chain surface | `main` points at a missing file, so publishing or installing the package would fail rather than expose anything | `package.json`, `package-lock.json` |

The published target state — HTTPS, `helmet.js`, CORS and three-tier input validation — appears only in `100Pages.pdf` (page 2, `0. Agent Action Plan`) and in the Express 5.2.1 variant on `origin/QA-26-aug-branch`. Neither is present at `c82e433`; this section documents the gap rather than a plan to close it (§1.3.3).

### 2.4.5 Maintenance Requirements

| Feature | Maintenance Obligation | Trigger for Change | Evidence |
|---|---|---|---|
| F-001 | Keep status, header and body literal; any edit invalidates downstream assertions | A new contract is required — an explicit decision against the `Do not touch!` rule | `server.js` lines 6-10; `README.md` |
| F-002 | Keep `127.0.0.1` and `3000` as constants; do not add configuration | Never, within the fixture's purpose | `server.js` lines 3-4 |
| F-003 | Keep exactly one startup line; do not add request logging | Never | `server.js` line 13 |
| F-004 | Keep the handler free of `req` reads; if routing is ever introduced, the fidelity of the fixture ends | A deliberate scope change, tracked as out of scope in §1.3.3 | `server.js` line 6 |
| F-005 | Preserve all eleven files and their byte content; no `.gitignore`, CI file, build file or sub-directory may be added | Never; the corpus itself is the deliverable | `README.md`; `git status` clean |
| F-006 | Preserve the header and all 43 rows, including ordering and LF line endings | Never | `industry.csv` |
| F-007 | Do not add a dependency or an `engines` pin; leave the placeholder test script failing | A decision to make the repository a real package, which would contradict §1.3.3 | `package.json`, `package-lock.json` |

**Operational notes.** There is no deployment pipeline, no monitoring, no restart policy and no backup obligation, because the repository runs as a foreground process a person starts. Verification after any deliberate change consists of the recipes in §2.2.9 plus a `sha256sum` comparison of the eleven tracked files; the recorded digests of the small text artifacts are `README.md` `01d0651…`, `server.js` `332fc2d…`, `package.json` `799709b…`, `package-lock.json` `46f7913…`, `LoginTest.java` `42b6762…` and `industry.csv` `2044d45…`.


### 2.4.6 Corpus Byte Ledger

The exact per-file byte counts at `c82e433`, from `git ls-tree -r -l HEAD`, are recorded here because corpus size is the one quantitative property a consumer of F-005 can measure.

| File | Bytes | File | Bytes |
|---|---|---|---|
| `100Pages.pdf` | 9,456,545 | `demo.jpg` | 2,123,398 |
| `sample.doc` | 98,304 | `industry.csv` | 749 |
| `server.js` | 342 | `package.json` | 251 |
| `package-lock.json` | 247 | `LoginTest.java` | 128 |
| `README.md` | 73 | `test.py.txt` | 0 |
| `test.txt.txt` | 0 | **Total** | **11,680,037** |

The two binary fixtures account for 11,579,943 bytes, or 99.1 percent of the corpus; the four executable and manifest files together total 968 bytes. A rounded total of roughly 11.77 MB quoted in §2.4.2 for F-005 exceeds this ledger and should be read as superseded by it: the measured total is 11,680,037 bytes.


## 2.5 Traceability Matrix

### 2.5.1 Requirement Traceability Matrix

Every requirement traces to code, and every row names the check that decides pass or fail.

| Requirement | Feature | Implementation | Verification |
|---|---|---|---|
| F-001-RQ-001 | F-001 | `server.js` lines 7, 9 | `curl -i` shows `200 OK` |
| F-001-RQ-002 | F-001 | `server.js` line 8 | Response header reads `text/plain` |
| F-001-RQ-003 | F-001 | `server.js` line 9 | Body length is 14 bytes |
| F-001-RQ-004 | F-001 | `server.js` line 6 (no `req` read) | Two differing requests, identical replies |
| F-001-RQ-005 | F-001 | `server.js` line 8 (sole `setHeader`) | No extra header in the reply |
| F-002-RQ-001 | F-002 | `server.js` line 3 | Off-host connection refused |
| F-002-RQ-002 | F-002 | `server.js` line 4, 12 | `curl` on port 3000 succeeds |
| F-002-RQ-003 | F-002 | `server.js` lines 3-4 | No `process.` match in the file |
| F-002-RQ-004 | F-002 | Absence of an `'error'` listener | Second instance exits `1` with `EADDRINUSE` |
| F-003-RQ-001 | F-003 | `server.js` lines 12-14 | One line on captured stdout |
| F-003-RQ-002 | F-003 | `server.js` line 13 | Exact string match |
| F-003-RQ-003 | F-003 | Only `console.log` in the file is the startup line | No output while requests are served |
| F-004-RQ-001 | F-004 | `server.js` line 6 | Seven methods all return `200` |
| F-004-RQ-002 | F-004 | `server.js` line 6 | Three paths all return `200` |
| F-004-RQ-003 | F-004 | `server.js` lines 6-10 | `POST` with body returns the greeting |
| F-004-RQ-004 | F-004 | Node `'connect'` event, no listener | Raw `CONNECT` yields zero response bytes |
| F-005-RQ-001 | F-005 | Repository root | `git ls-tree -r HEAD` lists 11 paths |
| F-005-RQ-002 | F-005 | Nine file extensions at root | Extension set enumerated |
| F-005-RQ-003 | F-005 | `100Pages.pdf`, `demo.jpg`, `sample.doc` | Magic bytes match the three families |
| F-005-RQ-004 | F-005 | `test.py.txt`, `test.txt.txt` | Both hash to `e3b0c442…` |
| F-005-RQ-005 | F-005 | `README.md` rule plus a clean tree | `git status --porcelain` empty |
| F-005-RQ-006 | F-005 | `LoginTest.java` line 7 | Bare `Web` identifier, no build file |
| F-006-RQ-001 | F-006 | `industry.csv` line 1 | First line is `Industry` |
| F-006-RQ-002 | F-006 | `industry.csv` lines 2-44 | 44 lines, 43 distinct values |
| F-006-RQ-003 | F-006 | `industry.csv` encoding | No CR, no quote, no BOM |
| F-006-RQ-004 | F-006 | `server.js` (no `fs.` usage) | Grep finds no filesystem call |
| F-007-RQ-001 | F-007 | `package.json` lines 2-10 | Five identity values present |
| F-007-RQ-002 | F-007 | `package.json`, `package-lock.json` | No `dependencies` key; one lockfile entry |
| F-007-RQ-003 | F-007 | `package.json` line 5 | `index.js` absent from the tree |
| F-007-RQ-004 | F-007 | `package.json` line 7 | `npm test` exits `1` |

### 2.5.2 Traceability to the Existing Specification

The seven features map onto the capability inventory already recorded in this document, so a reader can move between the narrative sections and these discrete, testable requirements.

| Feature | Capability Described In | In-Scope Item In |
|---|---|---|
| F-001 | §1.2.2 "Serve one static greeting" | §1.3.1 "Static HTTP response" |
| F-002 | §1.2.2 "Bind a fixed loopback endpoint" | §1.3.1 "Fixed loopback binding" |
| F-003 | §1.2.2 "Announce readiness" | §1.3.1 "Startup announcement" |
| F-004 | §1.2.1 limitations — no routing or method discrimination | §1.2.3 "Behaviour is independent of method and path" |
| F-005 | §1.2.2 "Supply a mixed-format ingestion corpus" | §1.3.1 "Mixed-format corpus" |
| F-006 | §1.2.2 "Supply reference data" | §1.3.1 "Reference dataset" |
| F-007 | §1.2.2 major components — manifest and lockfile | §1.3.1 "Package metadata", "Reproducible lockfile" |

Two related documents describe states this section does not cover. The rendered specification in `100Pages.pdf` (page 2, `0. Agent Action Plan`) proposes HTTPS, `helmet.js`, CORS and input validation for the identifier `existing_project_2810_lakshya_ADO_1`; the Express 5.2.1 variant on `origin/QA-26-aug-branch` implements `GET /` and `GET /good-evening` with a `CONNECT` `404` handler. Neither is present at `c82e433`, so neither contributes a feature here; §1.3.3 records both as out of scope.

### 2.5.3 Process Flowchart References

Three diagrams cover the system's processes. The start-and-serve path is drawn in §1.2.2 and the feature dependency graph in §2.3.1. The request lifecycle below expands the request path into its feature touchpoints, including the one exception to uniform handling.

```mermaid
flowchart TD
    Start["Operator runs node server.js"] --> Require["Core http module imported<br/>F-001 system dependency"]
    Require --> Create["createServer registers the handler<br/>F-001"]
    Create --> Bind{"listen 127.0.0.1:3000<br/>F-002"}
    Bind -->|"port free"| Announce["Readiness line on stdout<br/>F-003"]
    Bind -->|"EADDRINUSE"| Crash["Unhandled error event<br/>stderr trace, exit code 1"]
    Announce --> Await["Await inbound request"]
    Await --> Parse["Node HTTP parser accepts request<br/>F-004"]
    Parse -->|"any method except CONNECT"| Reply["Handler sets 200 and text/plain<br/>then ends with 14-byte body<br/>F-001 and F-004"]
    Parse -->|"CONNECT"| Drop["connect event has no listener<br/>socket closed, zero bytes"]
    Reply --> Await
    Drop --> Await
```

Reading the diagram against the requirements: the `Bind` decision is F-002-RQ-001 to F-002-RQ-004, the `Announce` node is F-003-RQ-001 and F-003-RQ-002, the `Reply` node is F-001-RQ-001 to F-001-RQ-005, and the two branches leaving `Parse` are the whole of F-004 — the `Reply` edge for F-004-RQ-001 to F-004-RQ-003 and the `Drop` edge for F-004-RQ-004. No corpus file appears in the diagram, which is the graphical statement of F-006-RQ-004: the data the repository ships is never on the runtime path.


## 2.6 References

- `server.js` — established the entire runtime contract behind F-001 to F-004: the single core `http` import, the constant host `127.0.0.1` and port `3000`, the handler that never reads `req`, the `200` status, the single `Content-Type: text/plain` header, the 14-byte `Hello, World!\n` body, the listen callback that logs one readiness line, and the absence of any export, error listener, filesystem call or environment read.
- `package.json` — established F-007: `hello_world@1.0.0`, description `Hello world in Node.js`, author `hxu`, licence `MIT`, the unresolvable `main: "index.js"`, the placeholder `test` script that exits `1`, and the absence of `dependencies`, `engines`, `repository` or a `start` script.
- `package-lock.json` — established `lockfileVersion` 3 with `requires: true` and a single `""` package entry, with no `resolved` URL, no `integrity` hash and therefore zero pinned dependencies.
- `README.md` — established the project name `hao-backprop-test`, the stated purpose as a backprop integration test project, and the `Do not touch!` change-control rule that underpins F-005-RQ-005.
- `industry.csv` — established F-006: the `Industry` header, 43 unique data rows from `Accounting/Finance` to `Other`, 749 bytes, LF endings, no quoting and no duplicates.
- `LoginTest.java` — established the parsing fixture: package `com.blitzyTest`, one `main` method whose body is the bare identifier `Web` on line 7, no imports, and therefore no compilation.
- `100Pages.pdf` — established the rendered specification fixture (1,080 pages, `%PDF-1.7`, 9,456,545 bytes), its cover identifier `existing_project_2810_lakshya_ADO_1`, and the page-2 `0. Agent Action Plan` target state (HTTPS, `helmet.js`, CORS, validation) that HEAD does not implement.
- `demo.jpg` — established the image fixture: 2,123,398 bytes, JPEG magic bytes `ff d8 ff e1` with an APP1/Exif segment.
- `sample.doc` — established the legacy document fixture: 98,304 bytes, OLE2 magic bytes `d0 cf 11 e0 a1 b1 1a e1`.
- `test.py.txt`, `test.txt.txt` — established the two zero-byte fixtures, both hashing to the empty-input digest `e3b0c442…`.
- Repository root (`""`) — established the flat eleven-file structure with no sub-directory, no `.gitignore`, no CI configuration, no build file and no `node_modules`, and the byte ledger totalling 11,680,037 bytes.
- Git state at `QA-14-dec-win-vm-branch` (`c82e433`, author `Sandeep01Kumar`, 19 Dec 2025) — established the single-commit import, the clean working tree, and the identity of the eleven tracked paths.
- `server.js` and `package.json` at `origin/QA-26-aug-branch` — established the history-only Express 5.2.1 variant with `GET /`, `GET /good-evening`, a `CONNECT` `404` handler and an added dependency, confirming that those capabilities are absent from HEAD and belong to §1.3.3 rather than to this catalog.
- `README.md`, `server.js`, `package.json`, `LoginTest.java`, `industry.csv` — re-read at HEAD for the runtime measurements recorded in §2.4.2 and §2.4.3: five concurrent requests at 0.7–2.2 ms, seven HTTP methods answered `200`, an empty close on `CONNECT`, `EADDRINUSE` with exit code `1`, `npm test` exit code `1` and Node.js v22.23.5.
- No external web source was consulted; every statement in this section rests on the repository files above, in line with the fixture's own evidence base.


### 2.2.10 Requirement Version Control

All thirty requirements are at **version 1.0**, baselined against commit `c82e433` on branch `QA-14-dec-win-vm-branch`. The repository's own rule constrains how they may change.

| Aspect | Rule Applied Here | Evidence |
|---|---|---|
| Baseline | Version 1.0 is the state at `c82e433`; the working tree is clean | `git log -1`, `git status --porcelain` empty |
| Change authority | `README.md` forbids modification, so a requirement revision implies a deliberate break with the fixture's purpose | `README.md` line 2 |
| Effect of a code change | Any edit to `server.js`, `package.json`, `package-lock.json` or `industry.csv` invalidates the affected requirement version and every downstream assertion built on it | Requirements cite exact lines |
| Superseded statements | Off-HEAD variants (Express 5.2.1 on `origin/QA-26-aug-branch`; the `100Pages.pdf` hardening plan) do not version these requirements, because neither is present at the baseline | `origin/QA-26-aug-branch` `server.js`, `package.json`; `100Pages.pdf` page 2 |
| Review trigger | Any non-empty `git status` or changed file digest against the ledger in §2.4.6 | `sha256sum` of the eleven files |


# 3. Technology Stack

## 3.1 Programming Languages

The stack at `c82e433` is one language on one runtime: JavaScript executed by Node.js, in CommonJS form, with no package dependencies. A second language, Java, appears only as a twelve-line source file that no toolchain in the repository can compile. Every other technology layer the standard stack template enumerates — framework, cloud, container, database, CI — is absent, and §3.2 through §3.6 record that absence with its evidence rather than adopting a component the code does not use.

### 3.1.1 Adopted Stack at a Glance

| Layer | Technology | Version | Evidence | Status |
|---|---|---|---|---|
| Language (executable) | JavaScript, ES2015 syntax level | no declared version | `server.js` | Adopted — the only executable language |
| Runtime | Node.js | none pinned; observed `v22.23.5` | `server.js` line 1; `package.json` has no `engines` | Adopted |
| Module system | CommonJS (`require`) | n/a | `server.js` line 1; no `"type": "module"` in `package.json` | Adopted |
| Package manager | npm | none pinned; observed `11.21.3` | `package-lock.json` `lockfileVersion` 3 | Adopted, used only for metadata |
| Language (non-executing) | Java, package `com.blitzyTest` | no build, no source/target level | `LoginTest.java` lines 1-12 | Present, cannot compile |
| Framework | none | — | no dependency in `package.json`; sole `require` is the built-in `http` | Absent |
| Data formats in the corpus | CSV, JSON, Markdown | — | `industry.csv`, the two npm manifests, `README.md` | Present as static data |

### 3.1.2 Languages by Platform and Component

| Component (path) | Language | Runtime / toolchain | Module system | Evidence |
|---|---|---|---|---|
| `server.js` | JavaScript | Node.js | CommonJS (`const http = require('http')`) | line 1 |
| `package.json`, `package-lock.json` | JSON | npm (read-only in this repository) | n/a | whole file |
| `README.md` | Markdown | none — rendered by a viewer | n/a | 2 lines, 73 bytes |
| `LoginTest.java` | Java | none present: no JDK config, no `pom.xml`/`build.gradle`/`.classpath` | n/a — declares package `com.blitzyTest` | `LoginTest.java` line 1 |
| `industry.csv` | CSV (header `Industry` + 43 rows) | none — static data | n/a | `industry.csv` |
| `100Pages.pdf`, `sample.doc`, `demo.jpg` | binary formats (PDF 1.7, OLE2, JPEG) | none — assets consumed by external readers | n/a | file headers |
| `test.py.txt`, `test.txt.txt` | none — zero bytes each | none | n/a | 0-byte blobs |

Two rows deserve emphasis because their file extensions overstate what they are. `test.py.txt` and `test.txt.txt` carry `.py` and `.txt` as *name fragments*, not as extensions recognised by any interpreter, and both are 0 bytes, so no Python interpreter and no toolchain configuration exists in the repository. `LoginTest.java` is syntactically a Java source file but its `main` body is the single bare identifier `Web` at line 7 with no `import` statement anywhere in the file, so the identifier resolves to nothing and the file cannot compile; the JVM is the only platform it names, and no JVM tooling is declared.

### 3.1.3 Language Selection Criteria

The repository holds no architecture decision record, issue or comment that states why these languages were chosen, so the criteria below are the properties the artefacts demonstrably deliver and the constraints in `README.md` and `package.json` they satisfy.

| Criterion | How JavaScript on Node.js satisfies it here | Evidence |
|---|---|---|
| Zero-install execution | The only import is the core `http` module, so `node server.js` runs with no package fetch; `npm ci --dry-run` reports `up to date in 168ms` against an empty tree | `server.js` line 1; `npm ls --all` prints `(empty)` |
| Smallest possible executable surface | A full HTTP listener fits in 14 lines, one handler, no other module | `server.js` |
| Determinism of the runtime contract | The handler compares nothing and emits a literal, so the language offers no construct through which input could vary the reply | `server.js` lines 6-10 |
| Local-only blast radius | The bind address and port are language constants, not configuration | `server.js` lines 3-4 |
| Corpus breadth for integration testing | Format-diverse files coexist under one flat root without any of them implying a toolchain | repository root, nine extensions |
| Fidelity to the ecosystem the fixture imitates | The npm metadata (`hello_world`, `MIT`, the npm-init `test` placeholder) and the off-baseline Express work both live in the Node ecosystem | `package.json`; `origin/QA-26-aug-branch` |

The criteria deliberately do not include throughput, concurrency, type safety, or maintainability at team scale. No code in the repository would exercise them: one handler takes one code path, the listener is unreachable off-host, and the `Do not touch!` rule in `README.md` freezes the code surface.

Java's presence is best read as an artefact, not a selection. `LoginTest.java` reads as a truncated Selenium/WebDriver scaffold — the class name `LoginTest`, the `main` entry point and the dangling identifier `Web` are the vestiges of browser-automation boilerplate — yet the repository declares no Selenium, JUnit or WebDriver dependency, and `package-lock.json` contains no entry for any Java artefact because npm cannot carry one. The language therefore contributes nothing to the runtime, and §3.3 records the dependency consequence.

### 3.1.4 Version Policy, Constraints and Language-Level Dependencies

**No runtime version is pinned.** `package.json` declares no `engines` field, so nothing constrains which Node.js release a consumer uses, and no `.nvmrc`, `.node-version` or tool-version file exists to record one. Behaviour was verified on Node.js `v22.23.5` with npm `11.21.3`, where `node --check server.js` passes and the server satisfies its contract. The constructs in the file — `const`, an arrow function, one template literal, `require` — are ES2015, and every API it calls (`http.createServer`, `server.listen`, `res.setHeader`, `res.end`) is part of the long-stable core `http` surface, so the file is not tied to any recent release.

**The module system is a hard constraint.** The file uses `require` and `package.json` omits `"type": "module"`, so the package resolves as CommonJS. Introducing ESM syntax without changing the manifest — or adding `"type": "module"` without rewriting line 1 — breaks startup, which is the one behaviour the fixture exists to guarantee.

**The language level is a ceiling, not a floor.** No transpiler, bundler, type checker, linter or formatter is configured anywhere in the tree, so the source must be runnable exactly as committed by whatever Node.js release the consumer installs. No `async`/`await`, class, optional chaining or `import`/`export` syntax is used; none would fail on a current runtime, but none is needed.

**Cross-language dependencies are nil.** JavaScript never calls into the Java file, the CSV or the binary assets: `server.js` reads no file, opens no socket outward and reads no environment variable. `grep` across all tracked code returns exactly one `require` and no `process.*`, `fs.`, `fetch(`, `http.request`, `axios` or database driver reference. The Java stub in turn depends on nothing that the repository supplies — no JVM toolchain was even available in the verification environment, where `java` is not installed — so the two languages are isolated from each other and the Java file imposes no constraint on the JavaScript runtime.

**Language-adjacent tooling that would normally accompany these languages is absent:** no JDK configuration, no TypeScript compiler or `tsconfig.json`, no Babel, no ESLint or Prettier configuration, no `Makefile`, and no Python interpreter configuration despite the `.py` name fragment in `test.py.txt`.


## 3.2 Frameworks &amp; Libraries

There is no application framework in this repository and no supporting library. The server layer is the Node.js core `http` module, imported through a single `require` and never wrapped; the runtime supplies it, so it carries no version, no registry entry and no install step. The standard template's frameworks — Flask, Express, LangChain, React, TailwindCSS, React Native, Electron, Swift/UIKit, Kotlin/Android, Objective-C/Cocoa — are all absent, and §3.2.4 explains why the absence is the correct state for a fixture rather than a gap.

### 3.2.1 Core Server Framework: the Built-in `http` Module

| Attribute | Value | Evidence |
|---|---|---|
| Framework | Node.js core `http` — ships with the runtime, not installed | `server.js` line 1: `const http = require('http')` |
| Version | Tied to the Node.js release; nothing declared in the repository | `package.json` has no `dependencies`; no `engines` |
| Server construction | `http.createServer((req, res) => { ... })` — one inline handler | `server.js` line 6 |
| Routing / middleware | None; the handler never reads `req` | `server.js` lines 6-10 |
| Response construction | `res.statusCode = 200`, `res.setHeader('Content-Type', 'text/plain')`, `res.end('Hello, World!\n')` | `server.js` lines 7-9 |
| Listener | `server.listen(port, hostname, callback)` with module constants `'127.0.0.1'` and `3000` | `server.js` lines 3-4, 12 |
| Exports | None — `require('./server.js')` returns `{}`; the file exists for its startup side effect | verified at runtime |
| Error handling | None — no `'error'` listener; a second instance on port `3000` throws `Unhandled 'error' event` and exits `1` | verified at runtime |

```mermaid
flowchart TD
    Proc["Node.js runtime process<br/>node server.js"] --> Mod["server.js<br/>single CommonJS module"]
    Mod -->|"require('http')"| Core["node:http<br/>core module — no version, no install"]
    Mod --> Ctl["console — startup line only"]
    Core --> Bind["TCP listener<br/>127.0.0.1:3000"]
    Bind --> Resp["Every request:<br/>200 · text/plain · Hello, World! 14 bytes"]
    Mod -.->|"no package required"| NodeMods["node_modules never created"]
```

### 3.2.2 Supporting Libraries

None. The verification below covers the entire tracked tree, not just the manifest, so the claim is repository-wide rather than a reading of one file.

| Category | Libraries that would normally appear | Observed state |
|---|---|---|
| HTTP framework / middleware | Express, Fastify, Koa, helmet, cors, express-rate-limit, body parsers | Absent — the sole `require` in all tracked code is `'http'` |
| Logging and metrics | winston, pino, morgan, Prometheus client | Absent — the only output statement is the one `console.log` at startup |
| Configuration | dotenv, convict, `config` | Absent — no `process.env` read; host, port and payload are literals |
| Validation and parsing | Joi, express-validator, a CSV or PDF parser | Absent — no request parsing; `industry.csv` and the binary assets are never opened by code |
| Testing and assertions | Jest, Mocha, Chai, Supertest, JUnit, TestNG, Selenium/WebDriver | Absent — `npm test` runs the npm-init placeholder and exits `1`; `LoginTest.java` imports nothing |
| Build and transform | Babel, webpack, esbuild, TypeScript, ESLint, Prettier | Absent — no configuration file for any of them exists |
| Type definitions | `@types/*`, `typescript` | Absent — no `types` field, no `.ts` file |

The 0-byte placeholders `test.py.txt` and `test.txt.txt` supply no library signal either: they are empty, and `.py.txt` is not an extension any interpreter claims.

### 3.2.3 Compatibility Requirements

| Requirement | Statement | Evidence |
|---|---|---|
| CommonJS resolution | `server.js` must be loaded as CommonJS. `package.json` has no `"type": "module"`, so the file resolves correctly as committed; adding ESM syntax breaks it | `server.js` line 1; `package.json` |
| Node.js core `http` availability | Any Node.js release that provides `http.createServer`, `Server.listen(port, hostname, cb)`, `res.setHeader` and `res.end` will run the file | `server.js` lines 1-14 |
| Lockfile readability | `lockfileVersion` 3 is documented as backwards compatible to npm 7 and is the default written by npm 9+; npm 6 and earlier cannot read it, so a v3 lockfile read with `npm ci` on npm 6 fails in its lockfile verifier | `package-lock.json`; npm CLI documentation and npm/cli changelog |
| Empty dependency graph | `npm ci` / `npm install` must not need the network: with a single root entry and no `resolved`/`integrity` data, `npm ci --dry-run` reports `up to date in 168ms` | `package-lock.json`; verified |
| No engine gate | Nothing rejects an older or newer runtime — the absence of `engines` is what makes the fixture portable across QA hosts | `package.json` |
| No native or platform modules | No addon, `node-gyp` step or platform-specific API is referenced, so behaviour is identical across operating systems | `server.js` |
| Java toolchain | Not a compatibility requirement of the running system: no JDK, build file or dependency coordinates are declared, and the stub cannot compile on any JDK | `LoginTest.java`; no `pom.xml`/`build.gradle` |

### 3.2.4 Justification for the Absence of a Framework

**A framework would add the variance the fixture exists to remove.** The repository's stated purpose is to be a stable target for an external integration process (`README.md`: `test project for backprop integration. Do not touch!`), and §1.1.2 records the design consequence: dependency drift, build scripts and configuration are the confounders a fixture must eliminate. Express, Flask, LangChain or any other framework would introduce a version range, a transitively resolved tree and a registry fetch — three new ways for two runs of the same commit to differ.

**The required behaviour is inside the core module's capability.** The contract is a constant 14-byte body with one declared header, answered identically for every method and path. `http.createServer` plus three response statements covers it; a router, middleware chain or templating layer would add code paths that no requirement exercises.

**The framework choice is already visible off-baseline, and it is not a dependency of this baseline.** Remote branches `origin/QA-26-aug-branch` and `origin/blitzy-f2018e61-…` replace the core module with `express@5.2.1`, add `GET /good-evening` and a raw-socket `CONNECT` 404, and add a `node_modules/` ignore rule. Those commits are later in date than `c82e433` but are not merged into the checked-out branch, and `100Pages.pdf` describes the same direction as a target state including `helmet.js`, CORS and rate limiting. None of it is a component of the technology stack at HEAD; §3.3.3 records the divergence so a reader does not mistake it for the baseline.

**Where a library would eventually be justified, current evidence gives the ordering.** The only concrete proposal anywhere in the repository is the Express/`helmet`/`cors`/`express-rate-limit` hardening plan embedded in `100Pages.pdf`, which implies that if the system ever needed a framework the Node.js ecosystem is the intended one — not a port to Flask or another runtime. That projection belongs to a future revision, not to this section.


## 3.3 Open Source Dependencies

The repository resolves to zero open-source dependencies. This is not a claim read off one manifest: the package declares none, the lockfile pins none, `npm ls --all` returns an empty tree, and a grep across every tracked code and data file finds a single `require` whose argument is the runtime's own `http` module. The only open-source obligations the repository carries are the licences of the artefacts it embeds — and the project declares `MIT` for itself without shipping a `LICENSE` file.

### 3.3.1 Declared Dependencies and the Lockfile

| Manifest field | Observed value | Consequence |
|---|---|---|
| `name` / `version` | `hello_world` / `1.0.0` | Package identity; also the root entry in the lockfile |
| `description` | `Hello world in Node.js` | Tutorial boilerplate, not a product statement |
| `main` | `index.js` | **Unresolved** — no `index.js` exists in the tree, so requiring the package root fails |
| `scripts.test` | `echo "Error: no test specified" && exit 1` | The npm-init placeholder; `npm test` exits `1` by design (verified) |
| `scripts.start` | absent | `npm start` nonetheless runs `node server.js` via npm's implicit default (see §3.6.4) |
| `dependencies`, `devDependencies`, `peerDependencies`, `optionalDependencies` | all absent | No third-party package is declared in any scope |
| `engines`, `type`, `types` | all absent | No runtime gate, no module-type declaration, no type definitions |
| `repository`, `homepage`, `keywords`, `files`, `publishConfig` | all absent | The package has never been prepared for distribution |
| `author` / `license` | `hxu` / `MIT` | Declaration only; no `LICENSE` file is committed |

`package-lock.json` corroborates the manifest instead of extending it:

| Lockfile field | Observed value | Meaning |
|---|---|---|
| `name`, `version` | `hello_world`, `1.0.0` | Matches the manifest |
| `lockfileVersion` | `3` | Modern flat `packages` map, no legacy `dependencies` section |
| `requires` | `true` | Legacy marker retained from earlier npm output |
| `packages` map | one entry, key `""` | Only the project root, restating name, version and `license: MIT` |
| `packages[""].dependencies` | absent | The root declares nothing to resolve |
| `resolved` / `integrity` entries | none | Nothing is fetched, so no URL and no hash is pinned |

Because the lockfile contains no `node_modules/...` key, no `resolved` URL and no `integrity` hash, there is no artefact in the dependency graph that could be substituted or drift: two installations of the same commit are byte-identical by construction, and `npm ci` has nothing to download.

### 3.3.2 Package Registry and Version Pinning

| Concern | Position at HEAD | Evidence |
|---|---|---|
| Registry in use | The default npm public registry is the implied source, but nothing is ever fetched from it: the tree has no `.npmrc`, no scoped registry and no `publishConfig` | no `.npmrc` in the tree |
| Version ranges / pinning | None to observe. No `^`, `~`, exact or wildcard specifier exists anywhere, because no dependency is declared | `package.json` |
| Provenance data | No `resolved` URL, no `integrity` hash, no `_integrity` field | `package-lock.json` |
| Lockfile writer | `lockfileVersion` 3 is the default output of npm 9 and later; the verified environment used npm `11.21.3` | `package-lock.json`; npm CLI docs |
| Consumer compatibility | Readable by npm 7 and later; not readable by npm 6 or earlier, whose `npm ci` fails in its lockfile verifier on v3 input | npm CLI docs, npm/cli issue #6023 |
| Supply-chain surface | Nil at runtime. The only executable dependency is a core module shipped inside the runtime, so there is no transitive tree, no postinstall script and no advisory-affected package | `server.js` line 1 |
| Node.js minimum implied by the package manager | npm 9 requires Node 14.17.0, npm 10 requires 18.17.0, npm 11 requires 20.17.0. The repository declares none of this — it emerges only from whichever npm the consumer runs | npm registry `engines` metadata |

### 3.3.3 Verification That No Dependency Exists Anywhere

| Check | Command concept | Result |
|---|---|---|
| Every import in tracked code and data | grep for `require(`, `import `, `from '` across `.js`, `.json`, `.java`, `.md`, `.csv` files | exactly one match: `server.js:1 require('http')` |
| Resolved tree | `npm ls --all` | `hello_world@1.0.0` then `(empty)` |
| Installability without network | `npm ci --dry-run` | `up to date in 168ms`; working tree stays clean |
| Installed artefacts | `node_modules` directory | does not exist, and no `.gitignore` exists to hide one at HEAD |
| Java dependency coordinates | any `pom.xml`, `build.gradle`, `.classpath`, or an `import` line in `LoginTest.java` | none of either |
| Client libraries for outbound calls | grep for `https`, `fetch(`, `axios`, `http.request` in `server.js` | no match |
| Vendored source | any sub-directory or third-party file at the root | none — the repository has exactly one directory level |

The embedded `100Pages.pdf` cites third-party project URLs (Express, `helmet`, `cors`, `express-rate-limit`, nginx, PM2, Prometheus `json_exporter`, Let's Encrypt, OpenSSL) but a citation in a document asset is not a dependency: none of those packages appears in the manifest, the lockfile, `node_modules` or the source.

### 3.3.4 Off-Baseline Dependency Divergence

One dependency exists in the repository's remote history and must not be attributed to this baseline.

| Branch | Manifest difference | Server difference | Status |
|---|---|---|---|
| `QA-14-dec-win-vm-branch` (checked out, `c82e433`) | none — identical to §3.3.1 | core `http` only | **Baseline** |
| `origin/QA-26-aug-branch` (tip `b4f550d`, 2026-09-03) | `"dependencies": {"express": "5.2.1"}` | Express app with `GET /`, `GET /good-evening`, listen-error callback and a raw `CONNECT` 404 handler | Not merged; later in date, absent from HEAD |
| `origin/blitzy-f2018e61-…` (`01402a1`, 2026-08-27) | same Express addition | same Express lineage | Not merged; adds `blitzy/documentation/` files |

Those branches also add a `.gitignore` whose only rule is `node_modules/` — a file the baseline does not have. A consumer reading the repository through a branch wildcard would therefore see an Express dependency and an ignore rule that the technology stack described here does not contain; the two must be kept apart, exactly as §1.2.1 records for the vendor-specific documentation that lives on the same branches.


## 3.4 Third-Party Services

No third-party service is integrated, configured or called. The system makes no outbound network request of any kind, holds no credential, and emits no telemetry beyond a single line on stdout. Each service category in this part of the standard template is therefore recorded as explicitly absent, with the evidence that establishes the absence, followed by the technologies that appear in the repository's documents or remote branches but that the baseline does not adopt.

```mermaid
flowchart LR
    Op["Operator or test harness<br/>same host"] -->|"HTTP any method · 127.0.0.1:3000"| Srv["Node.js listener<br/>server.js"]
    Srv --> Stat["Constant reply<br/>200 · text/plain · 14 bytes"]
    Srv -.->|"no DNS · no HTTPS client · no identity provider · no telemetry · no cloud SDK"| Ext["Third-party services<br/>none configured"]
```

### 3.4.1 External APIs and Integrations

| Candidate service | State | Evidence |
|---|---|---|
| Any REST or RPC API call | None — no HTTP client is imported or called | `server.js` has one `require` (`http`), used only to create a server; grep finds no `http.request`, `https`, `fetch(`, `axios` or `net.` usage |
| Webhook or callback target | None — nothing is sent outward | handler ends every response immediately |
| Message broker, queue or event bus | None | no client library, no connection string, no configuration |
| DNS or service discovery | None — the only host is the literal `127.0.0.1`, so no name resolution occurs | `server.js` line 3 |
| Data or content feed | None — `industry.csv` and the binary assets are never opened by code | no `fs` usage in `server.js` |

The single integration point in the system is inbound: a TCP listener on the loopback interface at port `3000`, answering every method and path with the same 14-byte body (verified for `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`; `HEAD` returns `200` with no body). Whether a caller is an integration process, a browser or `curl` is indiscernible to the code, because the request object is never read.

### 3.4.2 Authentication and Authorisation Services

None. No identity provider is integrated — the template's `Auth0` or any alternative (Okta, Cognito, Keycloak, an OIDC client) appears nowhere in the tree — and the code contains no credential concept at all.

| Aspect | Observed state | Evidence |
|---|---|---|
| Authentication mechanism | None — no token, session, cookie, API key or header is inspected | `server.js` lines 6-10 never read `req` |
| Credential storage | None — no secret, `.env`, key file or vault reference; grep for token/secret/password/bearer across all text files matches only the `author` field | repository root; `package.json` |
| Authorisation model | None — every request receives the same reply regardless of origin, so no role, scope or tenant exists | verified uniform responses |
| Effective access control | The loopback bind address `127.0.0.1` is the only control: a request from another host cannot reach the listener | `server.js` line 3 |
| Transport security | None — plain HTTP, no TLS termination, no certificate, no proxy tier | `server.js` line 1 imports `http`, not `https` |

### 3.4.3 Monitoring and Observability Services

None. There is no APM agent, no metrics exporter, no log shipper, no tracing SDK and no health endpoint.

| Capability | Observed state | Evidence |
|---|---|---|
| Application metrics | None — no counter, histogram or `/metrics` route | `server.js` has no route and no instrumentation |
| Health / readiness probe | None — an HTTP `200` from `/` is the only signal, and it is the same signal for a healthy process | `server.js` lines 6-10 |
| Structured logging | None — a single `console.log` line at startup (`Server running at http://127.0.0.1:3000/`); nothing is logged per request | `server.js` lines 12-14 |
| Error reporting | None — failures surface as an unhandled `EADDRINUSE` stack trace on stderr with exit code `1`, disclosing local filesystem paths | verified by starting a second instance |
| Distributed tracing | None | no SDK, no propagation header handling |
| External monitoring SaaS | None — no endpoint, key or agent configuration | no configuration files exist |

### 3.4.4 Cloud Platform Services

None. The template's `AWS` — and any alternative cloud — is absent, as are its managed services (compute, managed database, object storage, secret manager, load balancer) and any infrastructure-as-code descriptor.

| Cloud concern | Observed state | Evidence |
|---|---|---|
| Compute platform | None declared — the run procedure is a local process invocation | no `Dockerfile`, no task definition, no `Procfile`, no app manifest |
| Infrastructure as code | None — no `.tf`, `.tfstate`, CloudFormation, ARM or Pulumi file | name-based sweep of the whole tree returned nothing |
| Object storage / CDN | None — the corpus is committed to Git and read from the working tree | repository root |
| Managed secrets or config | None — no environment variable is read anywhere | no `process.env` in `server.js` |
| Managed networking | None — no hostname, no DNS record, no ingress or load balancer | `server.js` line 3 binds a loopback literal |

The application therefore has no cloud footprint to document. Its deployable unit is the repository itself, and §3.6 covers the manual invocation that substitutes for a deployment pipeline.

### 3.4.5 Technologies Named in Repository Assets but Not Adopted

Two repository artefacts discuss a stack the baseline does not contain. Recording them prevents a reader from treating a document asset or a remote branch as the current stack.

| Source | Technologies it names | Where it lives | Relationship to HEAD |
|---|---|---|---|
| `100Pages.pdf` (1,080-page rendered specification for project identifier `existing_project_2810_lakshya_ADO_1`) | Express, `helmet`, `cors`, `express-rate-limit`, nginx reverse proxy, PM2 process manager, Prometheus `json_exporter`, Let's Encrypt/`certbot`, OpenSSL/TLS, Docker health-check guidance | committed at the repository root | Target state only. The PDF proposes them; `package.json` declares no dependency and `server.js` sets one header |
| `origin/QA-26-aug-branch`, `origin/blitzy-f2018e61-…` | `express@5.2.1` | remote branches only, not merged into `QA-14-dec-win-vm-branch` | Divergence recorded in §3.3.4 |

Notably, neither source names any component of the standard stack template's platform layer: `100Pages.pdf` contains no occurrence of AWS, Terraform, GitHub Actions, Python, Flask, Auth0, MongoDB, LangChain, React, TailwindCSS, React Native, Swift, Kotlin, Objective-C or Electron. The only technology direction visible anywhere in the repository is the Node/Express ecosystem, which is consistent with the baseline's language choice and inconsistent with every non-Node branch of the template.


## 3.5 Databases &amp; Storage

The system has no database, no cache and no storage service. Its only persistent state is the Git working tree itself: eleven committed files read by external tooling. At runtime the process holds three module-level constants and produces no write of any kind — no database connection, no cache client, no log file, no temporary file — so every request is answered from a literal held in memory.

### 3.5.1 Primary and Secondary Databases

None. The template's `MongoDB`, and every alternative category of datastore, is absent from the tree.

| Datastore category | Candidates | State | Evidence |
|---|---|---|---|
| Document database | MongoDB, CouchDB, Firestore | None | no driver import, no connection string, no configuration file |
| Relational database | PostgreSQL, MySQL, SQLite | None | no driver, no `.sql` schema, no migration directory, no `.db`/`.sqlite` file |
| Key-value store | Redis, Memcached, DynamoDB | None | no client, no endpoint, no cache layer in the request path |
| Embedded / local store | a JSON or CSV file read at startup | None — `server.js` reads no file | no `fs`, `path` or `readFile` usage |
| Search or analytics store | Elasticsearch, ClickHouse | None | no client, no index definition |
| ORM / ODM / query builder | Mongoose, Prisma, SQLAlchemy equivalent, Knex | None | no dependency in any scope |

The absence is verifiable beyond the manifest: grep across `server.js`, `package.json` and `LoginTest.java` for `sql`, `mongo`, `redis`, `memcach`, `pg.` and `mysql` returns no match, and the lockfile's single root entry means no driver could be installed without the manifest changing.

### 3.5.2 Data Persistence Strategy

Persistence is limited to two fixed forms, neither of which the running process touches.

| Form | Content | Size | Written at runtime? | Read by code? |
|---|---|---|---|---|
| Process memory | `hostname = '127.0.0.1'`, `port = 3000`, and the literal response body `Hello, World!\n` | 14 bytes of payload | No — constants declared at load | Yes, emitted per request |
| Committed corpus | `industry.csv` (header `Industry` + 43 rows), `100Pages.pdf` (1,080 pages), `sample.doc` (OLE2), `demo.jpg` (3,840 × 2,160 JPEG), `LoginTest.java`, `README.md`, two npm manifests, two 0-byte placeholders | 11 files, ~11.6 MB, dominated by the 9.1 MB PDF and 2.1 MB JPEG | No | No — external tooling reads them |

Three consequences follow and are worth stating as design facts rather than omissions:

1. **There is no state transition.** The handler sets a status code, sets one header and ends the response with a literal. It never reads prior state, so no request can influence the next, and no concurrency anomaly can exist.
2. **There is no retention, backup or migration concern.** Nothing is appended, updated or deleted, so there is no schema version, no seed step and no snapshot to take. The Git commit `c82e433` is itself the snapshot.
3. **`industry.csv` is reference data, not a data source.** The 43-row taxonomy is inert — no code opens it — so a change to it alters the corpus a downstream analysis process sees, not the behaviour of the service.

### 3.5.3 Caching

None. There is no cache tier, no CDN, no in-memory cache object, no HTTP cache directive and no conditional-request handling.

| Caching concern | Observed state | Evidence |
|---|---|---|
| Cache layer | None — no Redis/Memcached client, no application-level cache | no dependency, no client code |
| HTTP caching semantics | No `Cache-Control`, `ETag` or `Last-Modified` header is set, so caches in the path have no validator to work from | `server.js` line 8 sets only `Content-Type` |
| Conditional requests | Not handled — the request object is never read, so `If-None-Match` and `If-Modified-Since` cannot produce a `304` | `server.js` lines 6-10 |
| Repeat-request cost | The reply is a string literal, so there is nothing to cache: the work of producing it is a single function call | `server.js` lines 7-9 |
| Response size | 14 bytes, below any meaningful compression threshold; no compression middleware exists | verified `Content-Length: 14` |

Off-baseline, the Express variant on `origin/QA-26-aug-branch` explicitly calls `app.disable('etag')` and strips `if-none-match` from incoming requests to avoid a `304`, which confirms that even the alternative implementation treats HTTP caching as a hazard to be neutralised rather than a feature to adopt. §3.3.4 records that branch as non-baseline.

### 3.5.4 Storage Services and Data-at-Rest Properties

No storage service — object store, block volume, managed file share, NFS mount, secret store — is configured or referenced. The storage surface is the local filesystem of the checkout, holding the corpus listed in §3.5.2.

| Property | Observed state | Note |
|---|---|---|
| Location of stored data | The Git working tree; the repository has exactly one directory level | no `data/`, `storage/` or `uploads/` folder exists |
| Write permissions required | None at runtime — the process opens no file for writing | `server.js` performs no I/O |
| Access control on stored data | Filesystem and Git permissions only; the application neither authenticates nor authorises any read | no credential handling anywhere |
| Encryption at rest | None applied by the application; any encryption would be a property of the host filesystem | no key management, no KMS integration |
| Data classification | Public, non-personal technical content: a text greeting, a taxonomy list, a specification PDF, a photograph, a conference-paper template | observed file contents; §1.3.2 records the same absence of personal, financial or regulated data |
| Integrity mechanism | Git object hashes; the PDF and JPEG carry no application-level checksum | `git ls-files`; no manifest of hashes |
| Volatile state on exit | None — no flush, no checkpoint, no shutdown hook | no signal handler, no graceful-close path |


## 3.6 Development &amp; Deployment

Development and deployment here mean one command on one host. There is no build step, no container image, no pipeline and no orchestration: the committed source is the deployable artefact, it is executed directly by Node.js, and the only automation that runs in the repository (`npm test`) is a placeholder that fails by design.

```mermaid
flowchart TD
    Dev["Operator or QA run"] -->|"git checkout c82e433"| Ws["Working tree<br/>11 files · no install step"]
    Ws -->|"node server.js<br/>or npm start"| Proc["Node.js process starts"]
    Proc -->|"listen 127.0.0.1 : 3000"| Port{"Port available?"}
    Port -->|"yes"| Up["stdout: Server running at http://127.0.0.1:3000/"]
    Port -->|"no — EADDRINUSE"| Down["Unhandled 'error' event<br/>stderr stack trace · exit 1"]
    Up -->|"any method · any path"| Reply["200 · text/plain · 14 bytes"]
    Reply --> Up
```

### 3.6.1 Development Tools and Environment Requirements

| Item | Requirement | Evidence |
|---|---|---|
| Runtime | Node.js with the core `http` module — no version declared or enforced | `package.json` has no `engines`; `server.js` line 1 |
| Package manager | npm, needed only for the `npm start` / `npm test` convenience paths; npm 7 or later to read `lockfileVersion` 3 | `package-lock.json` |
| Installation step | None — no dependency is fetched; `npm ci --dry-run` reports `up to date in 168ms` | `package-lock.json`; verified |
| Editor / IDE configuration | None — no `.editorconfig`, no workspace file, no `.vscode` or `.idea` directory | whole-tree sweep |
| Linter / formatter | None — no ESLint, Prettier or equivalent configuration or dependency | whole-tree sweep |
| Type checking | None — no `tsconfig.json`, no `.ts` source, no `types` field, no JSDoc-only type gate | whole-tree sweep |
| Test runner | None — `scripts.test` is the npm-init placeholder `echo "Error: no test specified" && exit 1`, which exits `1` (verified) | `package.json` |
| Java tooling | None — no JDK configuration, no `pom.xml`, `build.gradle` or `.classpath`; `java` was not even present in the verification environment | `LoginTest.java`; whole-tree sweep |
| Runtime inputs | None — no environment variable, config file or CLI argument is read; host, port and payload are constants | `server.js`; no `process.env` reference |
| Verified toolchain | Node.js `v22.23.5`, npm `11.21.3`; `node --check server.js` passes | measured |

The practical consequence is that nothing about the developer's machine needs pinning except the presence of a Node.js binary. Two developers on different Node.js releases, or on different operating systems, will observe the same reply from the same commit, which is exactly the property the fixture is meant to provide.

### 3.6.2 Build System

There is no build system, and the source is the runnable artefact.

| Concern | Observed state | Evidence |
|---|---|---|
| Build descriptor | None — no `Makefile`, `gulpfile`, `Gruntfile`, `rollup.config`, `webpack.config` or `tsconfig.json` | whole-tree sweep |
| Build script | None — `scripts` holds only `test`; there is no `build`, `compile`, `bundle` or `prepare` entry | `package.json` |
| Transpilation / bundling | None — `server.js` is executed as written; there is no output directory and no compiled artefact | `server.js` |
| Static verification available | Syntax only, on demand: `node --check server.js` (passes) | measured |
| Publication path | None — `main` points at the absent `index.js`, and there is no `files`, `publishConfig` or `prepublishOnly` entry | `package.json` |

A consumer that needs an artefact to move between environments should move the file, not build it.

### 3.6.3 Containerisation and Infrastructure as Code

| Item | State | Evidence |
|---|---|---|
| `Dockerfile` / `Containerfile` | Absent | name-based sweep of the whole tree returned nothing |
| Compose file, Kubernetes manifest, Helm chart | Absent | no `.yml`/`.yaml` file anywhere |
| Container registry reference | Absent | no image name, tag or registry in any file |
| Terraform, CloudFormation, ARM, Pulumi | Absent | no `.tf`, `.tf.json` or template file |
| Configuration management | Absent | no Ansible, Chef, Puppet or shell provisioning script |
| Process supervision | Absent — no systemd unit, no PM2 ecosystem file, no supervisor config | repository root |

Containerising the baseline would itself change its contract: the listener binds `127.0.0.1` inside the container namespace, so a container platform would need host networking or a bind-address change to reach the service at all. The `100Pages.pdf` asset mentions Docker health-check guidance as part of a different project's target state; §3.4.5 records that it is not part of this baseline.

### 3.6.4 Run and Deployment Procedure

Two equivalent invocations exist, both verified against commit `c82e433`.

| Procedure | Command | Observed result |
|---|---|---|
| Direct execution (primary) | `node server.js` | Prints `Server running at http://127.0.0.1:3000/`; serves `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n` |
| Package-manager execution | `npm start` | Prints `> hello_world@1.0.0 start` / `> node server.js` and the same startup line; a concurrent request returned `200` with 14 bytes |
| Declared test command | `npm test` | Prints `Error: no test specified`, exits `1` |

The `npm start` result needs one clarification, because the manifest declares no `start` script: npm documents that when `scripts` has no `start` property it runs `node server.js`, and its longer `scripts` page adds the condition that a `server.js` file exists in the package root. That fallback was implemented in npm 7 and is present in npm 9, 10 and 11. It was then removed in `@npmcli/run-script` 11.0.0, which npm 12 depends on, so on npm 12 and later `npm start` requires an explicit `start` script. The durable deployment instruction for this repository is therefore `node server.js`, not `npm start`.

Operationally, the deployment is constrained in ways a reader must plan around:

| Constraint | Effect |
|---|---|
| Loopback bind at `127.0.0.1` | The service is reachable only from the same host; there is no remote deployment topology |
| Fixed port `3000` | A second instance on the same host fails to bind: unhandled `'error'` event, stack trace on stderr, exit code `1` |
| No supervisor or restart policy | The process runs until it is killed or the host reboots; nothing restarts it |
| No graceful shutdown | No `SIGTERM`/`SIGINT` handler, no connection draining, no cleanup |
| No health endpoint | Readiness can only be inferred by a successful request to `/` or by the single stdout line |
| No configuration | Nothing can be tuned per environment; the same constants apply everywhere |

### 3.6.5 CI/CD Requirements

No pipeline exists at HEAD: the repository contains no `.github/workflows`, no `.gitlab-ci.yml`, no Jenkinsfile, no `.circleci` configuration and no CI status badge. The template's `GitHub Actions` is not configured here, and neither is any other provider.

Should a pipeline ever be added, the following requirements follow from what the repository actually does:

| Pipeline stage | Requirement derived from the baseline |
|---|---|
| Setup | Provide a Node.js runtime; do not require a package install, and if one is run, use npm 7 or later so the `lockfileVersion` 3 lockfile is readable |
| Test gate | Do not wire `npm test` as a gate unchanged — it exits `1` by design. A real gate must start the server, request `http://127.0.0.1:3000/` and assert `200`, `text/plain` and a 14-byte body |
| Build | No build step to run; there is no artefact to produce or cache |
| Container / publish | Nothing to build or push — no `Dockerfile`, no `main` target, no `publishConfig` |
| Platform parity | Keep the check platform-neutral: the code has no platform-specific API, and the `QA-…` / `Win-…` branch names show parity across hosts is the property under test |
| Change control | Any pipeline must respect the `Do not touch!` rule in `README.md`; modifying `server.js` invalidates every downstream assertion built on the 14-byte contract |
| Version control hygiene | No `.gitignore` exists at HEAD, so an install that creates `node_modules` would leave it untracked-but-visible; the off-baseline branches add a `node_modules/` rule for exactly that reason |


## 3.7 References

- `server.js` — established the entire runtime stack: one CommonJS `require('http')`, module constants `127.0.0.1` and `3000`, the single inline handler setting `200`, `Content-Type: text/plain` and the 14-byte `Hello, World!\n` body, the three-argument `server.listen`, the single startup `console.log`, no exports, no `'error'` listener, no environment read and no file I/O.
- `package.json` — established package identity `hello_world@1.0.0` under MIT with author `hxu`, the unresolved `main: "index.js"`, the `test` placeholder script that exits `1`, the absence of a `start` script, and the absence of every dependency, `engines`, `type`, `types`, `repository` and `files` field.
- `package-lock.json` — established `lockfileVersion` 3 with `requires: true` and a single root `packages[""]` entry carrying no `resolved` or `integrity` data, proving the dependency graph is empty.
- `README.md` — established the project name `hao-backprop-test`, the fixture purpose and the `Do not touch!` rule that freezes the stack.
- `LoginTest.java` — established the inert Java artefact: package `com.blitzyTest`, one `main` method whose body is the bare identifier `Web` at line 7, no imports, therefore non-compilable.
- `industry.csv` — established the only structured reference dataset: header `Industry` plus 43 rows, never read by code.
- `100Pages.pdf` — established the technology list proposed for a different project identifier (`existing_project_2810_lakshya_ADO_1`): Express, `helmet`, `cors`, `express-rate-limit`, nginx, PM2, Prometheus `json_exporter`, Let's Encrypt/`certbot`, OpenSSL/TLS, Docker health checks, and its lack of any AWS, Terraform, Python, Flask, Auth0, MongoDB, LangChain, React or other non-Node component.
- `sample.doc`, `demo.jpg`, `test.py.txt`, `test.txt.txt` — established the non-code corpus: a 98,304-byte OLE2 Word document, a 3,840 × 2,160 JPEG, and two 0-byte placeholders whose `.py`/`.txt` name fragments imply no toolchain.
- Repository root (`""`) — established the flat eleven-file layout with exactly one directory level, no sub-folders, no `.gitignore`, no `.npmrc`, no `node_modules`, no build descriptor, no container definition, no infrastructure-as-code file, no CI workflow and no environment template.
- Git refs `c82e433` (`QA-14-dec-win-vm-branch`, baseline) and `origin/QA-26-aug-branch` / `origin/blitzy-f2018e61-ebb8-445a-9415-5216556b30c9` — established the baseline commit, its single `Add files via upload` history, and the off-baseline `express@5.2.1` variant with `GET /good-evening`, the raw `CONNECT` 404 handler and the `node_modules/` ignore rule.
- `package.json`, `server.js` and `.gitignore` read at `origin/QA-26-aug-branch` — established exactly how the off-baseline dependency and server differences diverge from HEAD.
- [web] npm Docs, `package-lock.json` (CLI v9/v10/v11) — confirmed `lockfileVersion` 3 semantics, its backwards compatibility to npm 7, and that npm 9+ writes it by default.
- [web] npm Docs, `config` — lockfile-version — confirmed the current default lockfile version and its v3 default behaviour.
- [web] npm Docs, `npm-start` and `scripts` (CLI v9/v10/v11) — confirmed that npm runs `node server.js` when no `start` script is declared and a `server.js` exists in the package root.
- [web] npm/cli PR #5605 and `CHANGELOG.md` at v9.0.0 — confirmed npm 9.0.0 (2022-10-19) made v3 lockfiles the default, and npm 9's Node.js requirement of 14.17.0.
- [web] npm/cli issue #6023 and commit 96a0d2802 — confirmed npm 6 and earlier cannot read a `lockfileVersion` 3 lockfile, and that the `server.js` start default was implemented in npm 7.
- [web] `@npmcli/run-script` CHANGELOG 11.0.0 and `npm/cli` package.json at latest — confirmed the `server.js` start fallback was removed for npm 12, so `node server.js` is the durable run instruction.
- [web] npm registry metadata for `npm@9.0.0`, `npm@10.0.0` and `npm@11.0.0` — confirmed the Node.js engine ranges of npm 9 (14.17.0), npm 10 (18.17.0) and npm 11 (20.17.0).


# 4. Process Flowchart

## 4.1 Core Business Processes

The repository executes one business process — answer every HTTP request with a constant greeting — wrapped in a startup process that either binds `127.0.0.1:3000` or crashes. Of the seven catalogued features (§2.1), four execute (`F-001` Static Greeting Response Service, `F-002` Fixed Loopback Endpoint Binding, `F-003` Startup Readiness Announcement, `F-004` Uniform Request Handling) and three are inert data read only by external tooling (`F-005`, `F-006`, `F-007`). Every flow below is bounded by that split: there is no user account, no session, no workflow state carried between requests, and no asynchronous work of any kind.

`server.js` is the whole timeline of the system in 15 lines: `require('http')` (line 1), two constants (lines 3-4), one handler that sets a status, one header and a body (lines 6-10), and one `listen` call whose callback logs a single line (lines 12-14).

### 4.1.1 End-to-End User Journeys

Four journeys exist, and each is a sequence of shell-level steps rather than an application-level workflow. They are the same four listed as primary user workflows in §1.3.1, expressed here as flows with decision points and error exits.

| Journey | Actor | Trigger | Success terminal state | Failure terminal states |
|---|---|---|---|---|
| J-1 Start the fixture | Operator or QA run | `node server.js` from the repository root | One stdout line `Server running at http://127.0.0.1:3000/` and a foreground process serving requests | `EADDRINUSE` stack trace on stderr, exit code `1`; `node .` resolves `main: "index.js"` and exits `1`; `npm test` exits `1` by design |
| J-2 Exercise the endpoint | Same-host HTTP client | Any request to `http://127.0.0.1:3000/` | `200 OK`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n` | Connection refused when the process is not listening, or when the client addresses a non-loopback interface; `400 Bad Request` when Node's parser rejects the request; zero response bytes for `CONNECT` |
| J-3 Ingest the corpus | External analysis, parsing or documentation process | Filesystem read of the repository root | All eleven tracked files read, including the 9.0 MiB PDF, the JPEG, the OLE2 document and the two zero-byte placeholders | Process-local: the server never participates, so no server-side failure state exists |
| J-4 Compare runs | Operator | Re-run J-1 to J-3 against the unchanged commit | Empty diff against the previous run | Any non-empty diff invalidates the fixture's purpose and points at a consumer-side change |

Journeys J-1 and J-2 are the only ones that touch running code, and they share one process lifetime. J-3 crosses no interface: `server.js` contains no filesystem call, so the corpus and the HTTP path are disjoint (§2.3.1).

### 4.1.2 High-Level System Workflow

The workflow spans three actors — the operator's shell, the Node.js process, and the same-host HTTP client — with one decision diamond at startup (port acquisition) and one inside request handling (parser acceptance, then protocol-level method dispatch).

```mermaid
flowchart TD
    subgraph LaneOperator["Operator / QA run"]
        StartJ1(["Start: checkout c82e433"]) --> LaunchJ1["Run node server.js<br/>from repository root"]
        WatchReady{"Readiness line<br/>written to stdout?"}
        IssueReq["Issue HTTP request to<br/>http://127.0.0.1:3000/"]
        VerifyBody{"200 OK, text/plain,<br/>14-byte body?"}
        EndOK(["End: fixture verified"])
        AbortRun["Record startup failure<br/>release port 3000, retry once"]
        EndAbort(["End: run aborted"])
    end

    subgraph LaneProcess["Node.js process (server.js)"]
        BindCall["server.listen(3000,<br/>'127.0.0.1')"]
        PortFree{"Port 3000<br/>available?"}
        CrashUnhandled["Unhandled 'error' event:<br/>stack trace on stderr"]
        AnnounceReady["console.log startup line<br/>lines 12-14"]
        AcceptReq["Listening socket accepts<br/>loopback connection only"]
        HandleReq["Handler: statusCode 200,<br/>Content-Type text/plain"]
        EmitBody["res.end('Hello, World!\n')<br/>14 bytes"]
        IdleSocket["Socket idle, keep-alive<br/>advertised timeout=5"]
        CloseSocket["Socket closed"]
    end

    subgraph LaneClient["Same-host HTTP client"]
        SendAny["Send any method, any path,<br/>any headers, any body"]
        RecvGreeting["Receive 200 and the<br/>constant greeting"]
    end

    LaunchJ1 --> BindCall
    BindCall --> PortFree
    PortFree -->|"yes"| AnnounceReady
    PortFree -->|"no"| CrashUnhandled
    CrashUnhandled -->|"exit code 1"| WatchReady
    AnnounceReady --> WatchReady
    WatchReady -->|"line present"| IssueReq
    WatchReady -->|"no line"| AbortRun
    AbortRun --> EndAbort
    IssueReq --> SendAny
    SendAny --> AcceptReq
    AcceptReq --> HandleReq
    HandleReq --> EmitBody
    EmitBody --> RecvGreeting
    RecvGreeting --> VerifyBody
    VerifyBody -->|"matches"| EndOK
    VerifyBody -->|"differs"| AbortRun
    EmitBody --> IdleSocket
    IdleSocket -->|"new request on same socket"| HandleReq
    IdleSocket -->|"idle timeout or client close"| CloseSocket
```

### 4.1.3 System Interactions

Only two components exist at runtime — the process and its one listener — so the interaction inventory is short and complete.

| Interaction | From | To | Mechanism | Synchronous? | Failure signal |
|---|---|---|---|---|---|
| Bind request | `server.js` line 12 | Host TCP stack | `server.listen(port, hostname, callback)` | Callback on success | `'error'` event, `EADDRINUSE`, unhandled |
| Readiness announcement | Listen callback (line 13) | stdout | `console.log` with the interpolated host and port | Fire-and-forget | No signal; absence of the line is the only indicator |
| Connection acceptance | HTTP client | `http.Server` | TCP connect to `127.0.0.1:3000` | Event-driven | `ECONNREFUSED` when nothing is listening |
| Request delivery | Node HTTP parser | Inline handler (line 6) | `'request'` event, emitted once per parsed request | Event-driven | Parser rejection emits no `'request'`; Node answers `400` itself |
| Response emission | Handler | Client socket | `res.statusCode`, `res.setHeader`, `res.end` | Synchronous within the handler | None observable; the handler never awaits or checks completion |
| Foreign-interface rejection | Off-host client | Host TCP stack | TCP connect to a non-loopback address | n/a | Connection refused — verified against host address `100.64.48.14`, which returned no response while `127.0.0.1` returned `200` |

There is no second process, no inter-process channel, no shared memory, no timer, and no background job. `grep` over `server.js` for `setTimeout`, `setInterval`, `child_process`, `cluster` and `worker_threads` returns nothing, so the process has exactly one execution context and does nothing when no request arrives.

### 4.1.4 Decision Points

Every branch in the running system is one of six conditions. Five are decided by Node.js itself and only one — port acquisition — is reached by application code that writes anything.

| ID | Decision | Decided by | True branch | False branch | Evidence |
|---|---|---|---|---|---|
| DP-1 | Is TCP port 3000 on `127.0.0.1` free? | Host TCP stack, via `listen` | Callback fires, readiness line written | Unhandled `'error'` event, stack trace, exit code `1` | Measured second instance: `listen EADDRINUSE: address already in use 127.0.0.1:3000` |
| DP-2 | Is the request line and header block parseable HTTP? | Node HTTP parser | `'request'` event, handler runs | Node writes `400 Bad Request` with `Connection: close`; no application code runs | Raw socket test: `NOT-HTTP-AT-ALL` produced `HTTP/1.1 400 Bad Request \| Connection: close` |
| DP-3 | Does an HTTP/1.1 request carry a `Host` header? | Node HTTP parser | Handler runs | `400 Bad Request`, `Connection: close`, `Transfer-Encoding: chunked`, body `0` | Raw socket test without `Host` |
| DP-4 | Is the method `CONNECT`? | Node HTTP server event dispatch | Socket closed with zero response bytes — the server's `'connect'` event has no listener | Handler runs and returns the greeting | Raw socket test: `CONNECT example.com:443` produced no bytes at all |
| DP-5 | Has the idle keep-alive socket exceeded its timeout? | Node socket timer, default 5000 ms and not configured in `server.js` | Server closes the socket | Socket stays open for the next request | Measured close after 6,010 ms; header advertises `Keep-Alive: timeout=5` |
| DP-6 | Does the observed response match the expected contract? | Operator or verification script (outside the system) | Run passes | Run fails; no server-side signal is produced | `curl -i` comparison per §2.2.9 |

DP-4 is the only decision that produces neither a greeting nor an HTTP status, and §2.2's F-004-RQ-004 records it as a known exception rather than a defect.

### 4.1.5 Error Handling Paths

The application contains no error handling: no `try` block, no `'error'` listener, no `clientError` listener, no `uncaughtException` handler and no per-request logging. Every error path therefore terminates at either Node's own default behaviour or the operating system, and each is reproducible.

| Error condition | Observed outcome | Where it is produced | Recoverable in-process? |
|---|---|---|---|
| Port 3000 occupied | `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` on stderr; `code: 'EADDRINUSE'`, `errno: -98`, `syscall: 'listen'`; exit code `1`; the incumbent process keeps serving | Node, because no `'error'` listener exists | No — the process terminates |
| Package-root execution (`node .`) | `Error: Cannot find module '.../index.js'. Please verify that the package.json has a valid "main" entry`; exit code `1` | Module resolver, because `main` names an absent file | No |
| Malformed request line | `400 Bad Request`, `Connection: close` | Node parser default (`clientError`) | Yes — the listener survives; other connections are unaffected |
| HTTP/1.1 request without `Host` | `400 Bad Request`, chunked body `0`, `Connection: close` | Node parser | Yes — listener survives |
| `CONNECT` request | Empty close, zero response bytes | Absent `'connect'` listener | Yes — listener survives |
| Idle keep-alive connection | Socket closed by server after ~5-6 s | Node socket timer | Yes — a new connection is accepted immediately |
| Off-loopback request | Connection refused, no bytes | Host TCP stack; the listener binds `127.0.0.1` only | Not applicable |
| `SIGTERM` / `SIGINT` | Process ends immediately, no draining, no message | Default signal disposition | Not applicable |
| Declared `Content-Length` larger than the body sent | `200` returned immediately with the greeting; the unread body is never awaited | Handler ends the response without reading `req` | Yes — verified with a 10 MB declaration and 10 KB transmitted |
| Oversized request body (200 KB `POST`) | `200` returned with the greeting; body never parsed | Handler never reads `req` | Yes |
| Failing declared test | `npm test` prints `Error: no test specified`, exit code `1` | `scripts.test` placeholder in `package.json` | No — fails by design |

The asymmetry is the point: no client input can produce a server-side error, and the only error the system can produce on its own is a startup bind failure — which is loud, unformatted, and fatal.


## 4.2 Integration Workflows

The system integrates inbound only. Its entire integration surface is one loopback HTTP listener plus two one-way, non-runtime surfaces: a stdout line for whoever supervises the process, and a flat directory of eleven files for whoever ingests the corpus. There is no outbound HTTP client, no message broker, no database driver, no webhook, no scheduled job and no third-party SDK — `grep` across `server.js`, both manifests and `LoginTest.java` returns zero matches for `http.request`, `https`, `fetch(`, `axios`, `fs.`, `child_process`, `crypto` and every datastore client name.

### 4.2.1 Integration Surface Inventory

| Interface | Direction | Protocol / form | Producer | Consumer | Contract |
|---|---|---|---|---|---|
| `127.0.0.1:3000` listener | Inbound, bidirectional | HTTP/1.1 over plaintext TCP, loopback interface only | `server.js` line 12 | Any same-host client | Any method, any path → `200`, `Content-Type: text/plain`, 14-byte body |
| Startup readiness line | Outbound, one-way | stdout text | `console.log` at line 13 | Operator, harness, supervisor | Exactly `Server running at http://127.0.0.1:3000/`, written once per process |
| Error output | Outbound, one-way | stderr text | Node's uncaught `'error'` path | Operator, harness | An `EADDRINUSE` stack trace only on bind failure; nothing per request |
| Repository corpus | Outbound, one-way, read-only | Filesystem read of eleven root files | The committed tree at `c82e433` | Analysis, parsing and documentation processes | Byte-stable content; total 11,680,037 bytes (§2.4.6) |
| npm metadata | Outbound, one-way, descriptor | `package.json`, `package-lock.json` | The committed manifests | Readers needing identity or licence | `hello_world@1.0.0`, MIT, `lockfileVersion` 3, zero dependencies |

No interface in this table calls out. A response is produced only after a request arrives, and nothing is pushed, polled or subscribed.

### 4.2.2 Data Flow Between Systems

Two disjoint data paths exist, and the repository holds no code that connects them: the HTTP path carries a 14-byte constant from a literal in `server.js` to a socket, and the corpus path carries committed bytes from the filesystem to an external reader.

```mermaid
flowchart LR
    subgraph RuntimePath["Runtime data path — in memory only"]
        Literal["String literal<br/>'Hello, World!\n'<br/>server.js line 9"]
        RespObj["res object<br/>statusCode 200<br/>Content-Type text/plain"]
        Sock["Loopback TCP socket<br/>127.0.0.1:3000"]
        ClientBuf["Client receive buffer<br/>14 bytes"]
        Literal --> RespObj --> Sock --> ClientBuf
    end

    subgraph CorpusPath["Corpus data path — filesystem only"]
        Tree["Repository root<br/>11 files / 11,680,037 bytes"]
        Reader["External ingestion process"]
        Tree -->|"read, streamed for the 9.0 MiB PDF"| Reader
    end

    Stdout["stdout<br/>one readiness line"]
    Stderr["stderr<br/>EADDRINUSE trace only"]

    subgraph OpsPath["Operational data path"]
        Operator["Operator / harness"]
        Operator -->|"captures"| Stdout
        Operator -->|"captures on failure"| Stderr
    end

    Note1["server.js reads no corpus file;<br/>corpus path and runtime path never meet"]
    Reader -.-> Note1
```

Nothing crosses a process boundary except the response bytes and the two text streams. No data is written to disk, no value is cached between requests, and no field of any request reaches any output — the handler never reads `req` (`server.js` line 6), so `POST /a?b=c` with a body and `GET /` with none are byte-identical at the client.

### 4.2.3 API Interactions

The system exposes one catch-all endpoint and consumes none.

| Attribute | Value | Evidence |
|---|---|---|
| Base URL | `http://127.0.0.1:3000` | `server.js` lines 3-4, 12 |
| Paths recognised | None individually — every path is answered identically, including `/`, `/nope`, `/a/b/c?x=1` | Handler ignores `req.url` |
| Methods recognised | None individually — `GET`, `HEAD`, `POST`, `PUT`, `DELETE`, `OPTIONS *` and `TRACE` all return `200`; `CONNECT` is the sole exception | Measured per method |
| Request parameters | None read — no query, header, cookie or body value is inspected | `server.js` line 6 |
| Success response | `200 OK`; `Content-Type: text/plain`; `Content-Length: 14`; body `Hello, World!\n` | Measured header block |
| Node-added headers | `Date`, `Connection`, `Keep-Alive: timeout=5`, `Content-Length` | Measured header block |
| Absent headers | No `ETag`, `Cache-Control`, `Last-Modified`, `X-Powered-By`, `Server`, CORS or security headers | Measured header block |
| Error responses | `400 Bad Request` from Node's parser only; no application-level error status exists | Raw socket tests |
| Outbound API calls | None | `grep` for `http.request`, `fetch(`, `axios`, `https` returns zero matches |

A client therefore cannot tell whether a request was well-formed, appropriately addressed, or authorised by reading the response — because the response is a constant.

### 4.2.4 Event Processing Flows

There is no application event system: no emitter is constructed, no handler is registered for any application-level event, and no callback other than the `listen` callback exists. Processing is driven entirely by the events Node's `http.Server` emits, and the app subscribes to one of them — the implicit `'request'` handler passed to `createServer`.

| Server event | Listener in `server.js` | Consequence |
|---|---|---|
| `'request'` | Yes — the inline `(req, res) => {...}` at line 6 | Writes `200`, the media type and the greeting |
| `'listening'` | Indirectly, through the `listen` callback at line 12 | Writes the single readiness line |
| `'error'` | No | `EADDRINUSE` becomes an unhandled event: stack trace, exit code `1` |
| `'connect'` (`CONNECT` method) | No | Socket closes with zero response bytes |
| `'clientError'` | No | Node's default `400 Bad Request` response and connection close |
| `'upgrade'` | No | No WebSocket or protocol-upgrade handling exists |
| `'close'` (server) | No | Shutdown produces no message and no drain |

The event chain for a single accepted request is short and terminates in the handler: `'connection'` → parser consumes the request line and headers → `'request'` → handler writes the response → the socket returns to keep-alive until its ~5-6 s idle timeout. Verified behaviour: 50 concurrent `GET`s all returned `200`, and every socket was answered on the same event loop because no handler work blocks.

### 4.2.5 Batch Processing Sequences

None exist. The repository contains no scheduler, no queue, no cron entry, no filesystem traversal at runtime, and no loop that iterates data — `server.js` has no `setTimeout`, `setInterval`, `Promise`, `async` or `await`, and reads no file. The corpus is batch-consumable in the sense that an external process may read all eleven files in one pass, but that sequence is driven entirely by the consumer: the repository neither initiates it nor observes it, and `server.js` would behave identically if the corpus were deleted.

### 4.2.6 Integration Sequence Diagram

The full runtime sequence, including the startup branch, is one exchition of four participants and no asynchronous continuation.

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator (shell)
    participant Proc as Node process (server.js)
    participant OS as Host TCP stack
    participant Cl as Same-host HTTP client

    Op->>Proc: node server.js
    Proc->>OS: server.listen(3000, '127.0.0.1')
    alt port 3000 free
        OS-->>Proc: 'listening'
        Proc-->>Op: stdout "Server running at http://127.0.0.1:3000/"
    else port 3000 in use
        OS-->>Proc: 'error' EADDRINUSE (no listener registered)
        Proc-->>Op: stderr stack trace, exit code 1
    end

    Cl->>OS: TCP connect 127.0.0.1:3000
    OS-->>Cl: connection accepted
    Cl->>Proc: request line and headers (any method, any path)
    alt parser accepts the request and method is not CONNECT
        Proc-->>Cl: 200 OK / Content-Type text/plain / Content-Length 14
        Proc-->>Cl: Hello, World!\n
    else parser rejects the request
        Proc-->>Cl: 400 Bad Request / Connection close
    else method is CONNECT
        Proc-->>Cl: (no bytes — socket closed)
    end

    Note over Proc,Cl: socket idles ~5 s (Keep-Alive: timeout=5), then the server closes it
    Note over Proc: no per-request logging on stdout or stderr
```

The corpus-ingestion sequence involves no server participant at all, and is included because the `README.md` purpose — "test project for backprop integration" — is exercised through it rather than through HTTP.

```mermaid
sequenceDiagram
    autonumber
    participant Tool as External ingestion process
    participant FS as Repository root (11 files)
    participant Proc as Node process (optional, independent)

    Tool->>FS: read package.json and package-lock.json (identity, zero dependencies)
    Tool->>FS: read server.js (342 bytes) and README.md (73 bytes)
    Tool->>FS: stream 100Pages.pdf (9,456,545 bytes), demo.jpg (2,123,398 bytes), sample.doc (98,304 bytes)
    Tool->>FS: read industry.csv (749 bytes — header plus 43 rows)
    Tool->>FS: read LoginTest.java (128 bytes, non-compiling) and two zero-byte placeholders
    FS-->>Tool: bytes only — no transformation, validation or callback exists in the repository
    Note over Tool,Proc: server.js opens no corpus file, so ingestion succeeds or fails independently of the listener
```


## 4.3 Flowchart Requirements and Validation Rules

This sub-section fixes what each workflow diagram must contain, and then records the rules, validations, authorisation checkpoints and compliance checks that sit inside those flows. Because the system has one endpoint and no user model, several categories are deliberately empty; each empty category is stated with the evidence that establishes the absence, so a reader does not go looking for a check that does not exist.

### 4.3.1 Required Elements per Workflow

Four workflows are diagrammable. Each row states what the corresponding diagram must show.

| Workflow | Start point | End points | Process steps | Decision diamonds | System boundary | User touchpoints |
|---|---|---|---|---|---|---|
| W-1 Startup and bind (`server.js` lines 1-14) | `node server.js` invoked from the repository root | (a) readiness line on stdout, listener live; (b) `EADDRINUSE` trace on stderr, exit code `1` | Module evaluation → constant declarations → `createServer` → `listen` → callback → `console.log` | DP-1: is `127.0.0.1:3000` free? | Crosses from user space into the host TCP stack at `listen`; no other boundary is crossed | Operator starts the process and reads stdout/stderr |
| W-2 Request handling (`server.js` lines 6-10) | TCP connection accepted on the loopback socket | (a) `200` with 14-byte body; (b) `400` from Node's parser; (c) empty close for `CONNECT`; (d) socket closed at idle timeout | Parser consumes request line and headers → `'request'` event → set status → set header → `res.end` | DP-2 (parseable?), DP-3 (`Host` present on HTTP/1.1?), DP-4 (`CONNECT`?), DP-5 (idle timeout?) | Inside the process: no call leaves it, so there is no external system boundary in this flow | Any same-host HTTP client; no human touchpoint inside the flow |
| W-3 Corpus ingestion | External process opens the repository root | External process has read all eleven files, or has failed on its own decoder | Read manifests → read sources → stream the three binaries → read `industry.csv` → read the Java stub and the two empty files | None inside the repository; all branching belongs to the consumer's format detection | Filesystem boundary only; the running server is not a participant | The ingestion operator, outside the system |
| W-4 Shutdown | `SIGTERM` or `SIGINT` delivered to the process | Process gone, socket released, no drain | Default signal disposition terminates the process | None — no handler exists to branch | Operating system to process boundary | Operator or supervisor sends the signal |

W-1 and W-2 are the same process lifetime and must be drawn as one chain with the startup branch entering the request loop only on success.

### 4.3.2 System Boundary Diagram

The only trust boundary in the running system is the loopback interface. Inside it, nothing is checked; outside it, nothing is reachable.

```mermaid
flowchart TD
    subgraph OutsideBoundary["Outside the system (same host only)"]
        OpShell["Operator shell<br/>reads stdout / stderr"]
        AnyClient["Any same-host HTTP client<br/>curl, script, harness"]
        OffHost["Off-host client"]
    end

    subgraph LoopbackBoundary["Loopback interface 127.0.0.1 — the only reachable boundary"]
        direction TB
        subgraph ProcessBoundary["Node.js process (server.js)"]
            ParserNode["Node HTTP parser<br/>only validation in the system"]
            HandlerNode["Inline handler<br/>no reads of req"]
            LiteralNode["Constant greeting<br/>14 bytes"]
        end
        SocketNode["Listening socket<br/>TCP port 3000"]
    end

    subgraph CorpusBoundary["Filesystem (read-only, no runtime access)"]
        FilesNode["11 committed files"]
    end

    OpShell -->|"starts process, captures one line"| ProcessBoundary
    AnyClient -->|"TCP connect 127.0.0.1:3000"| SocketNode
    OffHost -.->|"connection refused — not bound"| SocketNode
    SocketNode --> ParserNode --> HandlerNode --> LiteralNode
    LiteralNode -->|"response bytes"| SocketNode
    AnyClient -.->|"no write path exists"| CorpusBoundary
    ProcessBoundary -.->|"server.js opens no file"| CorpusBoundary
```

### 4.3.3 Timing Constraints

No service-level objective, latency budget or availability target exists anywhere in the repository: there is no configuration file, no metric, no alert and no test that states one (§2.4.2). The table records what the runtime bounds and what was measured on Node.js `v22.23.5`, and nothing more.

| Constraint | Value | Source | Notes |
|---|---|---|---|
| Bind completion to readiness line | Effectively immediate; the line is written from the `listen` callback | `server.js` lines 12-14 | The callback cannot fire before the bind succeeds |
| Per-request response time | Measured 0.33-0.65 ms total per fresh connection; 0.0012 s and 0.0003 s on reused connections | `curl -w "%{time_total}"` | §2.4.2 records 0.7-2.2 ms under concurrency; both are observations, not targets |
| Concurrency behaviour | 50 concurrent `GET`s all returned `200` | Measured | No queue, lock or pool exists to saturate |
| Connection reuse | Keep-alive advertised and honoured; `Keep-Alive: timeout=5` in every response | Measured header block | Node default; `server.js` sets no timeout |
| Idle keep-alive closure | Server closed the idle socket after 6,010 ms | Measured | ~5 s timeout plus timer granularity |
| Half-open request (incomplete header block) | No response and no close observed within 75,000 ms | Measured | No `headersTimeout`, `requestTimeout` or `server.timeout` is configured in `server.js` |
| Response returned before the request body completes | `200` returned immediately for a `200 KB` body and for a declared `Content-Length: 10000000` with 10 KB sent | Measured | The handler ends the response without reading `req` |
| Shutdown latency | Immediate on `SIGTERM`; no drain, no in-flight completion | Measured; no `'SIGTERM'`/`'SIGINT'` listener | Connection state is discarded with the process |
| Batch windows, retry backoff, cron intervals | Do not exist | Whole-tree search | No scheduler or timer in the tree |

### 4.3.4 Business Rules at Each Step

Each rule below is enforced by the code at the named step, and each maps to a requirement in §2.2.

| Step | Business rule | Enforced by | Requirement |
|---|---|---|---|
| Module load | Exactly one core-module import; no other dependency may be required | `require('http')` at line 1 | F-007-RQ-002 |
| Constant declaration | Host and port are literals; no environment lookup | `const hostname`/`const port` at lines 3-4 | F-002-RQ-003 |
| Bind | Must bind the loopback address on port `3000`, never a wildcard address | `listen(port, hostname, ...)` at line 12 | F-002-RQ-001, F-002-RQ-002 |
| Bind success | Exactly one readiness line, naming the same host and port that were bound | `console.log` at line 13 interpolating both constants | F-003-RQ-001, F-003-RQ-002 |
| Bind failure | Must fail fast and visibly; the conflict may not be swallowed | Absence of an `'error'` listener, so Node throws | F-002-RQ-004 |
| Handler entry | The reply must derive nothing from the request | Handler never reads `req` (line 6) | F-001-RQ-004, F-004-RQ-001, F-004-RQ-002 |
| Status | Only `200` may be produced by application code | `res.statusCode = 200` at line 7 | F-001-RQ-001 |
| Headers | Exactly one declared header, `Content-Type: text/plain` | `res.setHeader` at line 8 | F-001-RQ-002, F-001-RQ-005 |
| Body | Byte-exact `Hello, World!\n`, trailing newline included | `res.end('Hello, World!\n')` at line 9 | F-001-RQ-003 |
| Per-request logging | Nothing may be logged while serving | No logging call outside the listen callback | F-003-RQ-003 |
| Corpus handling | The server must not read any corpus file | No filesystem call anywhere in the tree | F-006-RQ-004 |

### 4.3.5 Data Validation Requirements

Validation exists only where Node's HTTP parser performs it, and it is never repeated or extended by application code.

| Validation | Performed by | Observed result | Application involvement |
|---|---|---|---|
| Request-line syntax | Node HTTP parser | A non-HTTP request line produced `400 Bad Request` with `Connection: close` | None — no `clientError` listener |
| Header-block syntax and completeness | Node HTTP parser | `GET / HTTP/1.1` without `Host` produced `400 Bad Request` with a chunked `0` body | None |
| Method token handling | Node HTTP parser and server dispatch | Any syntactically valid method reaches the handler; `CONNECT` is diverted to an unhandled `'connect'` event | None |
| Path and query validation | Nobody | `/`, `/nope`, `/a/b/c?x=1` all answered identically; no traversal, routing or normalisation logic exists | None |
| Body validation, content-type dispatch, size limits | Nobody | A 200 KB `POST` body was ignored and answered `200`; a 10 MB declared length was not awaited | None |
| Authentication or credential validation | Nobody | No token, cookie, header or certificate is inspected | None |
| Response validation | Nobody | The body is a literal; nothing verifies the client received it | None |

The consequence for a flow diagram is that W-2 contains no validation diamond after the parser. Every request that parses reaches the same terminal step, so a diagram showing input checks downstream of the handler would be inaccurate.

### 4.3.6 Authorization Checkpoints

There are none. The system has no identity, no credential, no session, no role and no policy: `grep` over the tree returns zero matches for `authorization`, `Bearer`, `cookie`, `session`, `jwt` and `crypto`, and the handler never inspects a request header.

| Checkpoint type | Present | Control that stands in for it |
|---|---|---|
| Network access control | No application-level control | The bind address `127.0.0.1` (`server.js` line 3) restricts reachability to the local host; a non-loopback address was refused during verification |
| Authentication | No | None; every caller that can connect is served |
| Authorisation or role check | No | None; there is no protected resource |
| Transport security | No | None; plaintext HTTP is acceptable only because traffic cannot leave the host (§2.4.4) |
| Rate limiting or quota | No | None; nothing counts requests |

### 4.3.7 Regulatory Compliance Checks

No compliance control is implemented, and no regulated data is present. The corpus holds generic industry labels (`industry.csv`), a photograph (`demo.jpg`), a legacy document template (`sample.doc`) and a rendered specification for a different project identifier (`100Pages.pdf`); no personal, financial, health or tenant data appears anywhere in the tree (§1.3.2).

| Obligation area | Check in the flow | Basis |
|---|---|---|
| Data-subject rights, consent, retention | None | No personal data is collected, stored or transmitted |
| Audit logging and retention | None | Nothing is logged per request; only one startup line exists |
| Encryption in transit | None | Plaintext on loopback; unreachable off-host (§2.4.4) |
| Encryption at rest | None | No datastore and no persisted state exist |
| Licence and attribution | Metadata only — `"license": "MIT"` in `package.json` and in the lockfile root entry | Read by consumers, never enforced by code |
| Accessibility, localisation, residency | Not applicable | No user interface, no locale-dependent behaviour, no region-dependent configuration |

A compliance review of this system therefore reduces to one question — whether a loopback-only, plaintext, data-free fixture is acceptable in the environment where it runs — and no step of any workflow enforces an obligation beyond that.


## 4.4 State Management

The system holds two kinds of state and nothing else: three module-scope constants fixed at load time, and the transient state of each open socket. There is no session, no cache, no counter, no persisted record and no state that survives the process. Because the handler never reads the request, no request can influence the reply, so the state machine below is identical for every caller.

### 4.4.1 State Inventory

| State | Scope | Lifetime | Mutation | Evidence |
|---|---|---|---|---|
| `http` module reference | Module | Process | None after `require` | `server.js` line 1 |
| `hostname = '127.0.0.1'` | Module | Process | None — `const` | `server.js` line 3 |
| `port = 3000` | Module | Process | None — `const` | `server.js` line 4 |
| `server` (`http.Server`) | Module | Process | Bound once by `listen`; never closed | `server.js` lines 6, 12 |
| Listening-socket state (bound / closed) | Process, kernel | Until termination | Changed once at bind, once at exit | Measured |
| Per-connection parser and socket state | Connection | Until idle timeout or close | Driven by Node, not by application code | Measured |
| Request/response objects (`req`, `res`) | One request | Until `res.end` completes | `res` written three times; `req` never read | `server.js` lines 6-9 |
| Session, user, cache, counter, queue | — | — | Does not exist | `grep` for `session`, `cache`, `jwt`, `cookie` returns nothing |

Two properties follow directly. First, the process is a pure function of its start-up arguments — and it takes none — so two runs of the same commit are indistinguishable. Second, request handling allocates only the two objects Node itself creates per request, so memory use does not grow with traffic (§2.4.3).

### 4.4.2 Process Lifecycle State Transitions

The process moves through five states and reaches a terminal state by one of two routes: a handled-free bind failure, or a signal.

```mermaid
stateDiagram-v2
    [*] --> Evaluated: node server.js
    Evaluated --> Binding: constants declared, createServer returns
    Binding --> Listening: 'listening' event fires
    Binding --> Aborted: 'error' EADDRINUSE, no listener registered
    Listening --> Serving: request parsed and dispatched
    Serving --> Listening: response finished, socket idle
    Listening --> Terminated: SIGTERM / SIGINT, default disposition
    Serving --> Terminated: signal mid-response, no drain
    Aborted --> [*]: stack trace on stderr, exit code 1
    Terminated --> [*]: socket released, connections dropped
```

| Transition | Trigger | Guard | Side effect | Observable evidence |
|---|---|---|---|---|
| `[*]` → Evaluated | Shell invocation | A Node.js binary is present | Module evaluated synchronously | `node --check server.js` passes |
| Evaluated → Binding | `server.listen` called | None | Kernel socket requested | — |
| Binding → Listening | Port acquired | `127.0.0.1:3000` free | Readiness line written | `Server running at http://127.0.0.1:3000/` on stdout |
| Binding → Aborted | `'error'` emitted | No `'error'` listener, so the event is fatal | Stack trace on stderr | `code: 'EADDRINUSE'`, `errno: -98`, exit `1` |
| Listening → Serving | `'request'` emitted | Request parsed by Node | Handler runs | `200` observed |
| Serving → Listening | `res.end` completes | None | Socket returns to keep-alive | Second request on the same connection succeeded |
| Listening/Serving → Terminated | `SIGTERM` or `SIGINT` | No handler registered | Process exits at once | Measured: process gone after `timeout` sent `SIGTERM` |

The `Listening` state has no timeout, no heartbeat and no self-check, so a process that binds successfully remains in `Listening` indefinitely whether or not any client ever connects.

### 4.4.3 Connection Lifecycle State Transitions

Per-connection state is the only state that varies between calls, and its variation is entirely protocol-level: a connection either parses into the one handler, or it ends in one of three protocol outcomes.

```mermaid
stateDiagram-v2
    [*] --> Connected: TCP handshake on 127.0.0.1:3000
    Connected --> Parsing: first request bytes arrive
    Parsing --> Responded: headers complete and method is not CONNECT
    Parsing --> Rejected: malformed request line or missing Host
    Parsing --> Dropped: method is CONNECT, no 'connect' listener
    Responded --> Idle: 14-byte body flushed
    Idle --> Parsing: next request on the same socket
    Idle --> Closed: idle timeout ~5-6 s, or client close
    Rejected --> Closed: 400 with Connection close
    Dropped --> Closed: zero response bytes
    Closed --> [*]
```

| State | Entry condition | Exit condition | Bytes written by the server |
|---|---|---|---|
| Connected | TCP accept on the loopback socket | First request bytes, or client close | None |
| Parsing | Partial or complete request received | Headers complete, parse error, or `CONNECT` | None |
| Responded | Handler executed, response queued | Response flushed to the socket | Status line, four headers (one set by the app), 14-byte body |
| Rejected | Parser failed or `Host` missing | Connection closed by Node | `400 Bad Request` with `Connection: close` |
| Dropped | `CONNECT` dispatched to an unlistened event | Socket closed | Zero bytes |
| Idle | Response flushed, connection kept alive | Idle timeout (~5-6 s), next request, or client close | None |
| Closed | Timeout, close, rejection or drop | — | — |

A half-open connection that never completes its header block was observed to remain in `Parsing` for at least 75,000 ms with no response and no close, because `server.js` configures no header or request timeout (§4.3.3).

### 4.4.4 Data Persistence Points

There are none. The process writes no file, opens no database, publishes to no queue and keeps no journal.

| Candidate persistence point | Present | Evidence |
|---|---|---|
| Database or datastore connection | No | No driver in `package.json`; `grep` for `mysql`, `postgres`, `mongo`, `sqlite`, `redis` returns nothing |
| File write, append or temp file | No | No `fs.`, `createWriteStream` or `writeFile` anywhere in the tree |
| Log file or log sink | No | The single `console.log` targets stdout; nothing is captured by the process |
| Session or cookie store | No | No session, cookie or credential concept exists |
| Cache or memoisation layer | No | No map, no object store, no third-party cache |
| Metrics, traces or health state | No | No instrumentation, no exporter, no health endpoint |
| Durable repository state | Yes, but read-only at runtime | The eleven committed files at `c82e433`; `git status` is clean and the server never opens them |

The only durable record of the system's behaviour is whatever the operator captured from stdout and stderr before the process exited. Killing the process loses every trace of the requests it served, because it never recorded them.

### 4.4.5 Caching Requirements

No caching is declared. The response carries no `ETag`, `Last-Modified`, `Cache-Control`, `Expires` or `Vary` header, and the process holds no cache of its own; the greeting is re-derived from a string literal on every request at negligible cost.

| Cache concern | State | Consequence |
|---|---|---|
| Response cacheability declaration | Absent — only `Content-Type` is set by the application | A client or intermediary must fall back to heuristic behaviour; in practice the only client is on the same host |
| Validators (`ETag`, `Last-Modified`) | Absent — Node adds neither for a handler that calls `res.end` with a string | Conditional requests cannot be satisfied with `304`; the full 14 bytes are always sent |
| In-memory application cache | Absent | No invalidation problem exists, and no value can go stale |
| Proxy or CDN intermediary | Absent — the listener is loopback-only | No shared cache tier exists to configure |
| Keep-alive connection reuse | Present, enabled by Node default | Reuse saves a TCP handshake; it caches no response content |
| Client-side reuse safety | Safe by construction | Because the payload is constant, any cached copy is always correct |

### 4.4.6 Transaction Boundaries

The only unit of work in the system is one response write, and it is atomic from the application's point of view because a single `res.end(...)` call both completes the message and ends the response.

| Boundary | Extent | Commit point | Rollback | Evidence |
|---|---|---|---|---|
| Request handling | Lines 7-9: set status, set header, write body | `res.end` returns | None — nothing is undone if the client has already gone | `server.js` lines 7-9 |
| Startup | Lines 3-14: declare constants, create server, bind, announce | `listen` callback runs | None — a failed bind leaves no state to clean up | `server.js` lines 12-14 |
| Shutdown | None | — | Connections are dropped; in-flight responses cannot complete after `SIGTERM` | Measured |
| Multi-step or distributed transaction | Does not exist | — | — | No datastore, no outbound call, no compensation logic |

Idempotency is total: every method is answered identically, so repeating any request — including `POST`, `PUT` and `DELETE` — changes nothing, and a retry can never duplicate an effect because no effect is recorded. A client that receives no response cannot distinguish a lost reply from a request that was never processed, since the server keeps no record of either.


## 4.5 Error Handling

Error handling in this system is a property of Node.js and of the operator, not of the code. `server.js` contains no `try` block, no `'error'` listener, no `clientError` listener, no `uncaughtException` handler, no timeout configuration and no logging outside the listen callback, so every failure either ends the process or is answered by Node's built-in protocol behaviour. This sub-section maps each failure to that reality.

### 4.5.1 Error Classification

| Class | Failure | Detectable by | Fatal to the process | Where behaviour is defined |
|---|---|---|---|---|
| Startup | Port `3000` on `127.0.0.1` already bound | Operator, from stderr | Yes — exit code `1` | Node's unhandled `'error'` event path; §2.4.1 |
| Startup | Package-root entry point requested (`node .`) while `main` names an absent `index.js` | Operator, from stderr | Yes — exit code `1` | Node module resolver |
| Protocol | Malformed request line or headers | Client, from `400` | No | Node `clientError` default |
| Protocol | HTTP/1.1 request without `Host` | Client, from `400` | No | Node `clientError` default |
| Protocol | `CONNECT` method | Client, from zero response bytes | No | Absent `'connect'` listener |
| Transport | Off-loopback connection attempt | Client, from `ECONNREFUSED` | No | Bind address `127.0.0.1` |
| Transport | Idle keep-alive connection | Node socket timer | No | Node default ~5 s, advertised in the header |
| Transport | Half-open header block | Nobody within 75 s | No, but the connection is not reclaimed | No timeout configured in `server.js` |
| Operational | `SIGTERM` / `SIGINT` | Operator or supervisor | Yes — immediate exit | Default signal disposition |
| Operational | Client abandons the socket mid-response | Nobody | No | Node discards the write; the process logs nothing |
| Consumer-side | A corpus file cannot be decoded | The external consumer only | Not applicable | Outside the repository |

No failure in the table produces a log entry, a metric, an alert or a health-state change. The process's only out-of-band signal is what Node writes to stderr at the moment it dies.

### 4.5.2 Error Handling Flowchart

Every failure path terminates either in an operator action or in a client-side correction, because the process itself can neither recover nor report.

```mermaid
flowchart TD
    S(["Failure occurs during startup or request handling"]) --> Q1{"Which class of failure?"}

    Q1 -->|"startup: bind fails"| E1["'error' event emitted, EADDRINUSE<br/>no listener registered"]
    E1 --> E1b["Node prints stack trace to stderr<br/>process exits with code 1"]
    E1b --> R1["Operator: locate the holder of<br/>127.0.0.1:3000 and stop it"]
    R1 --> Q2{"Restart binds successfully?"}
    Q2 -->|"yes"| OK1(["Recovered: readiness line written, listener live"])
    Q2 -->|"no"| STOP1(["Run abandoned: no in-process recovery path"])

    Q1 -->|"startup: main entry missing"| E2["Cannot find module index.js<br/>exit code 1"]
    E2 --> R2["Operator: invoke node server.js directly"]
    R2 --> OK1

    Q1 -->|"protocol: request does not parse"| E3["Node writes 400 Bad Request<br/>Connection close"]
    E3 --> R3["Client: correct the request"]
    R3 --> OK2(["Recovered: listener unaffected, next request served"])

    Q1 -->|"protocol: HTTP/1.1 without Host"| E4["Node writes 400 Bad Request<br/>chunked body 0, Connection close"]
    E4 --> R3

    Q1 -->|"protocol: CONNECT method"| E5["Socket closed with zero response bytes"]
    E5 --> R5["Client: retry without tunnelling"]
    R5 --> OK2

    Q1 -->|"transport: idle keep-alive"| E6["Server closes socket after ~5-6 s"]
    E6 --> R6["Client: reconnect and resend"]
    R6 --> OK2

    Q1 -->|"transport: half-open headers"| E7["No response and no close observed<br/>within 75 s"]
    E7 --> R7["Operator: terminate the process or peer<br/>no server-side timeout exists"]
    R7 --> STOP1

    Q1 -->|"operational: SIGTERM or SIGINT"| E8["Default disposition ends the process<br/>no drain, no message"]
    E8 --> R8["Supervisor or operator: start the process again"]
    R8 --> OK1
```

### 4.5.3 Retry Mechanisms

The code implements no retry: no loop, no backoff, no attempt counter and no reconnection logic exists in `server.js`, and no dependency is present that could supply one. Retrying is entirely an operator or client decision, and it is safe only because the system keeps no state — a retried request cannot duplicate an effect.

| Retry scenario | Retry performed by | Mechanism | Safety | Evidence |
|---|---|---|---|---|
| Bind a busy port | Operator | Stop the incumbent process, then run `node server.js` again | Deterministic: success depends only on port availability | Measured `EADDRINUSE` on the second instance while the first kept serving |
| Re-send a request whose connection dropped | Client | New TCP connection to `127.0.0.1:3000` | Safe — every method is idempotent because no state is written | 50 concurrent `GET`s all `200`; a repeated request returned the identical 14 bytes |
| Retry after `400 Bad Request` | Client | Correct the request, then resend | Necessary — an identical resend reproduces the same `400` | Measured `400` for a non-HTTP request line |
| Retry a `CONNECT` | Client | Use a non-tunnelling method instead | Necessary — any `CONNECT` receives zero bytes | Measured empty close |
| Retry inside the server | Nobody | Does not exist | — | No retry construct in the tree |

### 4.5.4 Fallback Processes

No fallback exists at any level. There is no alternate port, no second address, no degraded-response path, no static-file fallback, no circuit breaker and no standby instance — a second instance cannot even start on the same host, because the port is fixed and the bind failure is fatal.

| Fallback that could exist | Present | What happens instead |
|---|---|---|
| Alternate port or bind address | No | `port` and `hostname` are `const`; a conflict exits the process |
| Degraded or error response body | No | No application-level error status is reachable, so no error page exists |
| Static-file or template fallback | No | The body is a literal; nothing is read from disk |
| Graceful shutdown with draining | No | `SIGTERM` terminates immediately; in-flight responses are lost |
| Supervised restart | No | No `systemd` unit, `PM2` ecosystem file or supervisor configuration exists |
| Secondary process or clustering | No | No `cluster`, `worker_threads` or child process is used |
| Health endpoint for a load balancer | No | Readiness is inferable only from the single stdout line or a `200` from `/` |

### 4.5.5 Error Notification Flows

Notification is limited to what Node writes when the process dies. Nothing is emitted while requests are served, and nothing is aggregated, counted or alerted on.

```mermaid
flowchart LR
    subgraph Sources["Failure sources"]
        BindFail["Bind failure<br/>EADDRINUSE"]
        EntryFail["Missing module<br/>index.js"]
        ProtoFail["Parser rejection<br/>400 written to client only"]
    end
    subgraph Channels["Output channels in the repository"]
        StderrCh["stderr — Node stack trace"]
        StdoutCh["stdout — one readiness line, once"]
        RespCh["HTTP response — 200 or Node's 400"]
    end
    subgraph Consumers["Who can observe it"]
        OpEye["Operator watching the shell"]
        HarnessEye["Harness reading process output"]
        CliEye["HTTP client reading the response"]
    end
    BindFail --> StderrCh --> OpEye
    BindFail --> HarnessEye
    EntryFail --> StderrCh
    ProtoFail --> RespCh --> CliEye
    StdoutCh --> HarnessEye
    Note1["No log file, metric, trace, alert or post-mortem record exists"]
    Channels -.-> Note1
```

| Notification mechanism | Present | Detail |
|---|---|---|
| Structured logging or log levels | No | Only `console.log`, called once at startup |
| Log aggregation or retention | No | Nothing is written to disk; stdout is transient |
| Metrics emission | No | No instrumentation or exporter in the tree |
| Alerting or paging | No | No notification target, credential or webhook exists |
| Health or readiness endpoint | No | Only the stdout line and the catch-all `200` |
| Per-request error reporting | No | A `400` is written to the client and to nowhere else |
| Exit-code signalling | Yes, implicitly | Bind failure and missing-module failure both exit `1`; a successful run stays in the foreground |

### 4.5.6 Recovery Procedures

Each procedure below is an operator action verified against `c82e433`. None of them is automated by the repository.

| Symptom | Diagnosis | Procedure | Outcome |
|---|---|---|---|
| `Error: listen EADDRINUSE ... 127.0.0.1:3000`, exit `1` | Another process holds port 3000 | Identify the holder, stop it, then rerun `node server.js` | Readiness line written; listener live |
| `Error: Cannot find module .../index.js`, exit `1` | The package root was invoked through `main`, which names an absent file | Run `node server.js` rather than `node .`; on npm 12 and later, do not rely on `npm start` either, since its implicit `node server.js` fallback was removed (§3.6.4) | Readiness line written |
| Process running but no output and no replies | Bind succeeded without the expected line, or the client targets the wrong address | Query `http://127.0.0.1:3000/` directly; check the client is not using a non-loopback address | `200` with the 14-byte greeting |
| Request to the host's own IP address refused | The listener is loopback-bound | Use `127.0.0.1`, not the host interface address | `200`; off-loopback stays refused by design |
| `npm test` reports `Error: no test specified` and exits `1` | `scripts.test` is the npm-init placeholder | Read it as expected behaviour, not a regression; verify with the recipes in §2.2.9 instead | Fixture validated by explicit `curl` assertions |
| Connection held open indefinitely on a partial header block | No header or request timeout is configured | Terminate the process or the peer; restart | Listener back to a clean state within one restart |
| `SIGTERM` loses in-flight responses | No signal handler and no drain | Accept the loss, restart, and re-issue requests | New process serving; the state is a constant, so nothing is lost beyond the connection |


## 4.6 Required Diagrams and Detailed Feature Flows

This sub-section closes the diagram set required for this section: an inventory that locates every diagram, followed by the detailed per-feature flows. All diagrams are Mermaid so they re-render from source, and together they number fourteen: one high-level workflow, two integration sequences, two state-transition diagrams, two error-handling charts, one boundary diagram, one data-flow diagram, one notification-flow diagram, and five per-feature flows.

### 4.6.1 Diagram Inventory

| Required diagram | Where it appears | Actor lanes or participants | Terminal outcomes shown | Requirements it illustrates |
|---|---|---|---|---|
| High-level system workflow | §4.1.2 | Operator, Node.js process, same-host client | Fixture verified; run aborted | F-001, F-002, F-003, F-004 |
| Detailed process flows per core feature | §4.6.2 (F-001 to F-004), §4.6.3 (F-005 to F-007) | Per-feature steps | Greeting sent; bind failed; zero bytes for `CONNECT`; corpus read | F-001 to F-007 |
| System boundary diagram | §4.3.2 | Outside, loopback boundary, process, filesystem | Reachable inside loopback; refused off-host | F-002, F-004 |
| Data flow between systems | §4.2.2 | Runtime path, corpus path, operational path | 14 bytes delivered; corpus read by an external process | F-001, F-005 |
| Integration sequence diagrams | §4.2.6 (two diagrams) | Operator, process, host TCP stack, client; ingestion tool and filesystem | Serving; startup failure; `400`; empty close; corpus read | F-001 to F-004, F-005 to F-007 |
| Error handling flowchart | §4.5.2 | Failure classes with recovery branches | Recovered states and two abandoned-run states | F-002, F-004 |
| Error notification flow | §4.5.5 | Sources, output channels, observers | stderr, stdout, HTTP response only | F-003, F-002 |
| State transition diagrams | §4.4.2 (process), §4.4.3 (connection) | Process states; connection states | Listening, aborted, terminated; closed | F-001, F-002, F-004 |

### 4.6.2 Detailed Flow — F-001 Static Greeting Response Service

The entire feature is three statements executed without a branch.

```mermaid
flowchart TD
    A1(["'request' event emitted by Node"]) --> A2["res.statusCode = 200"]
    A2 --> A3["res.setHeader('Content-Type', 'text/plain')"]
    A3 --> A4["res.end('Hello, World!\n')"]
    A4 --> A5(["Response complete: 200, text/plain, Content-Length 14"])
```

### 4.6.3 Detailed Flow — F-002 Fixed Loopback Endpoint Binding

Binding is the only operation that can fail at startup, and it fails fatally.

```mermaid
flowchart TD
    B1(["Module evaluation begins"]) --> B2["const hostname = '127.0.0.1'"]
    B2 --> B3["const port = 3000"]
    B3 --> B4["http.createServer(inline handler)"]
    B4 --> B5["server.listen(3000, '127.0.0.1', callback)"]
    B5 --> B6{"Does the kernel grant<br/>127.0.0.1:3000?"}
    B6 -->|"yes"| B7(["Listening; loopback clients accepted,<br/>off-loopback connections refused"])
    B6 -->|"no"| B8(["'error' EADDRINUSE emitted,<br/>unhandled, exit code 1"])
```

### 4.6.4 Detailed Flow — F-003 Startup Readiness Announcement

The announcement is the only observability surface, and it is written exactly once.

```mermaid
flowchart TD
    C1(["listen callback fires after a successful bind"]) --> C2["Template literal interpolates hostname and port"]
    C2 --> C3["console.log writes one line to stdout"]
    C3 --> C4(["Observed: Server running at http://127.0.0.1:3000/"])
    C4 --> C5["No further output while requests are served"]
    C5 --> C6(["stderr stays empty unless the process crashes"])
```

### 4.6.5 Detailed Flow — F-004 Uniform Request Handling

Uniformity is a property of the handler ignoring `req`, with one exception decided before the handler is reached.

```mermaid
flowchart TD
    D1(["Node parses a request on the loopback socket"]) --> D2{"Method is CONNECT?"}
    D2 -->|"yes"| D3(["Zero response bytes; socket closed<br/>no 'connect' listener"])
    D2 -->|"no"| D4["Method, url, headers and body are never read"]
    D4 --> D5["One handler writes 200, text/plain, 14 bytes"]
    D5 --> D6(["Byte-identical reply for every non-CONNECT request"])
```

### 4.6.6 Detailed Flow — F-005, F-006 and F-007 as Consumed, Not Executed

These three features have no runtime flow because no code in the repository reads them. The diagram therefore shows the ingestion path an external process follows, which is the only path they participate in.

```mermaid
flowchart TD
    E1(["External process opens the repository root"]) --> E2["11 files listed; no sub-directory exists"]
    E2 --> E3["F-007: read package.json and package-lock.json<br/>identity, MIT licence, zero dependencies"]
    E2 --> E4["F-005: read server.js, README.md, LoginTest.java<br/>and the two zero-byte placeholders"]
    E2 --> E5["F-005: stream 100Pages.pdf, demo.jpg, sample.doc"]
    E4 --> E6["F-006: parse industry.csv<br/>header Industry plus 43 rows"]
    E3 --> E7(["Consumer validates content and diffs against the previous run"])
    E5 --> E7
    E6 --> E7
    E7 --> E8(["No server involvement: server.js opens none of these files"])
```

| Feature | Executes at runtime | Flow rendered | Reason |
|---|---|---|---|
| F-005 Mixed-Format Fixture Corpus | No | Ingestion path only | Read by external tooling; the server performs no filesystem call |
| F-006 Industry Taxonomy Reference Dataset | No | Ingestion path only | Inert 749-byte CSV; nothing loads or indexes it |
| F-007 Dependency-Free Package Manifest | No | Ingestion path only | Descriptor read by tooling and by npm; the runtime never consults it |

### 4.6.7 Diagram Conventions Used

| Convention | Rule applied | Why it matters here |
|---|---|---|
| Node shape | Stadium `([...])` for start and end states, rectangle for process steps, diamond for decisions | Makes the four terminal outcomes of a request — `200`, `400`, empty close, idle close — visually distinct |
| Swim lanes | Subgraphs per actor: operator, Node.js process, client, filesystem | The only cross-actor edges are the bind, the readiness line and the response |
| Decision labels | Each edge from a diamond states the condition, keyed to DP-1 through DP-6 in §4.1.4 | A reader can trace any observed behaviour back to the one condition that caused it |
| Absent branches | No diamond appears after the handler, because no post-handler validation exists | A diagram showing input checks downstream of line 6 would contradict `server.js` |
| Terminal states | Every branch ends in a stadium node, including failure branches | Prevents an implied recovery path the code does not implement |
| Error notation | Failure nodes name the exact runtime signal (`EADDRINUSE`, `400 Bad Request`, zero bytes) | Each label is reproducible with the recipes in §2.2.9 |


## 4.7 References

- `server.js` - the only executable code in the repository; established the handler at lines 6-10, the `hostname`/`port` constants at lines 3-4, and the `listen` call with its readiness log at lines 12-14. Every flow, decision point and state transition in this section derives from these 15 lines.
- `package.json` - established package identity `hello_world@1.0.0` (MIT, author `hxu`), the absent `dependencies` block, `main: "index.js"`, the placeholder `test` script and the absence of a `start` script, which together define the startup and test-execution flows.
- `package-lock.json` - established `lockfileVersion` 3 with a single root package entry and no resolved or integrity fields, confirming that startup has no install step.
- `README.md` - established the project name `hao-backprop-test`, the stated purpose as an integration test target, and the `Do not touch!` governance rule that makes the flows stable across runs.
- `industry.csv` - established the inert reference dataset: one `Industry` header plus 43 data rows, read by external consumers and never by the server.
- `LoginTest.java` - established that the single Java source cannot compile (bare identifier `Web` on line 7, no imports, no build file), so it contributes no execution flow.
- `test.py.txt`, `test.txt.txt` - established the two zero-byte placeholders that the ingestion flow must tolerate.
- `100Pages.pdf` - established the rendered specification for a different project identifier whose proposed HTTPS, `helmet.js`, CORS and validation target state is absent from every flow documented here.
- `sample.doc`, `demo.jpg` - established the OLE2 and JPEG binary members of the corpus that the ingestion flow streams.
- `""` (repository root) - established that all eleven tracked files sit directly in the root with no sub-directory, which is why ingestion, corpus and runtime paths never intersect.
- No web sources were consulted; every claim in this section is grounded in repository files or in behaviour measured against the checked-out commit `c82e433` on Node.js `v22.23.5` and npm `11.21.3`.


# 5. System Architecture

## 5.1 High-Level Architecture

### 5.1.1 System Overview

**Architecture style.** The system is a single-process, single-module, single-tier HTTP appliance written directly against a Node.js core module. All executable behaviour in the repository lives in one 14-line CommonJS file, `server.js`: two module-level constants (`hostname = '127.0.0.1'` at line 3, `port = 3000` at line 4), one `http.Server` built around a single inline handler (lines 6-10), and one `listen` call whose callback prints a readiness line (lines 12-14). There is no router, no middleware chain, no service layer, no data-access layer and no dependency: the sole `require` in the tracked tree targets `http` (`server.js` line 1), and the only other source file, `LoginTest.java`, cannot compile.

The style is therefore a **stateless single-tier fixture appliance**. A tier separation in the conventional sense does not exist, because presentation, logic and "data access" are the same three statements, and the process owns no data. Concurrency is supplied by Node's event loop: the handler performs no I/O and no `await`, so each request completes inside one synchronous turn and responses cannot interleave.

**Rationale.** The repository's own documentation defines its purpose as an integration target — `README.md` reads `test project for backprop integration. Do not touch!` — so the architecture is optimised for repeated, byte-identical observation rather than for growth. Every architectural degree of freedom a reviewer might expect has been removed, and each removal eliminates a class of run-to-run difference:

| Degree of freedom | Removed by | Consequence |
|---|---|---|
| Dependency graph | Core module only; `package.json` declares no `dependencies`; `package-lock.json` holds one root entry | No install step, no registry resolution, no transitive drift |
| Configuration | `hostname`, `port` and the payload are literals; no `process.env`, no config file, no CLI argument | Behaviour is identical on every host and in every environment |
| Request-dependent behaviour | The handler never reads `req` (`server.js` line 6) | Method, path, headers and body cannot change the reply |
| Persisted or in-memory state | No `fs`, no database, no cache, no session, no counter | No request can influence a later one; retries are safe |
| Process structure | One file, one listener, one handler | One place to read; nothing to assemble or wire |

**Key architectural principles.** Each principle below is enforced by code rather than convention, which is what makes the fixture auditable by reading one file.

| Principle | Enforcement | Evidence |
|---|---|---|
| P1 — One executable artefact | All runtime behaviour in `server.js`; no module split, no library, no build output | `server.js` is the only `.js` file in `git ls-files` |
| P2 — Zero supply chain | Single `require('http')`; empty dependency graph in both manifest files | `server.js` line 1; `package.json`; `package-lock.json` |
| P3 — Constants over configuration | Bind address, port and payload are module-level `const` values | `server.js` lines 3, 4, 9 |
| P4 — One response path | No branch inside the handler; one status, one header, one body | `server.js` lines 7-9 |
| P5 — Statelessness | Handler neither reads nor writes anything outside its own arguments | no `fs`, `process`, `Date`, `setTimeout` or random call in `server.js` |
| P6 — Loopback confinement | Listener bound to `127.0.0.1`, so the trust boundary is the host itself | `server.js` lines 3, 12 |
| P7 — Loud failure, silent success | No `'error'` listener, so a bind conflict is fatal with a stack trace; the only success output is one startup line | `server.js` lines 12-14; measured `EADDRINUSE` exit `1` |
| P8 — Immutable corpus | The fixture files are data for external readers, not inputs to the process | `README.md`; no file open anywhere in `server.js` |

**System boundaries.** Four interfaces constitute the entire boundary; everything a typical service would expose beyond them is absent.

| Boundary | Direction | Contract | Evidence |
|---|---|---|---|
| TCP socket on `127.0.0.1:3000` | Inbound request, outbound response | Any method and path → `200`, `Content-Type: text/plain`, body `Hello, World!` with trailing newline (14 bytes). Node answers unparsable requests with `400`, and `CONNECT` closes with zero bytes | `server.js` lines 7-9; measured |
| Process standard streams | Outbound only | `stdout`: one line, `Server running at http://127.0.0.1:3000/`, written once. `stderr`: nothing unless the process dies | `server.js` line 13; measured |
| Process exit status | Outbound only | `0` after an orderly run; `1` on a bind conflict or a missing module | measured `EADDRINUSE` and `MODULE_NOT_FOUND` |
| Git working tree | Passive, module-consumed by external tools | 11 committed files across 9 formats, 11,680,037 bytes; the process opens none of them | `git ls-files`; no `fs` usage in `server.js` |

**Major interfaces.** The inbound interface is HTTP/1.1 (Node additionally answers HTTP/1.0, framing the reply differently). The outbound interfaces are the stdio streams and the exit code. There is no code-level interface at all: `require('./server.js')` returns `{}` because the module exports nothing, and its only effect is to start the listener — verified at runtime.

**Deliberately absent tiers and infrastructure.** No database, cache, queue, message broker, authentication service, external API client, presentation layer, reverse proxy, TLS terminator, container image, orchestration manifest or CI pipeline exists at `c82e433`; §3.5, §3.6 and §2.4 record each absence with evidence. The architecture is consequently not a subset of a larger design under construction — it is the whole design.

**Architectural assumptions.** Every claim in this section depends on the following, none of which the repository enforces:

1. A Node.js runtime is present; nothing declares an `engines` range, so any release providing the core `http` API will run the file.
2. TCP port `3000` on the loopback interface is free when the process starts; no alternative port can be selected.
3. The consumer starts the process from the repository root using `node server.js`; the package-root path `node .` fails because `main` names the absent `index.js`.
4. The corpus stays at commit `c82e433` in both content and byte order, per the `Do not touch!` rule.
5. Requests originate on the same host, since the bind address makes any other origin unreachable.

**Authoritative-source note.** `100Pages.pdf` in the repository root describes a different project identifier and a target architecture of HTTPS, `helmet.js`, CORS and Express middleware. None of it is implemented at HEAD; §1.2.4 and §3.2.4 record that divergence. No statement in this section derives from that document, and the off-baseline Express variant on `origin/QA-26-aug-branch` is likewise not part of this architecture.

```mermaid
flowchart LR
    subgraph Surround["Actors outside the boundary"]
        Cli["Same-host HTTP client<br/>curl · test harness"]
        Op["Operator or QA runner<br/>spawns · signals"]
        Ingest["External analysis or ingestion process"]
        Remote["Git remote<br/>origin"]
    end

    subgraph Inside["Inside the boundary — one Node.js process"]
        Boot["Bootstrap component<br/>server.js lines 3-4, 12-14"]
        Handler["Handler component<br/>server.js lines 6-10"]
        Core["Runtime substrate<br/>node:http · node:net · event loop"]
        Handler --- Core
        Boot --- Core
    end

    subgraph Disk["Passive store — Git working tree"]
        Corpus["11 committed files<br/>9 formats · 11,680,037 bytes"]
    end

    Cli -->|"HTTP/1.1 request to 127.0.0.1:3000"| Core
    Core -->|"14-byte text/plain response"| Cli
    Op -->|"node server.js · SIGTERM"| Boot
    Boot -->|"one stdout readiness line"| Op
    Remote -->|"git checkout c82e433"| Corpus
    Ingest -->|"read-only, no runtime participation"| Corpus
```

### 5.1.2 Core Components Table

Six components make up the system. Two are runtime, one is the runtime substrate the code is written against, and three are inert artefacts that belong to the fixture corpus rather than to the running process.

| Component | Primary Responsibility | Key Dependencies | Integration Points |
|---|---|---|---|
| C1 Request Handler (`server.js` lines 6-10) | Produce the single fixed response for every request: set `statusCode = 200`, set `Content-Type: text/plain`, end with `Hello, World!\n` | C3 (the `request` event and the `res` object); no other module | Invoked by C3 once per parsed request; writes to the socket through `res` |
| C2 Bootstrap and Readiness Announcer (`server.js` lines 3-4, 12-14) | Declare the loopback endpoint, create the server via C3, bind port `3000`, print the single readiness line | C3 (`http.createServer`, `Server.listen`); `console` | Receives the spawn from the operator; emits one stdout line to that operator |
| C3 Runtime Substrate (Node.js `node:http`, `node:net`, event loop) | Parse HTTP framing, own the TCP listener and sockets, emit `request`, serialize the response, add `Date`/`Connection`/`Keep-Alive`/`Content-Length`, raise unparsable-request `400`s | The Node.js binary; the host network stack | Sole network endpoint; sole source of default headers and of process-fatal `error` events |
| C4 Package Manifests (`package.json`, `package-lock.json`) | Declare package identity (`hello_world@1.0.0`, MIT, author `hxu`) and the empty dependency graph; define `scripts.test` | npm CLI when present; nothing at runtime | Read by npm and by external tooling; never read by the process |
| C5 Committed Corpus (`industry.csv`, `100Pages.pdf`, `sample.doc`, `demo.jpg`, `LoginTest.java`, `test.py.txt`, `test.txt.txt`) | Supply the mixed-format content an external integration process ingests and diffs between runs | Git only; no runtime consumer | Filesystem reads performed by external processes, never by the server |
| C6 Governance Contract (`README.md`) | State the project's purpose and the do-not-modify rule that makes cross-run comparison valid | None | Read by humans and by the external integration process |

**Critical considerations per component.** The fifth column the component table would conventionally carry is presented separately so each consideration can be stated precisely rather than compressed into a cell.

| Component | Critical Consideration | Evidence |
|---|---|---|
| C1 | The payload is a literal 14 bytes; any wording, header or status change breaks every downstream assertion, so the handler is effectively frozen | `server.js` line 9; verified `Content-Length: 14` |
| C1 | Because `req` is never read, no validation, routing or method policy can exist — `POST /nope` is answered exactly like `GET /` | measured identical `200` replies |
| C2 | The bind is fatal on conflict and unguarded: no `'error'` listener, no retry, no fallback port; the stack trace discloses local paths | measured `EADDRINUSE`, exit `1` |
| C2 | Readiness is observable only as the single stdout line; there is no health endpoint or heartbeat | `server.js` line 13 |
| C3 | Node supplies headers the application never declares, so the wire response is a joint product of C1 and C3 | measured `Date`, `Connection`, `Keep-Alive`, `Content-Length` |
| C3 | `CONNECT` is dispatched to a `'connect'` event that has no listener, so it bypasses C1 entirely and gets zero response bytes | §4.5.1; §2.4.1 |
| C4 | `main` names `index.js`, which does not exist, so package-root resolution fails; `npm test` exits `1` by design | measured `MODULE_NOT_FOUND`; `npm test` exit `1` |
| C5 | The corpus is the deliverable: the two binary fixtures are 99.1 percent of its bytes, so consumers must stream rather than buffer | §2.4.6 byte ledger |
| C5 | `LoginTest.java` cannot compile (line 7 is the bare identifier `Web`) and no Java build file exists, so it exercises parsers only | `LoginTest.java`; whole-tree sweep |
| C6 | The rule is the architecture's change-control mechanism; editing `server.js` invalidates the contract the fixture exists to provide | `README.md`; §2.4.5 |

### 5.1.3 Data Flow Description

**Primary request flow.** A request traverses four stages, none of which can transform the payload. Bytes arrive on the loopback socket and are parsed by C3 into an `IncomingMessage`; C3 emits `request`; C1 writes a status, one header and the body; C3 serializes the status line and header block, adds its own framing headers, and flushes 14 bytes to the socket. The handler never inspects the request, so no stage can be influenced by the caller — path length, method, presence of a body and header content change nothing but Node's own framing decisions.

**Integration pattern and protocol.** The single pattern is synchronous request–response over HTTP/1.1 on TCP, scoped to the loopback interface. Connections persist by default: Node advertises `Connection: keep-alive` with `Keep-Alive: timeout=5` and closes an idle socket after roughly five seconds. No TLS, compression, chunked encoding for this payload (it is length-delimited), content negotiation, redirect or cookie is involved.

**Data transformation points.** There are exactly two, and neither touches the payload:

1. String interpolation in the readiness line, `http://${hostname}:${port}/` (`server.js` line 13) — the only place the code composes a string from constants.
2. Header serialization and framing performed inside C3, which adds four headers the application never sets:

| Header in the observed response | Written by | Value | Origin |
|---|---|---|---|
| `Content-Type` | Application (C1) | `text/plain` | Literal at `server.js` line 8 |
| `Content-Length` | Runtime (C3) | `14` | Computed from the `res.end` argument |
| `Date` | Runtime (C3) | Send-time GMT timestamp | Host system clock |
| `Connection`, `Keep-Alive` | Runtime (C3) | `keep-alive`, `timeout=5` | `http.Server` defaults |

**Key data stores and caches.** None exist. The process holds three values in memory (two endpoint constants and the payload literal), writes no file, opens no socket as a client and contacts no service. The Git working tree is a passive store from the process's point of view: it holds the corpus that external consumers read, and the checkout of `c82e433` is the only snapshot the system has (cross-referenced in §3.5.2).

**Corpus ingestion flow.** The second, entirely separate flow bypasses the process. An external analysis process opens the repository root, streams the two large binary fixtures, parses `industry.csv` (a single `Industry` header cell plus 43 rows), reads the manifests for identity and dependency facts, and diffs the result against a previous run. `server.js` participates in none of it, which is why the corpus can change without touching runtime behaviour — the opposite of a conventional data pipeline.

```mermaid
flowchart TD
    Req["HTTP/1.1 request bytes<br/>method · path · headers · optional body"] --> Parse["node:net → node:http parser<br/>validates framing, builds IncomingMessage"]
    Parse --> Ev["'request' event on the server object"]
    Ev --> H["Handler entry — req never read<br/>statusCode = 200"]
    H --> Hdr["setHeader Content-Type: text/plain"]
    Hdr --> End["res.end with the 14-byte literal"]
    End --> Ser["Runtime serializes status line and headers<br/>adds Date · Connection · Keep-Alive · Content-Length"]
    Ser --> Wire["14 bytes on the loopback socket"]
    Wire --> Sink[("Client buffer only — no cache, file or<br/>database receives a write")]

    Disk["Git working tree<br/>11 committed files"] --> Ingest["External ingestion process<br/>streams binaries, parses CSV and manifests"]
    Ingest --> Diff[("Comparison against a previous run")]
    Disk -.->|"never opened by the handler"| H
```

### 5.1.4 External Integration Points

The system integrates with nothing outbound: no API call, no credential, no shared resource. The integrations that do exist are inbound consumers, the process-launching host, and read-only consumers of the committed corpus.

| System Name | Integration Type | Data Exchange Pattern | Protocol / Format |
|---|---|---|---|
| Same-host HTTP client (curl, test harness) | Inbound synchronous peer | Request in, one fixed response out; method and path are ignored | HTTP/1.1 over TCP on `127.0.0.1:3000`; `text/plain` response body |
| Operator shell or process supervisor | Process lifecycle control | Spawn the process, read its stdio, send `SIGTERM`/`SIGINT` to stop it | POSIX process execution; stdout/stderr streams; exit code `0` or `1` |
| npm CLI | Manifest and lockfile consumption | Reads identity, scripts and the empty dependency graph; resolves nothing | JSON (`package.json`); `lockfileVersion` 3 (`package-lock.json`) |
| External analysis or ingestion process | Read-only filesystem ingestion | Streams binaries, parses the CSV and manifests, diffs against the prior run | Local filesystem; `.csv`, `.pdf`, `.doc`, `.jpg`, `.java`, `.md`, `.json`, `.txt` |
| Git remote `origin` | Source distribution, outside runtime scope | Clone or fetch the branch and commit under test | Git over HTTPS |

**SLA requirements.** No service-level objective, latency budget, availability target, retry contract, error budget or rate limit is stated anywhere in the repository — there is no configuration file, metric or test that could carry one, and §2.4.2 reaches the same conclusion. What exists instead are four de facto guarantees that a consumer can rely on, each verified:

| Integration | Declared SLA | De facto guarantee and measured behaviour |
|---|---|---|
| Inbound HTTP client | None | Byte-exact reply: `200`, `text/plain`, 14 bytes, for every non-`CONNECT` request. Measured 50 sequential `GET`s at 0.6 ms mean (0.3–4.4 ms) and 50 concurrent `GET`s at 1.4 ms mean, all `200` |
| Operator or supervisor | None | One readiness line on success, an immediate exit `1` with a stack trace on a bind conflict; no restart, drain or heartbeat obligation is met by the process |
| npm CLI | None | `npm test` exits `1` by design; `npm start` relies on npm's implicit `server.js` fallback rather than a declared script (§3.6.4) |
| Corpus consumer | None | Content is stable for as long as the `Do not touch!` rule holds; nothing in the process can alter it |

The absence of an SLA is itself an interface property worth stating: a consumer that needs availability, retries or notification must own them, because the system neither measures nor reports on its own success beyond the single startup line.


## 5.2 Component Details

### 5.2.1 Component Model and Interaction Diagram

The six components of §5.1.2 form a graph with only three live edges: the runtime substrate dispatches requests to the handler, the handler writes back through the substrate, and the bootstrap binds the substrate once at startup. Everything else is a passive read by a process outside the boundary.

```mermaid
flowchart TD
    Op["Operator or supervisor"] -->|"node server.js"| C2["C2 Bootstrap"]
    C2 -->|"createServer with inline handler"| C3["C3 Runtime substrate"]
    C2 -->|"listen 127.0.0.1 3000"| C3
    C3 -->|"request event"| C1["C1 Request handler"]
    C1 -->|"statusCode · header · body"| C3
    C3 -->|"200 and 14 bytes"| Cli["Same-host HTTP client"]
    C3 -->|"never: no error listener"| Fatal["Process exit code 1<br/>stack trace on stderr"]
    C2 -.->|"one readiness line"| Op
    C4["C4 Package manifests"] -.->|"read by"| Tooling["npm CLI and analysis tooling"]
    C5["C5 Committed corpus"] -.->|"read by"| Ingest["External ingestion process"]
    C6["C6 Governance contract"] -.->|"freezes"| C1
    C6 -.->|"freezes"| C2
```

| Edge | Mechanism | Direction and payload |
|---|---|---|
| Operator → C2 | Process execution with no arguments read | One-way start signal; `argv` is never inspected |
| C2 → C3 | `http.createServer(handler)` and `Server.listen(port, hostname, cb)` | Registration plus one bind attempt |
| C3 → C1 | `'request'` event delivered to the callback | `req` and `res` objects, of which only `res` is used |
| C1 → C3 | `res.statusCode`, `res.setHeader`, `res.end` | Status `200`, one header, 14-byte body |
| C3 → Client | Serialized HTTP response with runtime-added framing headers | Response bytes on the loopback socket |
| C2 → Operator | `console.log` in the listen callback | Single stdout line, once per process |
| C3 → Fatal | Unhandled `'error'` event on the server object | Stack trace on stderr, exit code `1` |
| C4/C5 → External tools | Filesystem and JSON reads | Passive; the process is not involved |
| C6 → C1, C2 | Stated prohibition in `README.md` | Change control, not code |

### 5.2.2 C1 — Request Handler

| Attribute | Specification |
|---|---|
| Purpose and responsibilities | Convert any inbound request into the one documented reply. It sets `res.statusCode = 200` (line 7), sets `Content-Type: text/plain` (line 8) and ends the response with the literal `Hello, World!\n` (line 9). It performs no routing, validation, negotiation, logging or error handling |
| Technologies and frameworks | A CommonJS closure passed to `http.createServer`; it consumes the core `ServerResponse` API only. No framework, no middleware, no helper library |
| Key interfaces and APIs | Inbound: the `(req, res)` callback signature, of which `req` is never dereferenced. Outbound: three `ServerResponse` members — `statusCode`, `setHeader`, `end`. There is no exported function and no module interface (`require('./server.js')` returns `{}`) |
| Data persistence requirements | None. The only datum is the 14-byte payload literal, compiled into the function and re-emitted unchanged for every request |
| Scaling considerations | Cost per request is constant and independent of path, method and body, because nothing is parsed or buffered by application code. The handler cannot grow memory with load, and it cannot be run concurrently within one process beyond Node's event loop. Horizontal scaling is blocked by design: the fixed port makes a second instance fatal, and no `cluster` or worker is used |

The practical consequence of ignoring `req` is that the handler's entire input space collapses to a single case. Every method (`GET`, `POST`, `HEAD`, `DELETE`), every path, and every header combination maps to the same three statements; `HEAD` differs only because C3 suppresses the body, and `CONNECT` differs because C3 never delivers it to the handler at all (§2.4.1).

### 5.2.3 C2 — Bootstrap and Readiness Announcer

| Attribute | Specification |
|---|---|
| Purpose and responsibilities | Fix the endpoint, construct the server around C1 and announce success. It declares `hostname = '127.0.0.1'` and `port = 3000` (lines 3-4), calls `server.listen(port, hostname, cb)` (line 12) and writes one line, `Server running at http://127.0.0.1:3000/`, in the callback (line 13) |
| Technologies and frameworks | `http.createServer`, `Server.listen(port, hostname, callback)` and `console.log` with a template literal — all core, all synchronous to invoke |
| Key interfaces and APIs | Downstream: the `http.Server` instance and its `listen` method. Upstream: process stdio and the exit status. The line's format is the only machine-readable readiness signal in the system, and the process reads no `argv`, no environment variable and no config file |
| Data persistence requirements | None. The endpoint exists only as two constants and a kernel binding; nothing is written to disk, so no state survives the process |
| Scaling considerations | One listener per address and port: a second instance on the same host dies with `EADDRINUSE` and exit `1`, so vertical overlap is impossible and no restart policy exists. Because the endpoint is a constant, scaling to another port or interface would require a code change, not configuration |

Two behaviours follow directly from the code and are worth separating. On success the module keeps running because the listening socket keeps the event loop alive — there is no explicit keep-alive timer, no `setInterval` and no other handle. On failure Node emits an `'error'` event on the server object; with no listener registered the runtime rethrows it, so the process exits `1` after printing a stack trace that includes local filesystem paths. That trace is the only diagnostic the system produces.

### 5.2.4 C3 — Runtime Substrate (Node.js `http`, `net`, Event Loop)

| Attribute | Specification |
|---|---|
| Purpose and responsibilities | Own the listening socket, accept and parse connections, emit `request` with `IncomingMessage`/`ServerResponse`, serialize the response C1 produces, add framing headers, and enforce protocol defaults. It is also the component that decides the fate of anything the handler never sees, including `CONNECT` and malformed request lines |
| Technologies and frameworks | `node:http` layered on `node:net` inside the Node.js runtime; no version is declared in the repository, and the verification environment was Node.js `v22.23.5` |
| Key interfaces and APIs | Events consumed by C1/C2: `'request'`, `'listening'` (via the callback), and the unhandled `'error'` path. Absent listeners that shape behaviour: `'connect'`, `'clientError'` override, `'checkContinue'`. Response surface: `statusCode`, `setHeader`, `end`. Server surface: `listen`, `close` |
| Data persistence requirements | None. Sockets are transient; the keep-alive cache is Node's in-memory connection bookkeeping, not application state |
| Scaling considerations | Single-threaded event loop with a default listen backlog; no `cluster`, `worker_threads` or child process is used, so one process equals one core. Because the socket is bound to `127.0.0.1`, load from other hosts cannot arrive, which caps the useful concurrency at one host's local clients |

The substrate is architecturally significant rather than incidental: four of the observed response headers, the 400 answer to unparsable requests, the empty close for `CONNECT` and the fatal handling of a bind conflict all originate here, not in the repository's own code. A reader auditing the system's contract must therefore read `server.js` together with Node's defaults, which is why §4.5 classifies error behaviour by the component that owns it.

### 5.2.5 C4 — Package Manifests

| Attribute | Specification |
|---|---|
| Purpose and responsibilities | Declare package identity and prove the absence of dependencies. `package.json` names `hello_world@1.0.0` with description `Hello world in Node.js`, author `hxu`, licence `MIT`, `main: "index.js"` and the single script `test`; `package-lock.json` records `lockfileVersion` 3 with one root entry and no `resolved` or `integrity` data |
| Technologies and frameworks | The npm manifest and lockfile formats; consumed by the npm CLI and by generic JSON tooling |
| Key interfaces and APIs | `name`, `version`, `main`, `scripts.test`, `license`. Deliberately absent: `dependencies`, `devDependencies`, `engines`, `type`, `files`, `publishConfig`, `repository`, `homepage`, and any `start` script |
| Data persistence requirements | Declarative only; both files are static text under version control and are never read at runtime |
| Scaling considerations | Not a scaling component, but a scale-limiting one: every package added would introduce version resolution and registry access, ending the dependency-free reproducibility the fixture exists to provide (§3.2.4) |

Two defects are architectural rather than cosmetic. `main` points at `index.js`, which is absent, so `node .` fails with `MODULE_NOT_FOUND` and exit `1`; and `scripts.test` is the npm-init placeholder, so `npm test` exits `1` by design. Neither affects `node server.js`, which is the documented run procedure (§3.6.4), and neither is repaired here because the corpus is under a do-not-modify rule.

### 5.2.6 C5 — Committed Corpus

| Attribute | Specification |
|---|---|
| Purpose and responsibilities | Supply the mixed-format content that distinguishes this fixture from an empty project: a reference dataset (`industry.csv`), two large binary fixtures (`100Pages.pdf`, `demo.jpg`), a legacy binary (`sample.doc`), a non-compiling source stub (`LoginTest.java`) and two zero-byte placeholders (`test.py.txt`, `test.txt.txt`) |
| Technologies and frameworks | None at runtime. The formats are the substance: CSV, PDF 1.7, JPEG 3,840 × 2,160, OLE2 compound document, Java source, Markdown and plain text — nine extensions in one directory |
| Key interfaces and APIs | A read-only filesystem interface consumed by external processes. `industry.csv` carries a single header cell `Industry` plus 43 rows with no schema declaration; the PDF and JPEG are large enough that a consumer must stream rather than buffer |
| Data persistence requirements | Static and complete: 11 tracked files totalling 11,680,037 bytes, of which the PDF (9,456,545) and JPEG (2,123,398) are 99.1 percent (§2.4.6). No file in the corpus is written, moved or regenerated by any code |
| Scaling considerations | Growth means adding or replacing files, which the `Do not touch!` rule forbids; the dataset is therefore fixed in size, and nothing indexes, partitions or caches it |

`LoginTest.java` deserves an explicit architectural note so it is not mistaken for a component of a Java subsystem: it declares `package com.blitzyTest;` and a single `main` method whose body is the bare identifier `Web` on line 7, imports nothing, and has no `pom.xml`, `build.gradle` or any other build descriptor in the tree. It cannot compile on any JDK, and no JDK is required by the running system. Its role is corpus coverage for parsers, not execution.

### 5.2.7 C6 — Governance Contract

| Attribute | Specification |
|---|---|
| Purpose and responsibilities | State the project's purpose and bind every other component to immutability. `README.md` is 73 bytes over two lines: `# hao-backprop-test` and `test project for backprop integration. Do not touch!` |
| Technologies and frameworks | Markdown; no tooling reads it programmatically |
| Key interfaces and APIs | Read by humans and by the external integration process; it exposes no API and imposes no runtime behaviour |
| Data persistence requirements | Static, version-controlled text that travels with the corpus it protects |
| Scaling considerations | Not applicable in the performance sense. It functions as the architecture's change-control mechanism: the byte-level expectations of every consumer depend on this rule holding, so it is the one document whose modification is itself an architectural change (§2.4.5) |

### 5.2.8 State Transition Diagrams

The component composition has exactly five states and one aborting transition; there is no recovery from the abort, and no state persists across states.

```mermaid
stateDiagram-v2
    [*] --> CorpusReady : git checkout c82e433
    CorpusReady --> ModuleEvaluated : node server.js — constants and server object created
    ModuleEvaluated --> Bound : listen granted by the kernel
    ModuleEvaluated --> BindAborted : EADDRINUSE, error event unhandled
    Bound --> Serving : readiness line written, first request handled
    Serving --> Serving : each request answered 200 with 14 bytes
    Serving --> Terminated : SIGTERM or SIGINT, default disposition
    BindAborted --> [*] : exit code 1
    Terminated --> [*] : exit code 0
```

| State | Components instantiated | Observable evidence | What can change it |
|---|---|---|---|
| CorpusReady | None — files only | 11 files in the working tree | `node server.js`, `node .` |
| ModuleEvaluated | C4 semantics unchanged; C1 defined; C3 server object constructed; no socket | Nothing yet: no output, no listener | Successful bind, bind error, or a thrown module error |
| Bound | C1, C2 and C3 active; kernel socket held | Pending readiness line | First request, signal, peer activity |
| Serving | All runtime components active | `200`, `text/plain`, 14 bytes; no further stdout | Signal, or an unrecoverable runtime fault |
| BindAborted | C1 defined but never invoked | `EADDRINUSE` stack trace on stderr, exit code `1` | Nothing — the process is gone |
| Terminated | Sockets closed by the OS | No output; exit status of the run | Nothing |

Two further state machines exist at finer granularity and are documented where they belong: the process-level lifecycle in §4.4.2 and the per-connection lifecycle in §4.4.3. This diagram is the component-composition view of the same system, which is why it shows the module-evaluation state that a connection diagram cannot.

### 5.2.9 Sequence Diagrams for Key Flows

**SQ-1 — Cold start followed by a request.** The only path that exercises every runtime component.

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator
    participant Mod as server.js module
    participant Http as node http
    participant Kern as Loopback socket
    participant Cli as HTTP client
    Op->>Mod: node server.js
    Mod->>Http: createServer with the inline handler
    Http->>Kern: listen 127.0.0.1 port 3000
    Kern-->>Http: bind granted
    Http-->>Mod: listen callback fires
    Mod-->>Op: stdout Server running at http://127.0.0.1:3000/
    Cli->>Kern: GET / HTTP/1.1
    Kern->>Http: bytes parsed into a request object
    Http->>Mod: emit request with req and res
    Mod->>Http: statusCode 200 and header text-plain
    Mod->>Http: res.end with the 14-byte literal
    Http->>Kern: serialize status line and add Date Connection Keep-Alive Content-Length
    Kern-->>Cli: 200 OK with 14 bytes of text
```

**SQ-2 — Second instance on an occupied port.** The failure path terminates in the operator, because no component can recover.

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator
    participant Mod as server.js module
    participant Http as node http
    participant Kern as Loopback socket
    participant Inc as Incumbent process
    Note over Inc: Already serving 127.0.0.1 port 3000
    Op->>Mod: node server.js
    Mod->>Http: createServer then listen
    Http->>Kern: bind attempt on the same address and port
    Kern-->>Http: EADDRINUSE
    Http-->>Mod: error event with no registered listener
    Mod-->>Op: stack trace on stderr
    Note over Op,Mod: Exit code 1, no readiness line, incumbent unaffected
```

**SQ-3 — Corpus ingestion, with no server involvement.** The second flow in the system exists entirely outside the process.

```mermaid
sequenceDiagram
    autonumber
    participant Tool as External ingestion process
    participant Fs as Git working tree
    participant Prev as Previous run record
    Note over Fs: 11 files, 11,680,037 bytes
    Tool->>Fs: read package.json and package-lock.json
    Fs-->>Tool: identity, MIT licence, zero dependencies
    Tool->>Fs: stream 100Pages.pdf and demo.jpg
    Fs-->>Tool: 9,456,545 and 2,123,398 bytes
    Tool->>Fs: read industry.csv
    Fs-->>Tool: header Industry plus 43 rows
    Tool->>Fs: read LoginTest.java README.md and the empty placeholders
    Tool->>Prev: diff the parsed corpus against the prior run
    Note over Tool,Prev: The server process participates in none of this flow
```


## 5.3 Technical Decisions

### 5.3.1 Decision Register

Nine decisions define the architecture. None is written down as a record in the repository — there is no `docs/adr` directory, no design note and no comment in `server.js` — so each is reconstructed here from the code that embodies it, and each is marked by the decision identifier used throughout this section.

| ID | Decision taken | Alternatives rejected |
|---|---|---|
| TD-1 | One module on the Node.js core `http` server; no framework and no layer separation | Express/Fastify with routing and middleware; a layered service/repository structure; a polyglot split with the Java stub |
| TD-2 | One literal response path, with the handler ignoring the request entirely | A router, a method whitelist, content negotiation or a request-echoing endpoint |
| TD-3 | Endpoint fixed as module constants (`127.0.0.1`, `3000`) | Environment variables, a config file, CLI flags, service discovery |
| TD-4 | Synchronous HTTP/1.1 request–response on the loopback interface | Message queue, gRPC, webhook callbacks, a CLI-only contract, TLS termination |
| TD-5 | No datastore, no cache, no file I/O; the Git working tree is the record | MongoDB or any database, an embedded file store, an in-memory cache |
| TD-6 | No HTTP caching support: no `Cache-Control`, `ETag`, `Last-Modified` or `304` handling | Conditional requests, a CDN or reverse-proxy cache, compression |
| TD-7 | No authentication, authorization or transport encryption; loopback confinement is the only control | Token or API-key checks, mutual TLS, CORS policy, hardening headers |
| TD-8 | Fail-fast startup with no `'error'` listener, no retry and no supervisor | Graceful restart, port fallback, health checks, a process manager manifest |
| TD-9 | Corpus committed verbatim, including unrelated binaries and a source file that cannot compile | Curating the corpus to only compilable or relevant files |

| ID | Rationale | Consequence accepted |
|---|---|---|
| TD-1 | The purpose is a stable integration target (`README.md`), and a framework adds version resolution, a middleware chain and hidden code paths that no requirement exercises | No extensibility: any new behaviour is an edit to the file that defines the contract |
| TD-2 | Uniformity makes every request a repeatable experiment; a response that depended on input would need its own specification | No error-page, routing or validation capability; `404` and `405` cannot exist |
| TD-3 | Constants remove environment variance and make a run reproducible on any host | Port conflicts are fatal, and no deployment can retune the endpoint |
| TD-4 | A request–response pair is the smallest observable unit a test harness can assert, and loopback removes network variance | Unreachable from other hosts; no asynchronous integration style is available |
| TD-5 | Statelessness makes retries safe, removes concurrency anomalies and leaves nothing to migrate or back up | Nothing persists between runs, so the fixture cannot record its own history |
| TD-6 | The payload is 14 constant bytes computed by one function call; caching would add validators and a second observable outcome (`304`) | Clients cannot revalidate, and any intermediary must treat the reply as uncacheable by default |
| TD-7 | The listener cannot be reached off-host, so transport and identity controls have no threat to mitigate | No security posture to inherit if the bind address ever changes (§5.3.6) |
| TD-8 | A loud failure is the honest signal for a fixture that cannot recover on its own | Startup conflicts require operator intervention; no restart, drain or backoff exists |
| TD-9 | The corpus is the deliverable and its byte content is what consumers diff | Dead weight and apparent defects (`main`, the Java stub) remain in the tree deliberately |

### 5.3.2 Architecture Style Decision and Tradeoffs

**Decision (TD-1, TD-2).** A single-module monolith on the core HTTP server, with a request-agnostic handler. The alternative that most directly competes is a conventional layered Node service — router, controller, service, repository — which would place the response contract behind three indirections without adding a single capability the requirements ask for. A framework was rejected on evidence rather than taste: the sole `require` in the tree targets `http` (`server.js` line 1), the manifests declare no dependency, and the lockfile's single root entry means no framework could be added without changing both files.

| Tradeoff | Benefit gained | Cost incurred | Evidence |
|---|---|---|---|
| No layer separation | One file to read; the entire contract fits in 14 lines | Nothing can be replaced in isolation; testing one behaviour means running the process | `server.js` |
| No framework | No install step, no middleware ordering, no transitive graph | No router, body parser, static-file serving or middleware ecosystem | `package.json`; `package-lock.json` |
| No request parsing | No injection surface, no per-request allocation, constant cost | No method policy, no validation layer, no path semantics | `server.js` line 6 |
| One artefact | The committed source is the deployable artefact | No build, staging or artefact promotion path exists | §3.6.2 |
| Statelessness | Retries are safe and concurrent requests cannot interfere | Nothing can be observed across requests, including counts or traces | §3.5.2 |

The style is correct for the stated purpose and wrong for almost any other. It is worth stating plainly: this architecture optimises for auditability and reproducibility, and it does so by refusing the capabilities — routing, dependency injection, configuration, persistence — that a product would need on day one.

### 5.3.3 Communication Pattern Choices

**Decision (TD-4).** Synchronous HTTP/1.1 request–response on `127.0.0.1:3000`. The pattern was chosen because it is the narrowest channel that a shell, a test harness and an HTTP client all speak without a client library, and because loopback removes the network as a variable while leaving the protocol observable.

| Candidate pattern | Fit against the observed requirements | Verdict |
|---|---|---|
| HTTP/1.1 request–response over loopback | Provides a protocol-level assertion (`200`, header set, exact byte count) that any tool can make; no client dependency; keep-alive default exercised | **Selected** — implemented in `server.js` |
| HTTP over TLS | Adds certificate provisioning and trust configuration while the peer is the same host | Not used; no `https` require, no certificate file |
| gRPC or a binary RPC | Requires a schema, generated stubs and a dependency; the payload is a constant string | Not used |
| Message queue or event bus | Introduces a broker, delivery semantics and asynchronous state — all of which the fixture must not have | Not used |
| CLI-only contract (no listener) | Would remove the network behaviour the integration is meant to exercise | Not used |
| TCP without HTTP | Loses the status line, headers and byte-count assertions that make the contract checkable | Not used |

The pattern's own limits are documented rather than hidden: `CONNECT` never reaches the handler because Node routes it to an unimplemented `'connect'` event, HTTP/1.0 requests are answered with `Connection: close` framing instead of `Content-Length`, and unparsable requests are answered by the runtime's `400` (§2.4.1, §4.5.1). Those are consequences of using the protocol's default plumbing without a framework, and they are part of the observable contract in practice.

### 5.3.4 Data Storage Solution Rationale

**Decision (TD-5).** No datastore of any kind. The process holds three immutable values — the bind address, the port and the payload literal — and the only durable record is the Git working tree at `c82e433`, which is read by consumers and never by the server (§3.5.2).

| Storage option | Why it was not chosen | What the code does instead |
|---|---|---|
| Document database (MongoDB and similar) | A driver, a connection string and a lifecycle would each add configuration and failure modes; nothing needs to persist | Nothing is stored; the reply is a literal (`server.js` line 9) |
| Relational database | Same objection plus schema and migration obligations; no query exists | No SQL, no driver, no schema file in the tree |
| Embedded file store (read the CSV at startup) | Would couple runtime behaviour to corpus content, so a corpus diff would change the contract | `industry.csv` is never opened; no `fs` usage anywhere |
| In-memory cache as a store | Would make behaviour depend on request history, destroying determinism | Module constants only |
| Log file as a record | Would create retention, rotation and write-failure concerns | One `console.log` to stdout at startup |

The rationale is that persistence is a liability unless something must survive the process, and here nothing must. The commit itself is the snapshot, which means restore, audit and diff all reduce to Git operations that the repository already supports.

### 5.3.5 Caching Strategy Justification

**Decision (TD-6).** No caching tier and no HTTP caching semantics. The handler sets only `Content-Type` (`server.js` line 8), so no `Cache-Control`, `ETag` or `Last-Modified` validator is offered, and because `req` is never read, `If-None-Match` and `If-Modified-Since` can never produce a `304`.

| Caching concern | Decision | Justification |
|---|---|---|
| Application cache (Redis, in-process map) | None | The value is a string literal; the cost of producing it is one function call |
| HTTP validators (`ETag`, `Last-Modified`) | Not emitted | A validator would add a second observable outcome (`304`), which a fixture asserting on a `200` would have to handle |
| `Cache-Control` policy | Not declared | No intermediary exists in the path; the only peer is on the same host |
| Compression | None | The payload is 14 bytes, far below any threshold at which compression is beneficial |
| Keep-alive connection reuse | Provided by the runtime, not the application | Node advertises `Keep-Alive: timeout=5`; this is the only reuse the system performs |

The absence is a deliberate simplification with one measurable benefit: the set of possible responses is exactly one under well-formed HTTP, so a consumer can assert equality rather than parse and compare. Off-baseline evidence points the same way — the Express variant on `origin/QA-26-aug-branch` disables entity tags and strips `if-none-match` specifically to prevent Express emitting a `304` (§3.5.3), confirming that caching semantics are treated as a hazard to neutralise rather than a feature to adopt.

### 5.3.6 Security Mechanism Selection

**Decision (TD-7).** The only security mechanism is network placement: the listener binds `127.0.0.1` (`server.js` lines 3, 12), so the loopback interface is the trust boundary and no identity, transport or header control is implemented.

| Control class | Implemented | Assessment against the observed design |
|---|---|---|
| Trust boundary | Yes — loopback-only binding | The strongest control present: an off-host client receives `ECONNREFUSED`, so no remote attack surface exists |
| Transport encryption (TLS) | No | No certificate, no `https` require; traffic cannot leave the host, so confidentiality is provided by scope, not cryptography |
| Authentication and authorization | No | There is no credential, token, session or principal anywhere; every same-host caller is treated identically |
| Input validation | No | The request is never parsed by application code, which removes the injection surface but also removes every method, size and content policy |
| Hardening headers (CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) | No | Only `Content-Type` is set; there is no browser client to protect and no proxy in the path |
| CORS policy | No | No `Access-Control-*` header exists, so cross-origin browser access is denied by the absence of a policy |
| Supply-chain exposure | None | Zero dependencies, verified by both manifests; there is no third-party code to vet |
| Error-message hygiene | Weak | The bind-failure stack trace on stderr discloses local filesystem paths (§2.4.4) |

The selection is coherent only while the bind address remains loopback. If the endpoint were ever bound to a routable interface, every control above would be missing at once, with no credentials to rotate and no middleware to add — the application would answer any caller with the same bytes. That dependency is the single largest architectural risk in the system, and it is the reason §3.6's deployment notes forbid changing the bind address as a deployment convenience.

### 5.3.7 Decision Tree for Architectural Changes

The tree below encodes the constraints of TD-1 to TD-9 as a review sequence, so a proposed change can be classified before any code is touched. It reflects the repository's evidence, including the change-control rule in `README.md` (C6).

```mermaid
flowchart TD
    Start["Proposed architectural change"] --> Q1{"Does it alter the 14-byte body,<br/>the 200 status or the endpoint?"}
    Q1 -->|"yes"| Stop1["Out of scope: invalidates every<br/>downstream assertion built on it"]
    Q1 -->|"no"| Q2{"Does it add a dependency or<br/>a runtime configuration input?"}
    Q2 -->|"yes"| Stop2["Ends dependency-free reproducibility<br/>and environment independence"]
    Q2 -->|"no"| Q3{"Does it need request parsing,<br/>routing, state or validation?"}
    Q3 -->|"yes"| Stop3["Requires a new architecture:<br/>the handler exposes no request surface"]
    Q3 -->|"no"| Q4{"Does it write to disk, a database<br/>or a log destination?"}
    Q4 -->|"yes"| Stop4["Breaks statelessness, which is what<br/>makes retries and reruns safe"]
    Q4 -->|"no"| Q5{"Does it change files in the corpus?"}
    Q5 -->|"yes"| Stop5["Blocked by the do-not-modify rule<br/>stated in README.md"]
    Q5 -->|"no"| Allow["Compatible with the current design:<br/>verify with the recipes in §2.2.9 and a<br/>sha256sum comparison of the 11 files"]
```

### 5.3.8 Architecture Decision Records

The records are reconstructed, not maintained: the repository contains no ADR directory and no design document, so each row below states the decision as the code implements it, with status established by the code being present at `c82e433`.

| ADR | Decision and status | Context | Consequences |
|---|---|---|---|
| ADR-001 | One CommonJS module on the core `http` server; accepted, embedded in `server.js` | The repository must be a reproducible integration target, and a framework would add version and middleware variance | Single point of truth; no extensibility; contract frozen at 14 bytes |
| ADR-002 | Handler ignores the request; accepted, `server.js` line 6 takes `req` but never reads it | Uniformity is the property under test, so input must not influence output | No routing, `404`, `405`, validation or negotiation; `CONNECT` is answered by the runtime, not the handler |
| ADR-003 | Endpoint fixed as `const` values; accepted, `server.js` lines 3-4 | Environment independence across QA hosts demands that nothing be configurable | Port conflicts are fatal; no alternate bind address without a code change |
| ADR-004 | Zero runtime dependencies; accepted, both manifests confirm it | An empty dependency graph removes the largest source of run-to-run drift | No library ecosystem available; the lockfile pins nothing |
| ADR-005 | No datastore, cache or persistence; accepted, no `fs` usage in the tree | Nothing must survive the process, and retries must be safe without coordination | No history, metrics or audit trail inside the system; Git is the record |
| ADR-006 | Loopback confinement as the sole security control; accepted, `server.js` lines 3, 12 | The service has no credentials, no TLS and no hardened headers, which is defensible only because it is unreachable off-host | Any change of bind address would expose an unauthenticated plaintext service |
| ADR-007 | Fail-fast startup with no `'error'` listener; accepted, absence verified by execution | Recovery logic would be untested code in a fixture that cannot recover anyway | Operator intervention is required after a bind conflict; stack trace leaks local paths |
| ADR-008 | Corpus committed verbatim, including `100Pages.pdf`, `sample.doc`, `demo.jpg` and the non-compiling `LoginTest.java`; accepted | The fixture exists to exercise parsers and diffing across formats and sizes | Apparent defects (`main` naming a missing file, an uncompilable class) remain by design |
| ADR-009 | The hardening target state documented in `100Pages.pdf` and implemented on `origin/QA-26-aug-branch` is not adopted at HEAD; accepted | Both describe Express 5.2.1 with `helmet.js`, CORS, HTTPS and input validation for a different project identifier | The specification embedded in the repository describes a future revision and must not be read as describing this baseline (§1.2.4, §3.2.4) |

ADR-009 is the record most likely to be misread, so it is stated as a decision rather than an oversight: at HEAD the architecture contains none of the documented hardening, and the divergence between the embedded specification and the code is itself the recorded state.


## 5.4 Cross-Cutting Concerns

The five cross-cutting concerns below are treated uniformly by the architecture: each is answered either by the runtime's default behaviour or not at all, because the repository contains no cross-cutting code. The matrix states that position in one place, and the sub-sections that follow give the evidence and the operational consequence.

| Concern | Mechanism present | Where a mechanism would live | Evidence |
|---|---|---|---|
| Monitoring and observability | One readiness line on stdout; liveness inferable from any `200` | A health endpoint, metrics exporter or instrumentation hook | `server.js` line 13; no metric or probe code in the tree |
| Logging and tracing | One `console.log` at startup; Node's crash trace on stderr | A logger, request middleware or trace context | `server.js` lines 12-14; no logger dependency, no per-request output |
| Error handling | Runtime defaults only: fatal unhandled `'error'`, `400` for unparsable requests, empty close for `CONNECT` | `try`/`catch`, `'error'` and `'clientError'` listeners, timeouts, retry | no match for `catch`, `on('error'`, `clientError` or `timeout` in `server.js` |
| Authentication and authorization | Loopback confinement as the implicit authority decision | Credential check, token validation, TLS, CORS policy | no credential, token, secret or session string in any text file in the tree |
| Performance and SLAs | Sub-millisecond handling of a constant payload; no declared objective | Configuration, benchmarks, load tests, SLO definitions | §2.4.2; measurements below |
| Disaster recovery | Restart the process; restore the tree from Git | Backup, replication, failover, supervision | §3.5.2, §3.6.4; no backup or supervisor configuration |

### 5.4.1 Monitoring and Observability

Observability is limited to two signals, both of which a consumer must collect itself: the single readiness line written once per process (`server.js` line 13), and the `200` any request to `/` returns. There is no health endpoint, no readiness or liveness probe path, no metrics endpoint, no instrumentation hook, no dashboard, no alert and no retention — a search of the tracked tree finds no observability dependency and no code that could emit a metric.

| Signal | Source | Reliability as a probe | What it establishes |
|---|---|---|---|
| Readiness line on stdout | `console.log` in the listen callback | Written exactly once, only after a successful bind; unavailable if the consumer does not attach to the stream | That the listener bound, at the moment of startup |
| `200` with 14 bytes from any path | The handler, for every non-`CONNECT` request | Continuous while the process lives; distinguishable from a failed connection | That the process is alive and serving the contract |
| Exit code `1` with a stack trace | Node's unhandled `'error'` path | Only observable after the process has died | That startup failed and why |
| Absence of any further stdout | Design | Positively verifiable only by waiting | That nothing else will be reported |

The practical consequence is that a supervisor cannot distinguish a healthy idle process from a wedged one by output, because there is no output after startup and no heartbeat. The only sound probe is a request. Equally, the system cannot report on itself: the number of requests served, the time since start and every error count are unobservable, so any monitoring must be built outside the process from the responses it gives.

### 5.4.2 Logging and Tracing

There is one log statement in the system: `console.log` in the listen callback, printing `Server running at http://127.0.0.1:3000/`. It has no level, no timestamp, no request identifier and no structure. Nothing is logged per request, because the handler never reads the request and contains no output statement; nothing is written to a file, so there is no rotation, retention or redaction concern and equally no audit trail. The only other output the process can produce is Node's stderr crash trace on a fatal bind or module error, which is unformatted, carries a full stack and discloses local filesystem paths.

| Logging or tracing concern | State in this system | Consequence |
|---|---|---|
| Log levels and structured records | Absent — a single unstructured `console.log` | Records cannot be filtered, parsed or aggregated automatically |
| Request logging | Absent — no output statement in the handler | Request volume, latency and status distribution are unknowable from inside |
| Correlation and trace context | Absent — no header or identifier is read or propagated | Unnecessary here: there is no downstream call and each request is one synchronous turn |
| Log destination and retention | stdout only, transient | Nothing survives the process; capture is the consumer's responsibility |
| Sensitive-data redaction | Not applicable — the readiness line contains only an IP and port | No credential or personal data ever reaches an output stream |
| Crash diagnostics | Node's default trace to stderr | Locates the failure but leaks host paths and carries no application context |

Tracing in the usual sense — spans, contexts, propagation across services — has nothing to attach to: a request is handled by three statements in one process with no I/O. If distributed tracing were ever required, the architecture would first need the downstream calls that a trace exists to correlate.

### 5.4.3 Error Handling Patterns

Two patterns are in use, and their boundary is the startup sequence.

**Fail-fast at startup.** No `'error'` listener is registered on the server object, so any bind failure emits an `'error'` event that Node rethrows: the process prints a stack trace and exits `1`. The same effect occurs when the package root is invoked and `main` names the absent `index.js` (`MODULE_NOT_FOUND`, exit `1`). Nothing attempts recovery, selects a fallback port or retries.

**Fail-silent inside the request path.** Once bound, there is no application-level error path at all: the handler performs no I/O, so it cannot fail; a client that abandons the socket simply causes Node to discard the write, and nothing is logged. Protocol-level faults are answered by the runtime, not the application — `400 Bad Request` for an unparsable request line or a missing `Host`, and an empty close for `CONNECT`, which never reaches the handler.

| Pattern | Where applied | Failures governed | Evidence |
|---|---|---|---|
| Fail-fast, unrecoverable | Module evaluation and bind | `EADDRINUSE`; missing `main` target | measured exit `1` in both cases |
| Fail-silent, protocol-delegated | Request handling | Malformed requests (`400`), `CONNECT` (empty close), abandoned sockets (discarded) | §4.5.1; §2.4.1 |
| No retry, no fallback | Everywhere | Port conflict, transient connection loss, partial headers | §4.5.3, §4.5.4 |
| No timeouts configured | Everywhere | Half-open header blocks, idle connections beyond the runtime default | no `timeout` reference in `server.js` |

The classification, retry analysis, fallback inventory and recovery procedures for these failures are documented in §4.5.1 to §4.5.6 and are not repeated here. Architecturally, the point is that error handling is a property of the runtime and the operator, not of the code: the design places every recoverable decision outside the process, which is consistent with a fixture whose value lies in not improvising.

### 5.4.4 Authentication and Authorization

Neither authentication nor authorization exists. There is no credential, token, API key, session, cookie, JWT or secret anywhere in the tracked tree, and the handler reads no header, so no principal can be established and no policy can be applied. All authority derives from one architectural fact: the socket is bound to `127.0.0.1`, so only processes on the same host can connect at all.

| Control | Present | Authority decision it encodes |
|---|---|---|
| Network placement (loopback bind) | Yes — `server.js` lines 3, 12 | Every same-host process is fully trusted; every off-host client is refused |
| Transport encryption | No | Confidentiality is provided by scope (nothing leaves the host), not by TLS |
| Identity verification | No | There is no principal to distinguish; every caller receives identical bytes |
| Authorization policy | No | There is no resource to protect beyond a constant string |
| CORS policy | No | Browser cross-origin reads are denied by the absence of `Access-Control-*` headers |
| Rate limiting or quota | No | A local client may issue requests as fast as the host allows |

This posture is defensible only in combination with the bind address, and it fails closed in exactly one direction: if the listener were ever bound to a routable interface, an unauthenticated, unencrypted service that answers every request would become reachable, with no credential to rotate and no middleware to add. The architecture therefore treats the bind address as a security-critical constant (TD-3, TD-7), and any future change to it must introduce authentication before the change is made, not after.

### 5.4.5 Performance Requirements and SLAs

No service-level objective, latency budget, throughput target or availability figure is declared anywhere in the repository; §2.4.2 reaches the same finding. What can be stated is the work the implementation actually does and what was measured on the verification host, so a consumer can reason about the system rather than about a promise.

| Scenario | Samples | Mean | Min / max | Errors |
|---|---|---|---|---|
| Sequential `GET /` on loopback | 50 | 0.6 ms | 0.3 ms / 4.4 ms | 0 |
| Concurrent `GET /` (all issued at once) | 50 | 1.4 ms | — | 0 (`200` for all 50) |

The cost structure explains the numbers: the runtime parses the request, the handler executes three statements with no I/O, and the runtime serializes a fixed header block and 14 bytes. Because nothing is read from disk, resolved by DNS, awaited or contended, latency does not vary with load in any way a single host can produce — the only observable performance failure is a refused connection, and the only capacity limits are the default listen backlog and the event loop's single thread. Determinism, not speed, is the meaningful property: a difference in latency between two runs carries no information about correctness.

| Requirement class | Declared value | De facto guarantee |
|---|---|---|
| Availability | None | Up while the foreground process lives; no supervision or heartbeat |
| Latency | None | Sub-millisecond to low-millisecond local handling, measured above |
| Throughput | None | Bounded by one event loop and one host's local clients |
| Error rate | None | Zero application-level errors are reachable; `400`s come from the runtime only |
| Payload contract | Implied by the fixture's purpose | `200`, `Content-Type: text/plain`, 14 bytes, for any non-`CONNECT` request |

SLAs for the external integration points, including which side owns retries and detection, are tabulated in §5.1.4; in every case the guarantee is a code fact rather than a commitment.

### 5.4.6 Disaster Recovery and Service Continuity

There is no backup, replication, failover, standby, snapshot or restore procedure inside the system — and, because the process owns no state, nothing needs one. Recovery is architectural: the recoverable artefact is the Git tree at a known commit, and the service is restored by starting the process again.

| Failure | Detection | Recovery procedure | Outcome |
|---|---|---|---|
| Process dies or is killed | Exit status, missing replies | Run `node server.js` from the repository root | Listener back within seconds; contract identical, since no state was lost |
| `SIGTERM` during a request | Client sees a dropped connection | Restart and re-issue the request | Response delivered on retry; retries are safe because nothing is written |
| Host failure | Not detectable from inside | Provision a host, checkout `c82e433`, start the process | Identical behaviour, since the endpoint and payload are constants |
| Port `3000` held by another process | Stack trace with `EADDRINUSE`, exit `1` | Identify the holder, stop it, restart | Normal serving resumes (§4.5.6) |
| Working tree modified locally | `git status`; `sha256sum` against the recorded digests | `git checkout -- .` at `c82e433` | Corpus restored byte-exactly from the remote |
| Local process stuck on a half-open header block | No response, no close | Terminate the process or peer and restart | Listener returned to a clean state |

Two properties bound the loss. First, the recovery point objective is the commit itself: every recoverable byte is in Git, so the worst case is re-cloning the repository, and the recorded digests (§2.4.5) make divergence detectable. Second, in-flight requests are the only thing a restart can lose, and because responses are constant and requests are idempotent, re-issuing them reproduces the same bytes. What the system cannot do is recover unattended: with no supervisor configuration, no restart policy and no health endpoint, continuity depends entirely on the operator or on tooling outside the repository.

### 5.4.7 Error Handling Flow Diagram

The diagram below is the architectural view of error handling: it shows where a fault can cross one of the four boundaries, and which component owns the outcome at each boundary. The failure classification, with every class and its recovery path, is in §4.5.2.

```mermaid
flowchart TD
    subgraph ClientBoundary["Client boundary"]
        BadRequest["Malformed request line or missing Host"]
        ConnectMethod["CONNECT method"]
        Abandoned["Client abandons socket mid-response"]
    end

    subgraph RuntimeBoundary["Runtime boundary — node http and net"]
        Parser400["Runtime answers 400 Bad Request<br/>response is written to the client only"]
        EmptyClose["No connect listener registered<br/>socket closed with zero bytes"]
        Discard["Write discarded by the runtime<br/>nothing logged, process unaffected"]
    end

    subgraph HostBoundary["Host boundary — 127.0.0.1 binding"]
        Refused["Off-host attempt gets ECONNREFUSED<br/>never reaches the process"]
    end

    subgraph StartupBoundary["Startup boundary — bootstrap"]
        BindFail["error event emitted with EADDRINUSE"]
        NoListener["No error listener registered"]
        Fatal["Node rethrows, stack trace on stderr<br/>exit code 1"]
    end

    subgraph AppBoundary["Application boundary — handler"]
        Handler["Three statements, no I/O, no try or catch<br/>no application-level failure is reachable"]
        Reply["200 with text plain and 14 bytes"]
    end

    BadRequest --> Parser400
    Parser400 --> ClientNotified["Client corrects the request"]
    ConnectMethod --> EmptyClose
    EmptyClose --> ClientRetries["Client retries without tunnelling"]
    Abandoned --> Discard
    Refused --> OperatorNote["Operator confirms the correct loopback address"]
    BindFail --> NoListener --> Fatal
    Fatal --> OperatorRestart["Operator frees port 3000 and restarts"]
    Handler --> Reply
```


## 5.5 References

Every factual claim in this section was verified against the files and Git state listed below at commit `c82e433` on branch `QA-14-dec-win-vm-branch`. No web source was used, because no external fact was required: the architecture consists of the repository's own code plus the behaviour of the Node.js runtime it executes on, which was measured directly (Node.js `v22.23.5`, npm `11.21.3`).

**Executable and declarative sources**

- `server.js` — the sole executable module, 14 lines: the `http` require (line 1), the endpoint constants (lines 3-4), the request-agnostic handler (lines 6-10) and the listen-and-announce bootstrap (lines 12-14). Source of the 200 / `text/plain` / 14-byte contract and of every runtime component shown in §5.1.2 and §5.2.
- `package.json` — package identity `hello_world@1.0.0`, MIT licence, `main: "index.js"`, the placeholder `scripts.test`, and the absence of `dependencies`, `engines`, `type` and `start`; basis for C4 and TD-1/TD-9.
- `package-lock.json` — `lockfileVersion` 3 with a single root entry and no `resolved`/`integrity` records; proof that the dependency graph is empty.
- `README.md` — the two-line purpose statement and the `Do not touch!` rule; basis for C6, TD-9 and the immutability constraint in §5.3.7.
- `industry.csv` — the reference dataset: header `Industry` plus 43 rows; basis for C5 and the corpus ingestion flow in §5.2.9.

**Inert corpus artefacts**

- `LoginTest.java` — package `com.blitzyTest`, one `main` method whose body is the bare identifier `Web` (line 7), no imports; evidence that no second runtime component exists.
- `100Pages.pdf` — 9,456,545-byte PDF 1.7 whose embedded specification describes a different project identifier and a hardening target state not implemented at HEAD (ADR-009; divergence recorded in §1.2.4 and §3.2.4).
- `sample.doc` — 98,304-byte OLE2 document fixture.
- `demo.jpg` — 2,123,398-byte JPEG fixture.
- `test.py.txt`, `test.txt.txt` — zero-byte placeholders with identical empty-blob Git hashes.

**Repository and Git state**

- Repository root (path `""`) — the single, flat directory level holding all 11 tracked files; established with a terminal listing and `git ls-files -s`, which also gave the file modes, blob hashes and the 11,680,037-byte total.
- Git metadata under `.git/` — branch `QA-14-dec-win-vm-branch`, commit `c82e433` (`Add files via upload`), clean worktree, and the comparison against `origin/main`, `origin/QA-26-aug-branch`, `origin/blitzy-f2018e61-…` and `origin/Win-QA-Branch-19-dec` that established the non-baseline status of the Express variant.

**Measurements taken for this section**

- Runtime probes: `node server.js` readiness output; `curl -i` for `GET /`, `POST /nope` and `HEAD /`; a second concurrent instance for `EADDRINUSE` and exit code `1`; `npm test` exit code `1`; `node .` for `MODULE_NOT_FOUND`; `require('./server.js')` returning `{}` while starting the listener.
- Latency samples: 50 sequential and 50 concurrent `GET /` requests on loopback, reported in §5.4.5.
- Absence sweeps: text searches of the tracked files for `fs`, `process`, `timeout`, `catch`, `on('error'`, `clientError`, `password`, `secret`, `token`, `api_key`, `authorization`, `session` and `jwt`, all of which returned no match.

**Cross-referenced specification sections**

- §1.2 System Overview and §1.2.4 — corpus inventory, capability set and the embedded-document divergence this section's ADR-009 depends on.
- §2.4 Implementation Considerations and §2.4.6 — constraints, performance, scalability and the byte ledger used for the corpus figures.
- §3.2 Frameworks & Libraries and §3.5 Databases & Storage, §3.6 Development & Deployment — the stack, storage and deployment facts that decide TD-1, TD-5 and the run procedure.
- §4.4 State Management and §4.5 Error Handling — the process and connection state machines and the failure classification referenced rather than repeated in §5.2.8 and §5.4.3.
- §4.6 Required Diagrams and Detailed Feature Flows — the existing diagram inventory and conventions, which the diagrams in this section follow.


# 6. SYSTEM COMPONENTS DESIGN

## 6.1 Core Services Architecture

### 6.1.1 Applicability Determination and Service Topology

**Core Services Architecture is not applicable for this system.** The baseline defines no microservice, no distributed architecture and no separately deployable service component. Its entire serving surface is one CommonJS module executed as one process: `server.js` (14 lines, 342 bytes, sha256 `332fc2d0…acc2e0`) is the only tracked `.js` file in the tree, it contains exactly one `require(` — the core module `http` — and both manifests prove an empty dependency graph (`package.json` declares no `dependencies`; `package-lock.json` holds a single root entry under `""` with no `resolved` or `integrity` records).

The determination rests on four properties, each verifiable by reading the baseline:

| Property | Observation at `c82e433` | Consequence for service architecture |
|---|---|---|
| Deployable units | One, invoked as `node server.js`; no build output, no image, no manifest for an orchestrator | There is no unit to decompose, co-locate or scale independently |
| Network topology | One listening socket, bound only to loopback (`127.0.0.1:3000`), confirmed by a single `LISTEN` entry on `0100007F:0BB8` in `/proc/net/tcp` | No service mesh, no lateral traffic, no service-to-service edge can exist |
| Outbound dependencies | Zero: no `http.request`, `https`, `fetch`, `axios`, database driver, cache client or broker producer appears anywhere in the tracked text files | No dialogue, no gateway, no circuit breaker is meaningful |
| Distributed infrastructure | No `Dockerfile`, Compose file, Kubernetes manifest, Helm chart, Terraform, CI workflow, service registry, load balancer or supervisor configuration | Nothing exists that could schedule, discover, balance or restart an instance |

**Why the answer is "not applicable" rather than "not yet built".** A distributed architecture would require at least two deployable units that communicate over a network. Neither condition holds, and the repository's governing rule forecloses building toward one: `README.md` reads `test project for backprop integration. Do not touch!`. The single module is therefore the complete design, not a first increment of one — a conclusion shared with §5.1.1 and §3.6.3.

**In-process component boundaries are not service boundaries.** Six components are identified in §5.1.2 (C1 request handler, C2 bootstrap and readiness announcer, C3 runtime substrate, C4 package manifests, C5 committed corpus, C6 governance contract), but only C1–C3 execute, and all three live inside one process with no serialization boundary between them. They are module-level boundaries, so they inform module design (§5.2) rather than service topology.

**Service topology at the baseline.** The topology is a single node with no edges, which the table below records as counts so the absence is unambiguous:

| Topology element | Count | Detail |
|---|---|---|
| Deployable service units | 1 | `server.js`, executed directly by Node.js; no artefact to build |
| Inter-service edges (inbound) | 0 | The only inbound path is a same-host client hitting loopback |
| Inter-service edges (outbound) | 0 | No client socket is ever opened, so nothing downstream exists |

| Topology element | Count | Detail |
|---|---|---|
| Data stores, caches, queues | 0 | No persistence, no cache, no broker; the Git tree is a passive store read by external tooling |
| Startup contracts | 1 | A single stdout readiness line, `Server running at http://127.0.0.1:3000/` (`server.js` line 13) |
| Discovery records | 0 | The endpoint is two `const` declarations (`server.js` lines 3–4) |

**What would change the verdict.** Three conditions would, and none is met: binding to a routable interface (which would make the service remotely reachable and require balancing and, per §5.4.4, authentication); introducing an outbound dependency (which would create a call that could be retried, timed out or broken); or splitting the module into two deployable units. The off-baseline `origin/QA-26-aug-branch` variant replaces the core `http` module with `express@5.2.1` and adds a second route, `GET /good-evening`, but it remains one process on the same loopback port — routing, not service decomposition — and it is not the checked-out baseline (§3.2.4).

**How the remainder of this section is organised.** Because the areas the section must cover are microservice concerns, §6.1.2 to §6.1.4 document the single-service baseline against each of them, recording what exists, what does not, and what an operator must therefore supply. Absences are stated as findings with evidence rather than left implied, so a reader can distinguish "not needed" from "not implemented".


### 6.1.2 Service Components

#### 6.1.2.1 Service Boundary and Responsibilities

The single service unit is a stateless single-tier HTTP appliance. Its boundary is the loopback socket, and its responsibility is to answer every request with one fixed reply.

| Attribute | Specification | Evidence |
|---|---|---|
| Service identity | One deployable unit, `S1` — the greeting service; no name, version or identity is negotiated at runtime | `server.js`; `package.json` (`hello_world@1.0.0`, MIT, author `hxu`) |
| Owned contract | Any method and any path → `200`, `Content-Type: text/plain`, body `Hello, World!\n` (14 bytes) | `server.js` lines 7–9; measured `Content-Length: 14` |
| Lifecycle contract | One readiness line on stdout after a successful bind; exit `1` with a stack trace on a bind conflict | `server.js` lines 12–14; measured `EADDRINUSE`, exit `1` |
| State owned | None — no file, database, cache, session or counter | no `fs`, `process`, `Date` or timer reference in `server.js` |

Responsibility maps one-to-one onto the feature catalogue, which is why no service decomposition is latent in the feature set:

| Responsibility | Feature (§2.1) | Component (§5.1.2) |
|---|---|---|
| Produce the constant greeting for every request | F-001 | C1 request handler |
| Bind and hold the fixed loopback endpoint | F-002 | C2 bootstrap |
| Announce readiness once, on stdout | F-003 | C2 bootstrap and C3 substrate |
| Treat every method and path uniformly | F-004 | C1 request handler |

Supplying the corpus (F-005, F-006) and the manifests (F-007) is not a service responsibility: no code in the tree opens any of those files, so they belong to the fixture corpus consumed by external processes, not to the running service.

#### 6.1.2.2 Inter-Service Communication Patterns

There is no inter-service communication, inbound or outbound. A whole-tree search for `http.request`, `https`, `fetch`, `axios`, database drivers, WebSocket and message-broker clients returns zero matches, and `server.js` holds exactly one `require`, which is the core `http` module used to *listen*, not to call out. The four interactions that do exist are intra-process function calls, one runtime event dispatch, and one HTTP exchange at the boundary:

| Interaction | Mechanism | Synchrony | Serialization |
|---|---|---|---|
| Operator → bootstrap | Process execution; no argument or environment variable is read | Synchronous spawn | None |
| Bootstrap → substrate | `http.createServer(handler)` then `Server.listen(port, hostname, cb)` | Synchronous calls | None |
| Substrate → handler | `'request'` event delivered to the inline arrow function (`server.js` line 6) | Asynchronous dispatch, synchronous handler body | None — objects passed by reference |
| Handler → client | HTTP/1.1 over TCP on loopback | Request–response | HTTP text framing plus status line |

Two properties matter for a service architect. First, because the handler body performs no I/O and no `await`, each request completes inside one event-loop turn, so responses cannot interleave and no queue, worker pool or backpressure mechanism appears anywhere. Second, every pass between components is in-memory: there is no marshalling, schema, version negotiation or payload validation to design or govern.

**Service interaction diagram.** The diagram shows the whole interaction surface: one service unit containing three in-process components, two external actors, and the explicit statement that no inter-service edge exists.

```mermaid
flowchart LR
    subgraph OutsideBoundary["Actors outside the service boundary"]
        Client["Same-host HTTP client<br/>curl or test harness"]
        Operator["Operator or supervisor"]
    end

    subgraph ServiceUnit["S1 greeting service — one Node.js process"]
        Boot["Bootstrap<br/>server.js lines 3-4 and 12-14"]
        Handler["Request handler<br/>server.js lines 6-10"]
        Substrate["Runtime substrate<br/>node:http and node:net"]
        Boot -->|"createServer then listen"| Substrate
        Substrate -->|"request event"| Handler
        Handler -->|"status header and 14-byte body"| Substrate
    end

    Client -->|"HTTP/1.1 on 127.0.0.1:3000"| Substrate
    Substrate -->|"200 text/plain with 14 bytes"| Client
    Operator -->|"node server.js"| Boot
    Boot -.->|"one readiness line"| Operator
    Substrate -.->|"unhandled error event"| FatalExit["Process exit code 1"]

    NoEdges["No registry · no broker · no upstream service ·<br/>no data store · zero inter-service edges"]
    NoEdges -.->|"nothing to connect"| Substrate
```

#### 6.1.2.3 Service Discovery Mechanisms

No discovery mechanism of any kind exists, and none is needed while the endpoint is a compile-time constant. The endpoint is fixed by `hostname = '127.0.0.1'` (`server.js` line 3) and `port = 3000` (`server.js` line 4); the process reads no `argv`, no environment variable and no configuration file, which a grep for `process.env` across all tracked text files confirms.

| Discovery mechanism | Present | What substitutes for it |
|---|---|---|
| DNS or SRV record resolution | No | An IP literal, `127.0.0.1` |
| Service registry (Consul, Eureka, etcd, ZooKeeper) | No | Nothing — no such client or configuration exists |
| Environment or configuration file | No | Two `const` declarations in the module source |
| Client-side endpoint list or sidecar proxy | No | The caller hardcodes `127.0.0.1:3000` |

The practical consequence is a coupling that is explicit rather than hidden: producer and consumer agree on the literal, so a port change is a source-code change and a new commit, not a configuration rollout. That property is what makes the fixture reproducible across hosts (§3.6.1), and it is the reason no discovery layer was designed.

#### 6.1.2.4 Load Balancing Strategy

No load balancer exists at any layer, and the topology offers nothing to balance: one listener, one process, and a bind address that admits only same-host clients.

| Balancing layer | Present | Observed substitute |
|---|---|---|
| DNS round robin or global server load balancing | No | Nothing |
| L4/L7 balancer (nginx, HAProxy, Envoy, cloud ALB) | No | Zero matches for any of these across the tracked tree |
| Client-side balancing | No | Single hardcoded endpoint |
| Runtime clustering (`cluster`, `worker_threads`) | No | One process owns the port; neither module is required |
| Kernel accept queue behind one listener | Yes, implicitly | Node's default listen backlog, never configured in `server.js` |

Request distribution within the single instance is the event loop's job: accepted connections are multiplexed by Node, and because the handler never blocks, the queue rarely accumulates. Distribution across instances is not merely unconfigured but blocked — `Server.listen` is called without `reusePort`, and a second instance on the same address and port terminates with `Error: listen EADDRINUSE` plus exit code `1`, measured while the incumbent kept serving. Empirically the absence of balancing costs nothing: bursts of 100, 500 and 1,000 concurrent requests all returned `200`, so no request was ever shed by a saturated queue.

#### 6.1.2.5 Circuit Breaker Patterns

No circuit breaker exists, and a circuit breaker would have no subject. The pattern protects a caller from a failing callee by counting failures and short-circuiting calls; this service is only ever the callee, and it invokes nothing.

| Circuit-breaker element | Present | Where it would live | Evidence |
|---|---|---|---|
| Failure counter or threshold | No | Client or an outbound-call wrapper | no counter, no state in `server.js` |
| Open / half-open / closed states | No | The same wrapper | no state machine, no persistence |
| Timeout budget per call | No | Request-options or `AbortController` | no `timeout` reference in the tree |
| Fallback or degraded action | No | The same wrapper | no error branch in the handler |

The nearest analogue is at process granularity rather than call granularity: a bind conflict fails fast and irrecoverably (§5.4.3), and a client whose connection is refused by the loopback scope retries or gives up on its own. Any circuit breaking a consumer needs must therefore be implemented in that consumer, outside this repository.

#### 6.1.2.6 Retry and Fallback Mechanisms

The process implements neither: there is no loop, backoff, attempt counter, reconnection path, alternate port, alternate address, degraded-response branch or static-file fallback in `server.js`. The full failure classification and recovery procedures are in §4.5.3, §4.5.4 and §4.5.6; the service-level view is who owns each mechanism and why a retry is safe.

| Mechanism | In the service | Owner | Basis |
|---|---|---|---|
| Re-send a request after a dropped connection | Absent | Client | Safe: no state is written, so every method is effectively idempotent; 1,000 concurrent requests each returned the identical 14 bytes |
| Re-bind after a port conflict | Absent — `hostname` and `port` are `const` | Operator | Deterministic: success depends only on port availability |
| Fall back to another port or host | Absent | Operator, via a source change | No configuration input exists to change at run time |
| Degrade to an error page or reduced response | Absent | Nobody | No application-level error status is reachable |
| Restart after a crash | Absent | External supervisor, none configured | Requires the operator to re-run `node server.js` (§3.6.4) |

Retry safety is a direct consequence of statelessness rather than of any retry design: because responses are constant and nothing is persisted, replaying a request cannot duplicate an effect, and re-issuing it after any failure reproduces the same bytes.


### 6.1.3 Scalability Design

#### 6.1.3.1 Horizontal and Vertical Scaling Approach

Scaling is neither implemented nor required, but the two axes behave very differently and an operator needs to know which one is available.

**Horizontal scaling within a host is blocked by design.** The bind is a constant pair, `Server.listen` passes no `reusePort`, no `cluster` or `worker_threads` module is required anywhere, and a second instance on `127.0.0.1:3000` exits immediately with `EADDRINUSE`. Running two instances side by side on one host would require editing the source, which the `Do not touch!` rule in `README.md` forbids.

**Horizontal scaling across hosts is possible in principle and pointless in practice.** The service is stateless, owns no data and shares nothing, so replicas would be independent and identical; but each replica binds its own loopback interface, so no replica can serve another host's clients. Adding hosts therefore multiplies copies of the fixture rather than the capacity of an endpoint.

**Vertical scaling reaches one thread.** The JavaScript work runs on a single execution thread; the process carried 7 OS threads on the verification host (the main thread plus the libuv pool), and no additional core would be used by request handling. Enlarging the host improves only the runtime's background work and the operating system's scheduling headroom.

| Axis | Available | Mechanism | Binding constraint |
|---|---|---|---|
| Within-host horizontal | No | None | Fixed port; second bind exits `1` |
| Cross-host horizontal | In principle | Replicate the checkout on each host | Loopback bind means no shared endpoint or aggregation |
| Vertical (CPU) | Effectively no | None | One JavaScript execution thread |
| Vertical (memory) | Operator-level only | Host or `--max-old-space-size` at launch | Not expressible in the repository |

#### 6.1.3.2 Auto-Scaling Triggers and Rules

No auto-scaling exists, and none could be wired to the baseline without new instrumentation: there is no metrics endpoint, no health or readiness path, no orchestration manifest and no supervisor configuration (§5.4.1, §3.6.3).

| Trigger source an autoscaler would need | Present | Consequence |
|---|---|---|
| CPU or memory metrics exporter | No | No scaling signal of the standard kind |
| Health or readiness endpoint | No | Probes can only use `GET /` and interpret `200` as alive |
| Startup readiness signal | Yes, weakly | One stdout line, emitted once, after a successful bind |
| Image, manifest or replica count to change | No | No artefact to scale, no controller to act |

The only exploitable signal is that any request to `/` returns `200` continuously while the process lives, so a probe could establish liveness but not load. Because a second instance cannot bind the same port, a policy that reacted by starting another replica on the same host would convert a load event into an outage below `EADDRINUSE`.

#### 6.1.3.3 Resource Allocation Strategy

Nothing is allocated or tuned by the code. There is no environment variable read, no command-line argument parsed, no memory flag, no timeout setting and no concurrency limit, so every instance receives whatever the host and the Node.js defaults provide.

| Resource | Allocation mechanism | Observed at the baseline |
|---|---|---|
| CPU | Operating-system scheduler; one JavaScript thread | 7 OS threads in the process; request handling uses one |
| Memory | Node.js default heap; no limit expressed in the repository | RSS 47,756 kB after startup; 87,160 kB immediately after a 3,000-request burst, before garbage collection settled |
| Network port | Exclusive bind of `127.0.0.1:3000` | Exactly one `LISTEN` entry; a second bind fails |
| File descriptors | One listener plus one per open connection | Keep-alive connections stay open until the runtime's ~5 s idle timeout (`Keep-Alive: timeout=5`) |
| Disk and outbound network | Not used | No file is opened, no client socket is created |

The memory figure deserves a precise reading: RSS rose by roughly 39 MB across 3,000 requests with no collection period in between, which is expected of connection bookkeeping and per-request allocation under a burst rather than evidence of a leak. The important architectural fact is that the process fixes no ceiling and exposes no tuning surface, so memory behaviour is a property of the runtime, not of the design.

#### 6.1.3.4 Performance Optimization Techniques

Performance is a by-product of the design rather than of any optimisation pass, and the list of techniques present is short because the code is 14 lines.

| Technique | Present | Effect |
|---|---|---|
| Constant work per request, independent of method, path and body | Yes | No parsing, branching or buffering in application code |
| Zero I/O on the request path | Yes | No disk, DNS, database or downstream latency to absorb |
| Connection reuse through keep-alive | Yes, runtime default | Connection setup amortised across requests; idle socket reclaimed after ~5 s |
| Length-delimited response, no chunking | Yes, runtime | Single write of 14 bytes with a computed `Content-Length` |

| Technique | Present | Consequence of its absence |
|---|---|---|
| Compression | No | Irrelevant for a 14-byte payload |
| Cache headers or conditional requests | No | No `ETag`, `Cache-Control` or `Last-Modified` is emitted, so every response is full |
| HTTP/2 or TLS | No | One connection per request stream at HTTP/1.1 semantics; loopback means no handshake cost to remove |
| Clustering or worker threads | No | One core is used however many are available |
| Application-level caching or pooling | No | Nothing to cache; no outbound connection to pool |

Because the cost is constant, the meaningful property is determinism rather than throughput: measured sequential latency was 0.6 ms mean over 50 requests (§5.4.5), and a difference between two runs carries no information about correctness.

#### 6.1.3.5 Capacity Planning Guidelines

No capacity target is declared anywhere in the repository (§2.4.2, §5.4.5). The figures below were measured on the baseline and are offered as the planning basis, with the caveat that both client and server ran on the same host, so the load driver rather than the service bounds the throughput numbers.

| Measurement | Load | Result |
|---|---|---|
| Sequential `GET /` | 50 requests | 0.6 ms mean (0.3–4.4 ms), zero errors |
| Concurrent burst | 100 requests issued at once | All `200` in 42.6 ms (~2.3k responses/s) |
| Concurrent burst | 500 requests issued at once | All `200` in 92.1 ms (~5.4k responses/s) |
| Concurrent burst | 1,000 requests issued at once | All `200` in 82.4 ms (~12.1k responses/s) |

Planning rules that follow from the design and the measurements:

| Dimension | Guideline | Basis |
|---|---|---|
| Instances per host | Exactly one | Port exclusivity; a second bind exits `1` |
| Concurrent connections | Plan for the operating system's descriptor limit, not an application limit | No concurrency cap exists in code; 1,000 concurrent requests all succeeded |
| Expected latency | Sub-millisecond on loopback; treat multi-millisecond results as host or client effects | §5.4.5 measurements; constant work per request |
| Load generators | Run them as clients on the same host, never as a second server | The port is single-tenant |

Two further planning facts bound the system's growth. First, the fixture corpus is fixed at 11,680,037 bytes across 11 files (§2.4.6) and the `Do not touch!` rule forbids growth, so no storage or ingestion capacity needs planning. Second, the only capacity failure mode reachable in practice is a refused or reset connection — a saturated listen backlog, an exhausted descriptor table, or a client targeting a non-loopback address — because the handler itself cannot fail.

**Scalability architecture diagram.** The diagram records which scaling actions the baseline permits and where each is gated.

```mermaid
flowchart TD
    Load["Same-host client load<br/>up to 1,000 concurrent requests measured"] --> PortGate

    subgraph OneHost["One host — the only supported deployment"]
        PortGate{"127.0.0.1:3000 free?"}
        Instance["Single service instance<br/>one JavaScript execution thread"]
        Second["Second instance attempt"]
        Denied["EADDRINUSE<br/>exit code 1, no listener"]
        PortGate -->|"yes"| Instance
        PortGate -->|"no"| Denied
        Second --> PortGate
    end

    subgraph VerticalLevers["Vertical levers inside the code"]
        NoTuning["No environment variable, flag or heap limit<br/>nothing tunable per instance"]
        OneThread["One JavaScript thread regardless of core count"]
    end

    subgraph OtherHost["A second host — replication, not scaling"]
        Replica["Independent instance<br/>same constants, own loopback"]
    end

    Instance -->|"serves every request with 14 bytes"| Served["200 text/plain, constant latency"]
    Instance -.->|"no aggregation, no registry, no autoscaler"| Replica
    NoTuning -.-> Instance
    OneThread -.-> Instance
```


### 6.1.4 Resilience Patterns

#### 6.1.4.1 Fault Tolerance Mechanisms

The process tolerates no fault internally: it registers no `'error'` listener, no `'clientError'` listener, no `uncaughtException` handler and no `try` block, and it configures no header, request or keep-alive timeout. Resilience is therefore delivered by three structural properties rather than by fault-handling code.

| Property | Mechanism | Consequence |
|---|---|---|
| Failure containment | The listener is bound to `127.0.0.1`, so the blast radius is the host and no remote client can reach a faulted instance | Off-loopback connections are refused before the process is involved |
| Crash-only semantics | The process owns no state and opens no resource, so terminating and restarting is a complete recovery | A restart cannot lose data, only in-flight connections (§5.4.6) |
| No partial-failure mode | Zero outbound dependencies means no degraded dependency can exist | The service is either answering or not listening; there is nothing in between |

Two mechanisms are also absent in a way worth stating precisely: request timeouts, so a connection with a half-open header block was neither answered nor closed within a 75-second observation; and graceful shutdown, so `SIGTERM` releases the listening socket immediately and drops in-flight responses (measured: the `LISTEN` entry disappears at once and the process is gone 0.3 s later).

| Fault class | Detectable by | Tolerance mechanism | Recovery owner |
|---|---|---|---|
| Bind conflict at startup | Operator, from stderr | None — exits `1` | Operator frees the port and restarts |
| Killed or crashed process | Client, from a refused or reset connection | None in-process; statelessness makes restart total | Operator or external supervisor |
| Malformed request | Client, from `400` | Runtime answers; listener unaffected | Client corrects the request |
| Abandoned socket mid-response | Nobody | Runtime discards the write; nothing is logged | Client retries |
| Half-open header block | Nobody within 75 s | None — the connection is held | Operator terminates the process or peer |

#### 6.1.4.2 Disaster Recovery Procedures

There is no backup, replication, snapshot or restore routine in the repository. Recovery is architectural: the recoverable artefact is the Git tree at a known commit, and the service is restored by starting the process again — procedures already enumerated in §5.4.6 and §4.5.6 and summarised here at service level.

| Scenario | Procedure | Recovery point |
|---|---|---|
| Process dies or is killed | Run `node server.js` from the repository root | None lost — no state existed |
| Port `3000` occupied by another process | Identify and stop the holder, then restart | None lost; readiness line re-appears |
| Host unavailable | Provision a host, check out `c82e433`, start the process | The commit is the recovery point |
| Working tree modified locally | `git checkout -- .` at `c82e433`, then restart | Byte-exact corpus restored from the remote |
| Restart under load | Accept the loss of in-flight connections, restart, re-issue requests | Requests replay identically because responses are constant |

The recovery time objective is the time to launch the runtime — the readiness line follows a successful bind within roughly a second on the verification host — and the recovery point objective is the commit itself. What the system cannot do is recover unattended: with no supervisor, no restart policy and no health endpoint, continuity depends entirely on the operator or on tooling outside the repository.

#### 6.1.4.3 Data Redundancy Approach

No redundancy mechanism exists because no runtime data exists. The process holds three values in memory — two endpoint constants and the payload literal — and writes nothing, so there is no dataset to replicate, partition, snapshot or reconcile.

| Data class | Redundancy mechanism | Loss exposure |
|---|---|---|
| Request-scoped state | None, because none is created | Zero — nothing to lose |
| Configuration | Constants compiled into `server.js`, versioned in Git | Zero beyond the commit itself |
| Fixture corpus (11 files, 11,680,037 bytes) | Copies of the Git repository, including the remote `origin` | Loss of an un-pushed local modification only |
| Derived or cached data | None exists — no cache layer, no index | Zero |

The absence of a store also removes the usual failure modes: there is no replica lag, no split-brain, no failover promotion and no restore verification to design. Redundancy in this system is entirely a repository concern — `sha256sum` against recorded digests makes divergence from `c82e433` detectable (§2.4.5), and the remote is the only copy that survives loss of the host.

#### 6.1.4.4 Failover Configurations

No failover configuration exists at any layer: no standby instance, no virtual IP, no health-checked target pool, no passive replica and no supervised restart. The topology makes some of these impossible rather than merely absent — a hot standby on the same host cannot be pre-started, because the second bind fails.

| Failover element | Present | Evidence | Consequence |
|---|---|---|---|
| Standby instance on the same host | No | Second bind raises `EADDRINUSE`, exit `1` | Failover cannot be prepared locally |
| Health-checked pool or virtual endpoint | No | No balancer, no probe path | No automated traffic shift exists |
| Supervisor with restart policy | No | No systemd unit, PM2 ecosystem file or equivalent | Restart is a manual action |
| Cross-host promotion | No | No DNS record, no discovery, no configuration to repoint | Operator must provision and start manually |

#### 6.1.4.5 Service Degradation Policies

The service has no degraded mode. It either answers with the constant `200` and 14 bytes, or it is not listening; there is no `503`, no `429`, no `Retry-After`, no rate limit, no load shedding, no read-only mode, no reduced-content variant and no queue that could absorb excess.

| Degradation mechanism | Present | What happens instead |
|---|---|---|
| Application error response (`5xx`) | No | No application-level error status is reachable |
| Rate limiting or admission control | No | A local client may issue requests as fast as the host allows |
| Feature toggle or reduced response | No | One response path, one payload |
| Graceful shutdown with drain | No | `SIGTERM` releases the socket at once; in-flight responses are lost |
| Queueing or backpressure | No | Excess connections wait in the runtime's accept queue or are refused |

An operator therefore observes exactly four service states, and each maps to a distinct client-visible behaviour:

| State | Client-visible behaviour | Detection |
|---|---|---|
| Serving | `200`, `text/plain`, 14 bytes, keep-alive established | Any request succeeds |
| Startup failed | Connection refused; process gone | Exit code `1` with `EADDRINUSE` trace |
| Killed mid-request | Connection reset | Client error on the socket |
| Bound but holding a half-open peer | Other requests still served; one socket never answered | No server-side signal exists |

**Resilience pattern diagram.** The diagram shows each fault domain, the outcome the service exhibits, and that every recovery action lives outside the process.

```mermaid
flowchart TD
    subgraph FaultDomains["Fault domains reachable at the baseline"]
        BindFault["Bind fault<br/>port 3000 already held"]
        KillFault["Process kill<br/>SIGTERM, SIGINT or crash"]
        ClientFault["Client fault<br/>malformed request or CONNECT"]
        HostFault["Host fault<br/>machine unavailable"]
    end

    subgraph ServiceOutcomes["Outcome the service exhibits"]
        OutBind["Unhandled error event<br/>stack trace, exit code 1"]
        OutKill["Listening socket released at once<br/>in-flight responses lost"]
        OutClient["Runtime answers 400 or closes<br/>listener keeps serving"]
        OutHost["Endpoint gone<br/>no standby and no virtual address"]
    end

    subgraph ExternalRecovery["Recovery — entirely outside the process"]
        RecBind["Operator frees port 3000<br/>then restarts"]
        RecKill["Operator or supervisor<br/>restarts the process"]
        RecClient["Client corrects and resends<br/>safe because no state is written"]
        RecHost["Provision host, checkout c82e433,<br/>start the process"]
    end

    BindFault --> OutBind --> RecBind
    KillFault --> OutKill --> RecKill
    ClientFault --> OutClient --> RecClient
    HostFault --> OutHost --> RecHost
    RecBind --> Restored["Service restored with identical bytes<br/>no state to reconcile"]
    RecKill --> Restored
    RecClient --> Restored
    RecHost --> Restored
    NoPatterns["No circuit breaker · no retry loop · no standby · no health probe · no drain"]
```


### 6.1.5 References

- `server.js` — the only tracked `.js` file (14 lines, 342 bytes, sha256 `332fc2d0…acc2e0`): the single `require('http')` on line 1, the endpoint constants on lines 3–4, the uniform handler on lines 6–10, and the `listen` call with its readiness line on lines 12–14 established the whole service surface, the absence of routing, state, error listeners, timeouts and clustering.
- `package.json` — `hello_world@1.0.0`, MIT, author `hxu`, `main: "index.js"` (absent), placeholder `scripts.test`; established the empty dependency graph and the absence of `engines`, `start` and any build script.
- `package-lock.json` — `lockfileVersion` 3 with a single root entry under `""` and no `resolved` or `integrity` records; confirmed that nothing is installed or resolved at run time.
- `README.md` — the two-line governance rule `test project for backprop integration. Do not touch!`; established that the single module is the complete design rather than an increment, and that a port change would require a source change.
- `industry.csv`, `100Pages.pdf`, `demo.jpg`, `sample.doc` — inspected directly (43-row `Industry` taxonomy, PDF, JPEG and OLE2 fixtures); established that all four are corpus assets with zero references from any code file, so none is a service dependency or data store.
- `LoginTest.java` — `package com.blitzyTest` with a non-compiling `main` body; confirmed there is no Java component or second deployable unit in the tree.
- `test.py.txt`, `test.txt.txt` — zero-byte placeholders; confirmed no additional executable content.
- Repository root (path `""`) — the folder itself: 11 tracked files, zero sub-directories, no `Dockerfile`, Compose file, Kubernetes manifest, Helm chart, Terraform, CI workflow, supervisor configuration or environment file; this is the evidence for §6.1.1's not-applicable determination.
- `/proc/net/tcp` (verification host) — the single `LISTEN` entry on `0100007F:0BB8` established the loopback-only bind and the one-listener topology.
- `/proc/<pid>/status` (verification host) — RSS 47,756 kB at startup and 87,160 kB after a 3,000-request burst, with 7 OS threads; supplied the resource-allocation figures in §6.1.3.3.

No external web sources were consulted for this section; every statement derives from the tracked files above or from measurements taken against the checked-out baseline. Cross-referenced specification sections: §2.1 (feature IDs F-001–F-007), §2.4 (constraints, byte ledger, digests), §3.2.4 (core-`http`-only stack and the off-baseline Express variant), §3.6 (run and deployment procedure, no containerisation), §4.5 (error classes, retry and fallback analysis, recovery procedures), §5.1 (architecture style, components C1–C6, external integration points), §5.4 (cross-cutting concerns, performance measurements, disaster recovery).


## 6.2 Database Design

### 6.2.1 Applicability Determination and Evidence Basis

**Database Design is not applicable to this system.** The baseline at commit `c82e433` contains no database, no database driver, no ORM, no schema, no migration, no connection string, no cache and no cache client. Every response is composed from three module-level constants in `server.js` — `hostname = '127.0.0.1'` (line 3), `port = 3000` (line 4) and the payload literal `'Hello, World!\n'` (line 9) — and the process opens no file, writes no record and reads nothing but the bytes of the request it discards. Verified at runtime: the reply is exactly `HTTP/1.1 200 OK`, `Content-Type: text/plain`, `Content-Length: 14`, with no `Set-Cookie`, no `ETag`, no `Cache-Control` and no `Last-Modified` header, and `POST /anything` carrying a JSON body is answered with the same `200` as `GET /`.

**Determination basis.** Four questions decide whether a section on database design can describe anything, and each is answered by reading the tree.

| Question | Finding at `c82e433` | Evidence |
|---|---|---|
| Is there a data store? | No. No database server, embedded engine, file-backed store or in-memory store is defined, referenced or configured | `server.js` line 1 requires only `http`; `package.json` declares no `dependencies`; `package-lock.json` holds one root entry under `""` with no `resolved` or `integrity` record |
| Is there a data-access layer? | No. The handler never reads `req`, never awaits anything and performs no I/O | `server.js` lines 6-10 consist of three statements: assign status, set one header, end the response |
| Is there a schema, model or migration artefact? | No. No `.sql`, `.prisma`, seed, migration, entity, repository or model file exists on any of the eight local and remote refs | whole-tree and per-ref sweeps for `sql`, `migrat`, `schema`, `seed`, `entity`, `model`, `repository`, `prisma`, `knex` |
| Is there configuration that could name a store? | No. No `.env`, config file, `process.env` read, CLI argument or credential of any kind | tree sweep; `server.js` reads no such source |

**Capability sweep by persistence layer.** Each layer a database design would describe was searched for explicitly, across every tracked file including the JSON, CSV and data files, so the result reflects absence rather than an unfound name.

| Layer | What would evidence it | Present | Evidence |
|---|---|---|---|
| Relational engine | Driver (`pg`, `mysql2`, `better-sqlite3`), DDL, connection string | No | zero matches across all tracked text files |
| Document or key-value store | `mongo`, `redis`, `memcached` client or URI | No | zero matches |
| ORM or query builder | `sequelize`, `typeorm`, `prisma`, `knex`, `mongoose` | No | zero matches; no dependency in either manifest |
| File or object storage | `fs`, `readFile`, `writeFile`, `createReadStream`, bucket SDK | No | zero matches; `server.js` uses the `http` core module only |
| Caching | In-process cache, HTTP cache headers, CDN or proxy configuration | No | no cache directive in source; headers verified absent at runtime |
| Wire-level persistence | Session store, cookie, `Authorization` handling | No | `req` never read; zero `Set-Cookie` headers observed |

**Why "not applicable" rather than "not built yet".** The absence is a design decision the repository states and defends, not an unfinished increment. `README.md` reads `test project for backprop integration. Do not touch!`, which makes byte-stable behaviour the deliverable; the branch carries a single commit, `c82e433 Add files via upload`, so no iteration toward a data layer appears in its history; and the off-baseline `origin/QA-26-aug-branch` variant, which does diverge from `main`, replaces the core `http` module with `express@5.2.1` and adds a route — still with no persistent store and no database dependency. Statelessness is also what makes the fixture safe to re-run: because nothing is written, any request can be replayed without duplicating an effect, a property §6.1.2.6 records at service level.

**Corroboration and one recorded conflict.** The repository's own reference document, `100Pages.pdf` (1080 pages, produced for the different project identifier `existing_project_2810_lakshya_ADO_1`, dated 2025-10-29), agrees on the central point: its §3.6.1 is titled "Data Persistence Strategy" and states `Status: NO database integration - Stateless architecture`, and §3.6.2 excludes PostgreSQL, MySQL, SQLite, SQL Server, MongoDB, Redis, Cassandra, Neo4j and the corresponding ORMs and drivers with the rationale that a static response requires no data retrieval and a connection would add latency to a sub-millisecond reply. The same document, however, describes a `/health` endpoint, request IDs, `405` responses for invalid methods and helmet-style security headers, none of which exist in `server.js` at HEAD, where every method receives `200` from one fixed header set. Both positions are recorded here: the persistence determination is consistent between document and code, while the document's richer target architecture is not implemented and is not treated in this section as evidence of current behaviour (also recorded in §1.2.4, §3.2.4 and §5.1.1).

**Organisation of the remainder.** Because no schema exists to describe, §6.2.2 to §6.2.5 record each area this section must cover as a finding with its evidence, name the nearest analogue where one exists, and state what an operator must supply instead. §6.2.6 presents the three required diagrams, each drawn to show the absence explicitly rather than being omitted.


### 6.2.2 Schema Design

No schema exists, so nothing can be normalised, keyed, indexed, partitioned or replicated. This sub-section records the schema-level findings area by area, documents the only structured dataset in the repository at file level, and states the constraints that do operate — all of which live in source code and in the governance rule rather than in a database.

#### 6.2.2.1 Entity Relationships and Data Models

**Entity inventory: empty.** A schema design would begin with the entities a system persists. This system persists none, and the survey below is exhaustive over all 11 tracked files rather than a sample.

| Entity candidate | Attributes defined | Relationships | Evidence |
|---|---|---|---|
| Domain entity of any kind | None — no user, account, session, order or record type appears in the tree | None | no model, entity, schema or migration file; no DDL text in any tracked file |
| Persistent runtime state | None — the process holds three constants and nothing else | None | `server.js` lines 3, 4, 9; no `fs`, no `process.env`, no mutable module state |
| Telemetry or log record | None persisted — one readiness line is written to stdout and never stored | None | `server.js` lines 12-14; no logging library |
| Request or response record | None retained — the request object is never read and the reply is a literal | None | `server.js` line 6 handler signature takes `req` and never references it |

**The data model the process actually holds.** The complete in-memory model is three bindings, declared `const`, with process lifetime and no mutation path. It is worth stating precisely because it is the whole of the system's state.

| Binding | Type | Lifetime | Source |
|---|---|---|---|
| `hostname` | `string`, value `'127.0.0.1'` | Module load to process exit | `server.js` line 3 |
| `port` | `number`, value `3000` | Module load to process exit | `server.js` line 4 |
| Payload literal | `string`, `'Hello, World!\n'`, 14 bytes as sent | Re-created per response from a source literal | `server.js` line 9 |

**The only structured dataset, at file level.** `industry.csv` is the single tabular artefact among the 11 tracked files: 749 bytes, 44 lines, one header cell and 43 data rows. It is an inert taxonomy — no code in the tree opens it, so its "schema" is a property of the file, not of the application.

| Column | Inferred type | Rows | Constraints |
|---|---|---|---|
| `Industry` | Text (ASCII) | 43 data rows plus one header row | None declared: no delimiter beyond the newline, no quoting, no null marker, no uniqueness rule, no key |

Its values run from `Accounting/Finance` through `Technology` to `Other`, alphabetically ordered with `Other` last; the file declares no identifier column, so no row could serve as a join key even if a consumer wanted one.

**No relationships exist anywhere.** `industry.csv` has one column and therefore no foreign-key target. `demo.jpg` (2,123,398 bytes, JPEG with an EXIF segment) and `sample.doc` (98,304 bytes, an OLE2 compound document holding an IEEE conference-paper template) are opaque binaries. `100Pages.pdf` is a 1080-page specification for a different project identifier. `test.py.txt` and `test.txt.txt` are zero-byte. `LoginTest.java` declares `package com.blitzyTest` and cannot compile, because line 7 is the bare identifier `Web`. No file references another, and no shared identifier spans two files, so the entity-relationship model is a set of unconnected artefacts with zero edges. Diagram 1 in §6.2.6 renders that finding.

#### 6.2.2.2 Indexing Strategy, Constraints and Partitioning

**Index inventory: empty.** Every index class a relational or document store offers was considered, and none is present because there is no collection or table to carry one.

| Index class | Present | Why it cannot exist here |
|---|---|---|
| Primary-key or unique B-tree | No | No table; the only structured file has no key column |
| Secondary or composite index | No | No query, therefore no query predicate to accelerate |
| Full-text or inverted index | No | No searchable content; `industry.csv` is read by external tools at most |
| Hash, GIN, GiST, partial or covering index | No | No engine, no planner, no statistics catalogue |
| Materialised view or summary table | No | No base relation to derive one from |

**Constraint inventory: empty at the database level.** The prompt requires all constraints to be documented, and the honest inventory is a null one. No `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK` or `DEFAULT` clause exists in the repository; the searches for DDL keywords (`CREATE TABLE`, `ALTER TABLE`, `CREATE INDEX`, `INSERT INTO`) return no application matches, the only bytes that resembled them being inside the binary fixtures, and `sample.doc` was parsed and confirmed to contain no SQL at all.

**The constraints that do exist operate outside a database.** These are the system's real integrity rules, and each is enforced by the runtime, the kernel or the governance rule rather than by a constraint engine.

| Constraint | Enforced by | Failure mode if violated | Evidence |
|---|---|---|---|
| Response body is exactly 14 bytes | Application source: one literal `'Hello, World!\n'` | Downstream assertions fail; `Content-Length` changes | `server.js` line 9; measured `Content-Length: 14` |
| Content type is `text/plain` | Application source: one `setHeader` call | Consumer parses the reply as the wrong type | `server.js` line 8 |
| Exactly one listener per host | Kernel: exclusive bind on `127.0.0.1:3000` | Second bind raises `EADDRINUSE` and exits `1` | `server.js` line 12; measured |
| Zero external dependencies | Manifest: no `dependencies` key; lockfile with one root entry | An install step and transitive drift appear | `package.json`; `package-lock.json` |
| Corpus is byte-immutable | Governance: `README.md` reads `Do not touch!` | Cross-run comparison becomes meaningless | `README.md` |
| Corpus content is pinned | Version control: commit `c82e433` | A later commit silently changes the fixture | `git log` on `main` |

**Partitioning approach: none.** There is no range, list, hash or composite partitioning, no sharding key, no time-based table rotation and no horizontal split, because there is no table. The only partitioning in the system is structural: the corpus is divided across 11 files in 9 formats, and that division is a property of the fixture, not of a storage engine. The two binary artefacts account for 11,579,943 of the 11,680,037 tracked bytes, which is the sole respect in which "data volume" is distributed unevenly — a fact relevant to consumers that must stream rather than buffer those files, recorded in §2.4.6.

Consequently no partition pruning, statistics collection, vacuum, analyse or reorganisation routine exists, and no operator task in §3.6 depends on one.

#### 6.2.2.3 Replication Configuration and Backup Architecture

**Replication configuration: none.** There is no primary, replica, standby, read replica, logical or physical replication slot, synchronous-commit setting, quorum, multi-zone deployment or failover target. The mechanism is unnecessary rather than merely absent: the process writes nothing, so there is no change stream to ship.

| Replication element | Present | Consequence |
|---|---|---|
| Primary/replica topology | No | No replica lag, no lag-based routing, no promotion event |
| Synchronous or asynchronous mode | No | No durability trade-off to configure |
| Read replicas for query offload | No | Nothing to offload; every response is a literal |
| Multi-zone or multi-region copy | No | The endpoint is a loopback address, so no remote instance is reachable |
| Conflict resolution or last-writer-wins | No | No concurrent writer exists |

**Backup architecture: none for runtime data, and Git history for everything else.** The only recoverable artefact is the repository itself. A backup of a stateless process would capture nothing that the three source constants do not already contain, so the recovery point is the commit and the recovery time is the time to launch the runtime.

| Data class | Replication | Backup mechanism | Loss exposure |
|---|---|---|---|
| Runtime state (three constants) | Not needed — reproduced from source on every start | The source file in Git | Zero beyond the commit |
| Fixture corpus (11 files, 11,680,037 bytes) | Copies of the clone, including the remote `origin` | Git commit `c82e433` and any clone of it | Only an un-pushed local modification, detectable by digest comparison |
| Logs (one readiness line) | None | None — stdout is not captured by the process | The line is regenerated on every start |
| Caches, sessions, queues | Do not exist | Not applicable | Zero |

**Fault tolerance model.** The architecture is crash-only: terminating the process and starting it again restores the exact previous behaviour, because no state survives a restart and none is required to. A backup-and-restore drill therefore reduces to `git checkout` followed by `node server.js`, and the failure classes an operator can meet — a bind conflict, a killed process, a lost host — are enumerated with their recovery procedures in §4.5.6, §5.4.6 and §6.1.4.2. Diagram 3 in §6.2.6 shows the topology, including the explicit statement that no runtime data is replicated.


### 6.2.3 Data Management

Data management for this system resolves to version control, because version control is the only mechanism that stores, versions or retrieves anything. The runtime manages no data; the repository manages the fixture.

#### 6.2.3.1 Migration Procedures and Versioning Strategy

**No migration procedure exists.** There is no migration tool, no `migrate` script, no ordered migration directory, no `up`/`down` pair, no baseline script, no seed script and no schema snapshot to diff against.

| Migration artefact | Present | What serves in its place |
|---|---|---|
| Migration framework or CLI | No | Nothing; no dependency and no script exists |
| Versioned migration files | No | No `.sql` or equivalent file on any of the eight refs |
| Schema snapshot or baseline | No | No schema to snapshot |
| Seed or fixture-loader script | No | `industry.csv` is data for external readers, never loaded |
| Rollback procedure | No | `git revert` of the commit that changed `server.js` |
| Data backfill routine | No | No data to backfill |

**Versioning is commit-based and whole-tree.** The unit of change is the Git commit; the granularity is the entire working tree, so a source edit, a fixture edit and a manifest edit are versioned together and atomically.

| Versioned unit | Mechanism | Granularity | Evidence |
|---|---|---|---|
| Repository content | Git commit; `c82e433` is the pinned baseline on `main` | Whole tree, all 11 files | `git log` on `main` |
| Package identity | `name: hello_world`, `version: 1.0.0`, `license: MIT` | Manifest declaration only | `package.json`; `package-lock.json` |
| Dependency graph | `lockfileVersion: 3`, one root entry, no `resolved` or `integrity` record | Empty graph | `package-lock.json` |
| Drift detection | Digest comparison of the tracked files against the recorded digests | One file at a time | §2.4.5 |

Two properties of that strategy matter operationally. First, because package version `1.0.0` is a manifest label rather than a released artefact — `main` names `index.js`, a file absent from the tree, so package-root resolution fails — the version number carries no compatibility contract and no consumer resolves it. Second, because nothing is persisted, there is no expand-and-contract sequence, no online migration window, no dual-write period and no backward-compatibility constraint to design; a change to the greeting or to a header is a single commit whose effect is immediate at the next process start. That is also why the `Do not touch!` rule in `README.md` functions as this system's change-control policy: it forbids the class of change a migration step would normally manage.

#### 6.2.3.2 Archival Policies and Corpus Immutability

**No archival mechanism exists.** There is no time-to-live, no expiry sweep, no purge job, no cold or infrequent-access tier, no compressed archive, no compaction and no scheduled task of any kind — the process owns no timer, the repository contains no workflow file, and no external job is configured.

| Data class | Retention rule | Archive tier | Owner |
|---|---|---|---|
| Request and response content | Not retained at all; the reply exists only while it is written to the socket | None | The process, implicitly |
| Runtime state | Retained for process lifetime, then discarded at exit | None | Node.js runtime |
| Fixture corpus (11 files) | Retained indefinitely and immutably, per the governance rule | Git history and clones; no tiering | Repository maintainers |
| Logs | The single readiness line is emitted once and not stored by the process | None; a shell may redirect it | Operator |

**Immutability is the operative policy.** Where an archival policy would normally decide what to delete and when, this system's policy decides what may not change at all: `README.md` states `test project for backprop integration. Do not touch!`, and each tracked file's digest is the check that the rule held (§2.4.5). Nothing prunes the corpus — the tree has shrunk to zero-size only in the two placeholder files, which were committed empty in the first place — and the second, larger artefact set (the binary fixtures) is retained solely so that consumers can stream and diff it between runs.

The practical consequence is that archival risk runs in the opposite direction from a normal system: the danger is not that data expires before it is needed, but that a well-intentioned edit removes the stability that makes the fixture useful. A consumer that needs historical comparison therefore keeps its own result set, because the system retains no history of what it served.

#### 6.2.3.3 Data Storage, Retrieval and Caching Mechanisms

**Storage.** Three layers actually store something, and only one of them belongs to the running process.

| Layer | What it stores | Persistence | Evidence |
|---|---|---|---|
| Process memory | Two endpoint constants and a payload literal | Lost at exit | `server.js` lines 3, 4, 9 |
| Git object store | Every committed version of the 11 files, zlib-compressed; the `.git` directory occupies 11 MB | Durable until history is rewritten | `git ls-files`; `.git` size |
| Working tree | The 11 files as materialised on disk, 11,680,037 bytes | Durable until modified | `du -cb` over `git ls-files` |
| Kernel socket buffers | Response bytes in flight | Transient, microseconds | measured 14-byte reply |

**Retrieval.** The single runtime retrieval path is a write, not a read: Node serialises the status line and the one application header, adds `Date`, `Connection`, `Keep-Alive` and `Content-Length`, and flushes 14 bytes to the loopback socket. No read path exists in application code — no file open, no query, no cache lookup, no outbound request. The corpus retrieval path is entirely external: an analysis or ingestion process opens the working tree, streams `demo.jpg` and `100Pages.pdf` (11,579,943 of the 11,680,037 bytes, hence the streaming requirement in §2.4.6), parses `industry.csv` and the manifests, and diffs the result against a previous run. `server.js` takes no part in it, and `LoginTest.java` cannot run at all.

**Caching: no layer exists.** Each caching mechanism was checked individually rather than assumed absent.

| Caching mechanism | Present | Observed substitute or consequence |
|---|---|---|
| HTTP cacheability headers | No | No `ETag`, `Cache-Control`, `Last-Modified` or `Expires` is emitted; verified on the wire |
| Conditional-request handling | No | `req` is never read, so `If-None-Match` and `If-Modified-Since` cannot produce a `304`; the full 14 bytes are returned every time |
| In-process memoisation or store | No | The payload is a source literal, so there is nothing to memoise |
| Shared cache (Redis, Memcached) | No | No client, no dependency, no configuration |
| Reverse proxy or CDN cache | No | No proxy, gateway or CDN is configured or reachable behind a loopback bind |
| Connection reuse | Yes, by runtime default | Keep-alive with `timeout=5` amortises TCP setup; this is connection reuse, not content caching |

The off-baseline `origin/QA-26-aug-branch` variant confirms the same intent from another direction: it replaces the core module with Express and explicitly deletes the `if-none-match` header inside its handler so that Express cannot downgrade the reply to a bodyless `304`. Even where a framework supplies conditional caching, the project removes it, and the checked-out baseline needs no such guard because it never inspects the request. The storage-and-retrieval path, with its terminating "no persistence" state, is drawn as Diagram 2 in §6.2.6.


### 6.2.4 Compliance Considerations

Compliance obligations in this system attach to the repository rather than to stored records, because the runtime retains nothing. The findings below state each control, the mechanism that provides it — usually the operating system or Git — and the gap an adopter must close if the fixture is ever repurposed.

#### 6.2.4.1 Retention, Backup and Fault Tolerance Policies

**Retention.** No retention schedule is required for runtime data, since no record survives the response. The obligations that remain concern the fixture corpus and the evidence a consumer keeps of its own runs.

| Obligation | Source of the requirement | Implementation | Evidence |
|---|---|---|---|
| Retain no request or response data | No data-store exists; retention would imply a violation of the stateless design | Nothing is written; the reply terminates at the socket | `server.js` lines 6-10 |
| Retain the corpus unchanged | Governance rule `Do not touch!` in `README.md` | Commit pinning at `c82e433` plus digest comparison | `README.md`; §2.4.5 |
| Retain an audit history of changes | None stated in the repository | Git history; the branch carries one commit, so history is shallow by design | `git log` |
| Retain run evidence for comparison | Consumer's own requirement, not the system's | The consumer stores its results; the system keeps no log of what it served | no logging beyond one startup line |

**Backup policy.** No backup job, snapshot schedule, retention window or restore test exists, and the absence is proportionate: backing up a stateless process would capture three constants that the source already holds. The recovery point is the commit; the recovery time is the interval needed to launch the runtime.

| Scenario | Recovery point objective | Recovery time objective | Mechanism |
|---|---|---|---|
| Process killed or crashed | Zero — no state existed | Time to run `node server.js`, roughly a second to the readiness line | Operator restart |
| Port conflict at startup | Zero | Time to identify and stop the holding process, then restart | Operator; `EADDRINUSE` is fatal |
| Local edit corrupts the tree | The last commit, `c82e433` | Time to `git checkout -- .` and restart | Git remote `origin` |
| Host lost | The commit held on `origin` | Time to provision a host, clone, and start | Git remote `origin` |

**Fault tolerance policy.** Tolerance is delivered by structure rather than by redundancy: the process owns no resource that a fault could corrupt, so restart is a complete recovery. Three structural properties provide it, and three operational gaps remain open.

| Property or gap | Detail | Evidence |
|---|---|---|
| Containment | The listener binds `127.0.0.1`, so a faulted instance is unreachable from any other host | `server.js` lines 3, 12 |
| Crash-only recovery | No state, no open handle and no in-flight transaction survive a restart, so nothing needs reconciling | `server.js`; no `fs`, no database |
| No partial failure | Zero outbound dependencies means no degraded third party can exist | empty dependency graph in both manifests |
| No `'error'` listener | A bind conflict is fatal with a stack trace, which also discloses local paths — a disclosure risk in shared logs | `server.js` lines 12-14; measured exit `1` |
| No graceful shutdown | `SIGTERM` releases the socket at once and drops in-flight responses | §4.5.6; §6.1.4.1 |
| No supervisor | Nothing restarts the process automatically; continuity depends on tooling outside the repository | no unit file, Compose file or CI workflow in the tree |

#### 6.2.4.2 Privacy Controls, Audit Mechanisms and Access Controls

**Privacy controls.** The system collects, processes and stores no personal data, so the controls that would normally accompany a database are satisfied by the absence of a database — a position the reference document states in the same terms, listing `No PII Collected`, `No Cookies`, `No Sessions` and `No Data Retention` under its GDPR section.

| Privacy control | Status | Evidence |
|---|---|---|
| Personal data collected | None — the request object is never read, so no header, body, query or address is inspected | `server.js` line 6 handler signature; `req` unused |
| Cookies or session identifiers issued | None — zero `Set-Cookie` headers observed | verified on the wire |
| Client identifiers or IP addresses logged | None — the single log statement prints only the endpoint constants | `server.js` line 13 |
| Data-subject request handling (access, erasure) | Not applicable — there is no record to return or erase | no store exists |

One qualification belongs here rather than in a footnote: the repository itself contains a 2,123,398-byte JPEG fixture (`demo.jpg`) and a 98,304-byte Word document (`sample.doc`) whose contents the runtime never opens. If the fixture corpus ever contains personal data, its protection depends entirely on access to the clone, not on anything the application does. That boundary is where privacy work would belong if the repository were repurposed.

**Audit mechanisms.** There is no audit trail. Nothing records who called, when, from where, with which method or path, or what was returned; the response carries a `Date` header but no log of the response is kept, and the only application output is one line written once at startup, `Server running at http://127.0.0.1:3000/`. Because the bind is loopback-only, no proxy, gateway or edge log naturally exists either, so accountability for access must be supplied by the host — process accounting, a local proxy, packet capture or shell redirection of stdout. Any requirement for request-level audit evidence is therefore unmet by the system and cannot be met by configuring it.

**Access controls.** Three domains carry every access decision, and none of them is application-level.

| Domain | Control present | Gap |
|---|---|---|
| Network reachability | Bind to `127.0.0.1` restricts the listener to same-host clients | Any local user who can open a socket can read the reply; no port-level restriction per user |
| Identity and authorization | None — no authentication, no roles, no token, no `Authorization` handling | Any caller receives the same `200`; no tenancy or per-caller policy exists |
| Corpus confidentiality | Filesystem permissions on the clone and credentials on the Git remote | Not expressed in the repository; depends on the host and remote configuration |
| Transport | None — plaintext HTTP over loopback; no TLS, no certificate | Irrelevant on loopback, disqualifying if the bind address were ever changed |

**Encryption at rest** has no subject because nothing is stored, and **encryption in transit** has no exposure while the bind remains loopback: the bytes never leave the host's loopback interface. Both statements are conditional on the bind address, which is a `const` in `server.js` line 3 — so the security posture cannot be weakened by configuration, only by a source change and a commit. Compliance frameworks named in the reference document — SOC 2, HIPAA, PCI-DSS — are recorded there as out of scope, and the same conclusion follows from the code: a system with no records, no identity and no transport protection cannot evidence controls over records it does not hold.


### 6.2.5 Performance Optimization

Performance here is a property of constant work per request, not of tuning. The optimisations a database design contributes — index selection, plan stability, pool sizing, cache hit ratio, batch commit size — have no subject, and the measurements that characterise the system are therefore latency and determinism rather than throughput per store.

#### 6.2.5.1 Query Optimization Patterns and Data Access Cost

**No query exists to optimise.** There is no statement, no plan, no index access path, no join, no sort, no aggregation, no pagination and no prepared statement anywhere in the tree, so the pattern catalogue below records each technique as not applicable with the reason it cannot apply.

| Optimisation pattern | Applicable | Reason |
|---|---|---|
| Index selection or covering index | No | No table and no predicate |
| Plan caching or hinting | No | No planner, no statistics |
| Join elimination or N+1 avoidance | No | No relation, no cardinality |
| Result-set paging or cursor use | No | One 14-byte constant |
| Prepared statements or parameter binding | No | No dynamic value enters the response |
| Read-model denormalisation | No | Nothing is read |

**The data access path, in full.** Every request executes the same five steps at identical cost, and the only variable component is the runtime's own framing work.

| Step | Work performed | Cost characteristic |
|---|---|---|
| 1. Parse | Node's HTTP parser validates framing and builds `IncomingMessage` | Proportional to header bytes only; the body is never examined |
| 2. Dispatch | The server emits `request` to the inline handler | One function call |
| 3. Compose | Assign `statusCode = 200`, set `Content-Type`, call `res.end` with the literal | Three statements, no branch, no loop |
| 4. Serialise | Node writes the status line and headers, adding `Date`, `Connection`, `Keep-Alive`, `Content-Length` | Fixed work; `Content-Length` computed from the literal |
| 5. Flush | 14 bytes written to the loopback socket | One write |

**Measured behaviour.** The figures below were taken on the verification host and are recorded in §6.1.3.5 and §5.4.5; they are repeated here because they are the only performance evidence the system has.

| Load | Result | Interpretation |
|---|---|---|
| 50 sequential `GET /` | 0.6 ms mean, 0.3–4.4 ms range, zero errors | Sub-millisecond loopback latency with no store in the path |
| 100 concurrent requests | All `200` in 42.6 ms | No admission control, no queue saturation |
| 1,000 concurrent requests | All `200` in 82.4 ms | Event loop sustains the burst; client and server share the host |

Because work per request is constant, a change in these numbers carries no information about correctness — the useful inference is only that no component in the path can introduce store-bound variance, since no store is in the path.

#### 6.2.5.2 Caching, Connection Pooling, Read/Write Splitting and Batch Processing

**Caching strategy: none, and none is worth building.** The payload is a source literal, so a cache would replace three in-memory operations with a lookup; the wire evidence confirms that no cache directive is emitted, and §6.2.3.3 records each absent caching layer. The single reuse mechanism present is connection reuse: Node advertises `Connection: keep-alive` with `Keep-Alive: timeout=5`, so TCP setup is amortised across sequential requests on the same socket, and an idle socket is reclaimed after roughly five seconds.

| Cache consideration | Status | Effect on performance |
|---|---|---|
| Content cache | Absent | No effect: the payload is already in memory as a literal |
| Negative or error cache | Absent | No application-level error path exists to cache |
| Cache invalidation policy | Absent | Nothing to invalidate; responses cannot vary |
| Warm-up on start | Absent | The literal is available at module load |
| Connection reuse (keep-alive) | Present, runtime default | Removes handshake cost for repeated requests |

**Connection pooling.** The system opens no outbound connection, so it has no pool to size, no maximum, no idle timeout to tune and no exhaustion failure mode. Inbound concurrency is handled by the runtime and the kernel rather than by a pool: accepted connections are multiplexed on one event loop, and excess connection attempts wait in the listen backlog, which `server.js` never configures.

| Pooling dimension | Present | Substitute |
|---|---|---|
| Database connection pool | No | No driver exists |
| HTTP client agent or keep-alive pool | No | No outbound request is ever made |
| Worker or thread pool for query work | No | Handler body is synchronous and non-blocking |
| Inbound concurrency limit | No | Kernel accept queue plus the event loop; 1,000 concurrent requests all succeeded |
| Timeout configuration | No | No header, request or keep-alive timeout is set in source |

**Read/write splitting.** Not applicable in the strongest sense: the system has no read path and no write path. Each response is generated from source constants and discarded, so there is no primary to write to, no replica to read from, no consistency window and no routing decision.

**Batch processing.** No batch job, queue, worker, scheduler, bulk loader, chunked writer or transaction boundary exists. The nearest analogue is on the consumer side: an external ingestion process reads the corpus file by file, and because two artefacts account for 11,579,943 of the 11,680,037 tracked bytes it must stream them rather than buffer them (§2.4.6). Server-side, no request can be grouped with another — the handler has no cross-request state and no accumulated buffer.

**Resource behaviour, for capacity purposes.** Measured values from §6.1.3.3 apply unchanged: one JavaScript execution thread inside a process carrying seven OS threads on the verification host, RSS 47,756 kB after startup and 87,160 kB immediately after a 3,000-request burst before collection, one listening descriptor plus one per open connection, and no disk or outbound-network activity at all. The relevant conclusion for a database-oriented reader is that no component of request cost scales with data volume, because data volume in the request path is zero.


### 6.2.6 Required Diagrams

The three required diagrams are presented here rather than scattered through the section, so that each one can be read as a single statement about what the system does not have. Each diagram is drawn to show the absence positively — a box that names what is missing is more useful than a diagram that is simply not there.

| Required diagram | Presented as | What it demonstrates |
|---|---|---|
| Database schema diagram and ERD | Diagram 1 and Diagram 1b | One structured artefact with one column and no key; zero entities and zero relationships elsewhere |
| Data flow diagram | Diagram 2 | A request path that terminates at the socket, and a read-only corpus path that never touches the process |
| Replication architecture | Diagram 3 | No primary, replica, standby or snapshot; the commit is the only distributed copy |

#### 6.2.6.1 Database Schema Diagram and ERD

Diagram 1 is a literal entity-relationship diagram of the repository's only structured dataset. One entity, one attribute, no key, no relationship — which is the complete schema.

```mermaid
erDiagram
    INDUSTRY {
        text Industry
    }
```

Diagram 1b places that entity in the context of the full artefact set and records the absence of every relationship a schema would otherwise express.

```mermaid
flowchart TB
    subgraph Corpus["Fixture corpus — 11 tracked files, no database objects"]
        Csv["industry.csv<br/>1 text column, 43 data rows<br/>no primary key, no unique constraint"]
        Pdf["100Pages.pdf<br/>1080 pages, different project id"]
        Doc["sample.doc<br/>OLE2 document, no SQL content"]
        Jpg["demo.jpg<br/>JPEG with EXIF"]
        Empty["test.py.txt and test.txt.txt<br/>zero bytes"]
        Java["LoginTest.java<br/>does not compile"]
    end

    subgraph Absent["Schema elements that do not exist"]
        NoEntity["No second entity"]
        NoKey["No primary or foreign key"]
        NoRelation["No relationship or cardinality"]
        NoIndex["No index or constraint"]
    end

    Csv --> NoKey
    Csv --> NoRelation
    Csv --> NoIndex
    Empty -.->|"no content to model"| NoEntity

    Absent --> Statement["Result: ERD has one entity, zero edges,<br/>and no query can traverse it"]
    Pdf -.->|"never opened by application code"| Statement
    Doc -.-> Statement
    Jpg -.-> Statement
    Java -.-> Statement
```

#### 6.2.6.2 Data Flow Diagram

Diagram 2 shows both flows that exist. The runtime flow terminates in an explicit no-persistence sink; the corpus flow is read-only and bypasses the process entirely.

```mermaid
flowchart TD
    Client["Same-host HTTP client or test harness"]

    subgraph Runtime["Node.js process — server.js"]
        Parse["HTTP parser builds IncomingMessage<br/>request body never examined"]
        Handler["Handler<br/>statusCode 200, Content-Type text/plain"]
        Serial["Serialise status line and headers<br/>add Date, Connection, Keep-Alive, Content-Length"]
        Readiness["One readiness line to stdout<br/>written once after bind"]
    end

    Client -->|"request bytes on 127.0.0.1:3000"| Parse
    Parse -->|"request event, req never read"| Handler
    Handler -->|"res.end with the 14-byte literal"| Serial
    Serial -->|"14 bytes, text/plain"| Client
    Handler -.->|"no read of any store"| Sink
    Serial -.->|"no write of any record"| Sink
    Sink[("No database, file, cache, session or queue<br/>response bytes exist only in flight")]

    subgraph Passive["Passive store — Git working tree"]
        Tree["11 files, 11,680,037 bytes<br/>industry.csv, two large binaries, manifests"]
        GitStore["Git object store<br/>all committed versions"]
    end

    Ingest["External analysis or ingestion process"]
    Compare[("Consumer's own result set<br/>diffed against a previous run")]

    GitStore -->|"checkout"| Tree
    Tree -->|"read-only, streaming for the 11,579,943 binary bytes"| Ingest
    Ingest --> Compare
    Tree -.->|"never opened by the handler"| Handler
    Readiness -.-> Operator["Operator or supervisor"]
```

#### 6.2.6.3 Replication and Backup Architecture

Diagram 3 records the only redundancy the system has. Nothing runtime-side is replicated, because nothing runtime-side exists to replicate; the copies that do exist are clones of the repository, and the recovery point is the commit.

```mermaid
flowchart LR
    subgraph Upstream["Distribution layer"]
        Origin["Git remote origin"]
        Commit["Commit c82e433<br/>recovery point for every clone"]
    end

    subgraph Hosts["Independent checkouts — replicas of the fixture, not of data"]
        WtA["Working tree on host A"]
        WtB["Working tree on host B"]
        ProcA["Process on host A<br/>127.0.0.1:3000"]
        ProcB["Process on host B<br/>127.0.0.1:3000"]
    end

    subgraph RuntimeData["Runtime data layer"]
        Memory["Process memory<br/>hostname, port, payload literal"]
        NoRep["No primary and no replica<br/>no replication slot, no quorum"]
        NoBackup["No snapshot, no backup job<br/>no restore procedure in the repository"]
        NoFailover["No standby, no virtual address<br/>no health-checked pool"]
    end

    Origin -->|"clone or fetch"| Commit
    Commit -->|"checkout"| WtA
    Commit -->|"checkout"| WtB
    WtA -->|"node server.js"| ProcA
    WtB -->|"node server.js"| ProcB
    ProcA -->|"recreates the same three constants"| Memory
    ProcB -->|"recreates the same three constants"| Memory
    Memory -.-> NoRep
    Memory -.-> NoBackup
    Memory -.-> NoFailover
    Lost["Host lost"] -->|"recovery: provision, clone, start"| Commit
```

**Reading the three diagrams together.** They state one finding from three angles: the schema has a single keyless column and no edges; the runtime data flow terminates in a sink rather than a store; and redundancy exists only as repository copies, so the commit is both the backup and the replication boundary. Any requirement for a schema, a query path, a replica or a snapshot would have to be introduced as new source code and a new dependency, which the `Do not touch!` rule in `README.md` and the empty dependency graph in both manifests presently forbid.


### 6.2.7 References

- `server.js` — the only tracked `.js` file (14 lines, 342 bytes): its single `require('http')` on line 1, the `hostname`/`port` constants on lines 3-4, the uniform handler on lines 6-10 and the `listen` call on lines 12-14 established the entire runtime, the absence of any data-access path, the fixed header set and the loopback-only bind.
- `package.json` — `hello_world@1.0.0`, MIT, author `hxu`, `main: "index.js"` naming an absent file, and a `scripts` object holding only the `npm test` placeholder; established the empty dependency graph and the absence of any `migrate`, `seed`, `start` or build script.
- `package-lock.json` — `lockfileVersion` 3 with a single root entry under `""` and no `resolved` or `integrity` records; confirmed that no driver, ORM or cache client is installed or resolved.
- `README.md` — the two-line governance rule `test project for backprop integration. Do not touch!`; established the immutability policy that §6.2.3.2 treats as this system's archival and change-control rule.
- `industry.csv` — 749 bytes, one `Industry` header and 43 data rows; the only structured dataset in the tree, and the basis for the single-entity ERD in §6.2.6.1 and its keyless, single-column model.
- `sample.doc` — 98,304-byte OLE2 compound document holding an IEEE conference-paper template; parsed directly and confirmed to contain no SQL, DDL or database text, so it is not a schema artefact.
- `demo.jpg` — 2,123,398-byte JPEG with an EXIF segment; established the second large opaque binary fixture and, with the PDF, the 11,579,943 bytes that consumers must stream.
- `100Pages.pdf` — 1080-page specification produced for the different project identifier `existing_project_2810_lakshya_ADO_1`; its §3.6.1 states `Status: NO database integration - Stateless architecture` and §3.6.2 excludes relational, document, key-value, column-family, graph and time-series stores, which corroborates §6.2.1, while its `/health`, `405` and helmet claims conflict with the code and are recorded as such.
- `LoginTest.java` — 12 lines in `package com.blitzyTest` whose `main` body is the bare identifier `Web` on line 7; confirmed it is an inert, non-compiling placeholder with no data model and no executable surface.
- `test.py.txt`, `test.txt.txt` — both zero bytes; confirmed there is no additional content anywhere in the corpus that could carry a schema.
- Repository root (path `""`) — the folder itself: 11 tracked files, no sub-directory, no `.env`, no `Dockerfile`, no Compose file, no CI workflow, no `node_modules` and no `.blitzyignore`; this is the evidence behind the not-applicable determination, since no configuration file could name a store.
- `.git` (object store and refs, 11 MB) — commit `c82e433 Add files via upload` on `main` and `QA-14-dec-win-vm-branch`, plus the eight local and remote refs and the commit histories behind `origin/QA-26-aug-branch` and `origin/blitzy-f2018e61-…`; established that the commit is the recovery point and that no ref anywhere in the repository introduces a schema, migration, ORM or environment artefact.
- `origin/QA-26-aug-branch` (`server.js`, `package.json` as read through Git) — `express@5.2.1` as sole dependency and routes `/` and `/good-evening`, including the explicit `delete req.headers['if-none-match']` guard; established that even the off-baseline variant carries no persistent store and actively suppresses conditional caching.
- Node.js v22.23.5 on the verification host (runtime observation of the checked-out baseline) — `GET /` returned `200` with `Content-Type: text/plain`, `Content-Length: 14`, `Connection: keep-alive`, `Keep-Alive: timeout=5`, no `Set-Cookie` and no cache headers; `POST /anything` with a JSON body returned `200`; stdout carried the single readiness line. These observations are the wire-level evidence for §6.2.1, §6.2.3.3 and §6.2.5.

No web sources were consulted for this section. Every statement derives from the tracked files above, from Git metadata across the repository's refs, or from the runtime observation of the checked-out baseline. Cross-referenced specification sections: §1.2.4 and §3.2.4 (core-`http`-only stack and the off-baseline Express variant), §2.4.5 and §2.4.6 (digest-based drift detection and the byte ledger), §3.5 (Databases & Storage), §3.6 (run and deployment procedure), §4.5.6 and §5.4.6 (recovery procedures), §5.1.1 and §5.1.3 (stateless single-tier architecture and its data flow), §6.1.3.3, §6.1.3.5 and §6.1.4 (resource figures, measured latency and burst results, resilience patterns).


## 6.3 Integration Architecture

### 6.3.1 Integration Applicability Assessment

**Integration Architecture is not applicable for this system.** The repository at commit `c82e433` contains exactly one executable artefact, `server.js` (14 lines, 342 bytes), and that artefact integrates with nothing: it opens no outbound connection, holds no credential, consumes no message or event it did not itself receive as an HTTP request, publishes nothing, and persists nothing. Its entire integration surface is one inbound TCP listener bound to `127.0.0.1:3000` (`server.js` lines 3–4 and 12) that replies to every request with the same 14 bytes.

The absence is architectural rather than incidental, and each property below is verifiable from the tracked files:

- `server.js` line 1 is the only `require` in the tracked tree, and it names the core `http` module, which is used to *listen*, never to call out. No `http.request`, `https`, `fetch`, `axios`, `net.`, `tls`, `dgram`, `fs.`, `child_process` or `process.env` reference appears in the file.
- `package.json` declares no `dependencies`, `devDependencies` or `engines`; `package-lock.json` holds a single root entry under the `""` key with no `resolved` or `integrity` records, and `npm ls --all` reports an empty tree. Nothing is installed, so no SDK or client library can be present.
- A whole-tree search of every tracked text file for message-broker, event, stream, batch, scheduler, retry, circuit-breaker, credential and API-documentation vocabulary returns no code match; the only hits are the class name `LoginTest`, the manifest `author` field, and the CSV data row `Job Search Aids`.
- `README.md` states the system's role: `test project for backprop integration. Do not touch!`. The system is the *target* that an external integration process observes, not a participant that calls other systems.

| Integration criterion | Observation at `c82e433` | Evidence |
|---|---|---|
| Outbound call to another system | None — no client socket is ever created | `server.js` line 1 is the only import; no `http.request`/`https`/`fetch` anywhere in the tree |
| Inbound access from another host | Impossible — the listener is loopback-bound, and a request to the host's non-loopback address was refused | `server.js` line 3; `/proc/net/tcp` shows one `LISTEN` on `0100007F:0BB8`; `curl` to `100.64.48.14:3000` exited `7` |
| Credential of any kind | None — no secret, token, key, `.env` or certificate exists, and no request header is inspected | `server.js` lines 6–10 never read `req`; no configuration file in the tree |
| Message broker, queue or event bus | None — no client library, connection string or producer/consumer code | empty dependency graph; no messaging vocabulary in any text file |
| Scheduled, batch or background job | None — no scheduler, worker, timer or cron construct | no `setTimeout`, `setInterval` or async construct in `server.js` |
| Contract with an external service | None | no schema, manifest, agreement or endpoint declaration in the tree |
| Gateway, proxy or TLS terminator | None — no `Dockerfile`, Compose file, nginx/HAProxy/Envoy configuration, ingress manifest or certificate | `git ls-files` matches no deployment or proxy artefact |

The areas the specification asks this section to cover are still documented below, because three things do exist and a reader needs them precisely: the inbound HTTP API contract and its exact wire behaviour (§6.3.2, §6.3.5), the process's message and error handling (§6.3.3), and the non-code touchpoints through which the system is consumed and operated (§6.3.4, §6.3.6). Each design area the prompt enumerates is recorded as either the concrete contract the baseline enforces or as an explicit, evidenced absence — so that "not needed at this commit" is never confused with "not yet written".

**Artefacts that describe a different integration posture.** Two files in the repository set out a target architecture that this commit does not implement, and neither belongs to the baseline. `100Pages.pdf` is a 1,080-page generated specification whose cover identifies project `existing_project_2810_lakshya_ADO_1`; its opening pages prescribe a migration to Express with `helmet.js` security headers, protection through `express-rate-limit` (its stated example is 100 requests per 15-minute window per IP address), HTTPS/TLS transport, and CORS policy with origin whitelisting. None of that exists at `c82e433`: `server.js` imports `http`, sets one header, and ignores the request object. Separately, the unmerged remote branch `origin/QA-26-aug-branch` replaces the core `http` module with `express@5.2.1` and adds a second route, `GET /good-evening`, while still implementing no authentication, rate limiting, versioning or messaging. Both are recorded here only so that a reader does not mistake a document asset or an off-baseline branch for the integration architecture of the checked-out system.


### 6.3.2 API Design

One API exists: the inbound HTTP endpoint defined entirely by the inline handler at `server.js` lines 6–10. It has no resource model, no authentication, no version identifier, no schema and no machine-readable description. The sub-sections below record each API design area the specification enumerates, stating the contract the code actually enforces and the evidence for it.

#### 6.3.2.1 Protocol Specifications

The protocol contract is short enough to state exhaustively, because the handler never reads the request. Everything a caller observes is the product of two writers: the application (`statusCode`, one header, one body literal) and the Node.js runtime (parsing, framing headers, connection management).

| Attribute | Specification at `c82e433` | Evidence |
|---|---|---|
| Application protocol | HTTP/1.1. An HTTP/1.0 request is still answered with an `HTTP/1.1 200 OK` status line, with `Connection: close` | measured with `curl --http1.0` |
| Transport and scope | TCP on `127.0.0.1:3000` only; no other interface is bound and no port is configurable | `server.js` lines 3–4, 12; single `LISTEN` on `0100007F:0BB8` in `/proc/net/tcp` |
| Transport security | None — plaintext HTTP, no TLS, no certificate, no redirect to a secure scheme | `server.js` line 1 imports `http`, not `https`; no key or certificate file in the tree |
| Message framing | Length-delimited: `Content-Length: 14` on every body-bearing response; no chunked encoding | measured on `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`, `TRACE` |
| Connection management | Persistent by default; runtime advertises `Connection: keep-alive` and `Keep-Alive: timeout=5`; a peer-sent `Connection: close` is honoured | measured response headers |
| Pipelining | Two requests written on one socket are answered in order — first `keep-alive`, second `close` | measured with a raw `net` client |

| Semantic attribute | Specification at `c82e433` | Evidence |
|---|---|---|
| Methods accepted | Every method is treated identically; `GET`/`HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS` and `TRACE` all return `200` with the same body | measured; `req` never read at `server.js` line 6 |
| Paths accepted | Any path, up to the parser's limit; `/`, `/nope` and `/api/v1/users/42` are indistinguishable | measured; a ~20 KB URL returns `431` |
| Status codes emitted by the application | `200` only — `res.statusCode = 200` is the sole assignment | `server.js` line 7 |
| Media type | `Content-Type: text/plain`, no charset parameter; no other type can be produced | `server.js` line 8 |
| Content negotiation | None — `Accept: application/json` still yields `text/plain` | measured |
| Compression | None — `Accept-Encoding: gzip` is ignored and no `Content-Encoding` is returned | measured |
| CORS | None — a request carrying `Origin` receives no `Access-Control-Allow-*` header, and `OPTIONS` is answered with the greeting rather than a preflight response | measured |
| Request body | Never read, never validated and never buffered by application code; a 5 MiB `POST` was answered `200` with 14 bytes in 6.9 ms | measured; no `req.on('data')` in `server.js` |
| Response body | The literal `Hello, World!\n` — 14 bytes, byte-identical for every request | `server.js` line 9 |
| Cookies, redirects, caching | None — no `Set-Cookie`, no `Location`, no `ETag`, `Cache-Control` or `Last-Modified` | measured response headers |

The canonical exchange therefore has three application steps inside a runtime envelope. The handler performs no I/O and contains no `await`, so the whole response completes within one event-loop turn; responses cannot interleave, and there is no queue or backpressure mechanism to design.

```mermaid
sequenceDiagram
    autonumber
    participant C as Same-host client
    participant N as node:net and node:http parser
    participant H as Handler, server.js lines 6-10
    C->>N: GET /api/v1/users/42 HTTP/1.1, with headers
    N->>N: validate framing, build IncomingMessage
    N->>H: emit 'request' with req and res
    Note over H: req is never read, so method, path, headers and body have no effect
    H->>N: res.statusCode = 200
    H->>N: setHeader Content-Type: text/plain
    H->>N: res.end with the 14-byte literal
    N->>N: append Date, Connection, Keep-Alive, Content-Length
    N-->>C: HTTP/1.1 200 OK, 14 bytes
```

#### 6.3.2.2 Authentication Methods

No authentication mechanism exists. The handler receives `req` and never reads it (`server.js` line 6), so no header, cookie, query parameter or client certificate can be examined, and no request can be distinguished from another by identity. A request carrying `Authorization: Bearer faketoken` was answered exactly like an unauthenticated one.

| Authentication aspect | State at `c82e433` | Evidence |
|---|---|---|
| Mechanism (token, session, API key, mTLS, signature) | None implemented — no credential is parsed or verified | `server.js` lines 6–10 read only `res` |
| Credential or secret storage | None — no `.env`, key file, vault reference or hardcoded secret | grep for token/secret/password/bearer matches only `package.json` `author` |
| Session or token lifetime | Not modelled — no session store, no expiry, no refresh | no state of any kind in the process |
| Effective access control | Host-level only: the loopback bind (`server.js` line 3) means only a same-host caller can reach the port | `curl` to the host's non-loopback address was refused (exit `7`) |

Two consequences follow for anyone integrating with this system. First, authentication can only be supplied in front of the process by a co-located wrapper, because the application itself offers no hook; and such a wrapper could protect nothing beyond the same host, since the listener is not reachable from elsewhere and `README.md` forbids changing that (`Do not touch!`). Second, the absence of identity is what makes the reply byte-identical for every caller — the property the fixture exists to provide.

#### 6.3.2.3 Authorization Framework

No authorization framework exists, and none could be expressed: authorization requires an authenticated principal, a resource and an action, and the baseline has none of the three. Method and path are not inspected, so a "resource" is never identified; no identity exists (§6.3.2.2), so no principal can be evaluated; and no policy, role, scope, tenant or ownership concept appears anywhere in the tree.

| Authorization element | State at `c82e433` | Evidence |
|---|---|---|
| Policy model (RBAC, ABAC, ACL, scopes) | None | no role, scope, permission or tenant token in any tracked text file |
| Protected resources | None — every method and path resolves to the same reply | `server.js` lines 6–10; measured for eight methods |
| Denial responses | Unreachable — `401`, `403`, `404`, `405` and `429` are never emitted, because the application sets only `200` | `server.js` line 7 is the only status assignment |
| Statuses the runtime can emit | `400 Bad Request` for unparsable framing, `431 Request Header Fields Too Large` for an oversized header block or URL | measured on both paths |

The practical effect is that the endpoint is authorization-free by construction: the same 14 bytes are returned to a `DELETE /` as to a `GET /`, so no caller can perform a privileged action because no action exists to perform.

#### 6.3.2.4 Rate Limiting Strategy

No rate limiting, quota, throttling or admission control is implemented. The handler counts nothing, keeps no per-caller state and never returns `429`; no `Retry-After`, `X-RateLimit-*` or equivalent header is emitted.

| Rate-limiting element | State at `c82e433` | Evidence |
|---|---|---|
| Request accounting | None — no counter, window, bucket or timestamp exists | `server.js` has no state and no `Date` reference |
| Enforcement response | Unreachable — `429` and `Retry-After` cannot be produced | status is assigned once, to `200`, at line 7 |
| Observed behaviour under load | Unlimited: 200 sequential requests all returned `200` in 1,207 ms total, and 50 concurrent requests all returned `200` | measured |
| Available supply-side controls | Loopback confinement (no remote caller) and the kernel's listen backlog, which is Node's default and never configured | `server.js` line 3; `Server.listen` passes no backlog argument |

The only rate-limiting statement anywhere in the repository is a target-state proposal in `100Pages.pdf`, page 2, which specifies `express-rate-limit` with an example policy of 100 requests per 15-minute window per IP address. That document describes project `existing_project_2810_lakshya_ADO_1`, the policy is not implemented in `server.js`, and `package.json` declares no dependency that could implement it — so no rate limit exists to document beyond its absence.

#### 6.3.2.5 Versioning Approach

The API is unversioned. No path segment, header, query parameter or media type carries a version, and none is validated: `PUT /api/v1/users/42` was answered with the same `200` and the same 14 bytes as `GET /`, which shows that a versioned path is accepted but has no semantics.

| Versioning element | State at `c82e433` | Evidence |
|---|---|---|
| API version identifier | None — no `/v1` prefix, no `Accept-Version`, no vendor media type | `server.js` ignores the path entirely |
| Manifest version | `1.0.0` in `package.json` and `package-lock.json` | package metadata for the npm package `hello_world`, not an API version — nothing reads it at runtime |
| Contract identity | The Git commit plus the byte-exact response; the de facto version of the interface is `c82e433` | `server.js` line 9; `README.md` `Do not touch!` |
| Deprecation or migration mechanism | None — no notice mechanism, no dual-serve path, no sunset header | no such vocabulary in any tracked text file |

Change management therefore operates at commit granularity rather than at API granularity. Two additive precedents are visible: the off-baseline branch `origin/QA-26-aug-branch` introduces a second route (`GET /good-evening`) without any version marker, and it keeps the original `/` reply unchanged. Because the baseline answers both paths identically, a consumer bound to `/good-evening` on this commit would receive the greeting body and no indication that the route does not exist.

#### 6.3.2.6 Documentation Standards

No API documentation standard is applied: there is no OpenAPI/Swagger document, no JSON Schema, no JSDoc annotation, no Postman collection, no API section in `README.md` (which is two lines), and no `.yaml`, `.yml` or schema file anywhere in the tree.

| Documentation artefact | Present | What a consumer must rely on instead |
|---|---|---|
| Machine-readable API description | No | The 14-line source file, which is itself the complete specification |
| Human-readable API reference | No | `README.md` states purpose only; the wire contract is discoverable by one request |
| Examples or fixtures of requests and responses | No | The literal at `server.js` line 9 and the measured header set in §6.3.2.1 |
| Generated specification | No — `100Pages.pdf` is a generated specification for a different project identifier (`existing_project_2810_lakshya_ADO_1`) describing a target stack, not this interface | Treat it as a proposal, never as documentation of the baseline |

Because the contract is one status code, one header and one constant body, the source doubles as its own reference: a reader who opens `server.js` has seen everything the interface does. The risk this creates is a documentation drift in the opposite direction — a specification that grows more elaborate than a 14-line implementation, as `100Pages.pdf` already does.


### 6.3.3 Message Processing

No message processing architecture exists. There is no producer, no consumer, no broker client, no scheduler and no asynchronous job. The only message the system handles is the HTTP request that Node.js has already parsed and delivered to the inline handler, and that message is processed synchronously and discarded.

#### 6.3.3.1 Event Processing Patterns

The single event source is the `'request'` event on the `http.Server` object. No other listener is registered anywhere, and no publish/subscribe, event-sourcing, fan-out or asynchronous-processing pattern appears in the code.

| Event source | Listener registered | Observable behaviour |
|---|---|---|
| `'request'` on the server object | One inline arrow function (`server.js` line 6) | Writes `200`, `Content-Type: text/plain` and the 14-byte body |
| `'listening'` on the server object | The callback passed to `server.listen` (`server.js` line 12) | Prints `Server running at http://127.0.0.1:3000/` once |
| `'error'` on the server object | None | A bind conflict becomes an unhandled `'error'` event: stack trace on stderr, exit code `1` |
| `'connect'` on the server object | None | A `CONNECT` request is dispatched away from the request pipeline and the socket is destroyed with zero bytes sent |
| `'clientError'` on the server object | None | Node's default handling answers `400 Bad Request` with `Connection: close` |

Three properties define the pattern. Dispatch is per-connection and per-request, never batched. Handling is synchronous — the handler contains no `await`, `.then`, `setTimeout` or `Promise` — so each request is fully answered inside one event-loop turn. And no event is ever emitted by the application itself, so there is no downstream subscriber, no ordering guarantee to state, and no delivery semantics to define: the reply is complete when `res.end` returns.

#### 6.3.3.2 Message Queue Architecture

No message queue architecture exists at any layer: no broker, no client library, no topic, no partition, no consumer group, no dead-letter destination and no visibility timeout.

| Queue element | Present | What stands in for it, if anything |
|---|---|---|
| Broker or transport | No — no client for Kafka, RabbitMQ, AMQP, MQTT, Redis or SQS appears in the tree | Nothing; the dependency graph is empty |
| Producer | No — the process emits no message other than the HTTP response | Nothing to produce: no downstream system exists |
| Consumer | No — the process consumes no stream, topic or mailbox | Nothing to consume |
| Buffering and backpressure | Only the kernel listen backlog and Node's per-socket buffering | Bursts are absorbed by the event loop, not by an application queue |
| Ordering, retry, poison-message handling | Not applicable — no message is queued, so none can be reordered, retried or parked | — |

Two measurements bound the buffering claim: 200 sequential requests all returned `200` in 1,207 ms total, and 50 concurrent requests all returned `200`. Because the handler performs no I/O and cannot block, accepted work is completed rather than queued, so the baseline exhibits no queue depth to monitor and no shedding behaviour to configure.

#### 6.3.3.3 Stream Processing Design

There is no application-level stream processing. Node streams exist inside the runtime — the socket, the HTTP parser's input and the response writer are stream objects — but the code neither reads a request stream nor pipes, transforms or buffers one.

| Stream concern | State at `c82e433` | Evidence |
|---|---|---|
| Application-level stream APIs | None — no `createReadStream`, `pipe`, `pipeline`, `Transform` or `Readable` usage | `server.js` is 14 lines with one `require`, used only for `createServer` |
| Request body consumption | Never consumed by application code; a 5 MiB `POST` was answered `200` in 6.9 ms without the handler touching the payload | no `req.on('data')` or `'end'` listener at `server.js` line 6 |
| Response production | One length-delimited write of 14 bytes; no chunked encoding, no incremental flush | measured `Content-Length: 14` |
| Window or watermark semantics | Not applicable — no stream is aggregated | no such concept in the tree |
| Large-payload capability | Bounded only by the runtime's header and URL limits, which yield `431` at roughly 20 KB | measured with a ~20 KB header block and a ~20 KB URL |

The corpus presents the only genuinely large payloads in the repository — `100Pages.pdf` at 9,456,545 bytes and `demo.jpg` at 2,123,398 bytes — and the server never reads them (§6.3.3.4). Streaming, therefore, is a requirement of external consumers of the repository, not of the application.

#### 6.3.3.4 Batch Processing Flows

No batch processing flow exists inside the process: there is no job, no schedule, no cursor, no checkpoint, no partition and no report generation. Nothing in `server.js` runs on a timer, and nothing iterates over a dataset.

| Batch element | Present in the process | Where the equivalent activity actually happens |
|---|---|---|
| Scheduled trigger | No — no `setInterval`, `setTimeout`, cron expression or job manifest | Nowhere in the repository |
| Dataset iteration | No — the handler touches no file and no record set | External ingestion of the committed corpus: 11 files, 11,680,037 bytes |
| Chunking or paging | No | The consuming process must chunk, since two binary fixtures are 99.1 percent of the corpus bytes |
| Checkpoint or resume | No | External process owns it; the corpus is immutable at `c82e433` so a rerun restarts safely |
| Output or report | No | Produced outside the repository by whatever consumes the corpus |

The one batch-shaped flow in the system's lifecycle is entirely outside it: an external process opens the repository root, streams the two large binary fixtures, parses `industry.csv` (a single `Industry` header cell plus 43 rows), reads the manifests for identity and dependency facts, and compares the result with a previous run. `server.js` participates in none of that — it opens no file — which is why the corpus can be re-read at will without affecting runtime behaviour.

#### 6.3.3.5 Error Handling Strategy

The error strategy is inherited from the runtime rather than written in the application. The handler contains no `try` block, no conditional and no error branch, and the process registers no `'error'`, `'clientError'` or `'uncaughtException'` handler, so every failure class resolves to either a runtime-generated response or fatal termination.

| Error class | How it is detected | Response produced | Evidence |
|---|---|---|---|
| Unparsable request framing | HTTP parser | `400 Bad Request` with `Connection: close` and no body; the handler is never invoked | measured with a raw socket writing `GARBAGE\r\n\r\n` |
| Unsupported HTTP version | HTTP parser | Same `400` with `Connection: close` | measured with `GET / HTTP/9.9` |
| Oversized header block or URL | HTTP parser | `431 Request Header Fields Too Large` with `Connection: close` and no body | measured at roughly 20 KB |
| `CONNECT` method | Runtime dispatch to the unlistened `'connect'` event | Socket destroyed; zero response bytes | measured |
| Port already bound at startup | `listen` error | Unhandled `'error'` event: `Error: listen EADDRINUSE: address already in use 127.0.0.1:3000` and a stack trace on stderr, exit code `1` | measured by starting a second instance |
| Peer disconnects mid-response | Nobody | Runtime discards the write; nothing is logged | no logging on the request path |
| Application-level failure (`5xx`) | Not reachable | No `5xx` status can be produced: the only status assignment is `200` | `server.js` line 7 |
| Downstream dependency failure | Not applicable | No outbound call exists to fail | §6.3.4.1 |

Three strategy statements follow, and they matter to an integrator more than the failure list. There is **no retry, backoff, circuit breaker or dead-letter path** in the process, so every retry decision belongs to the caller. Retries are always safe, because the response is constant and no state is written, which makes each request effectively idempotent regardless of method. And there is **no per-request diagnostic output** — stderr carries only startup failures and stdout only the single readiness line — so a caller cannot obtain a server-side correlation identifier, error code or trace, and must diagnose from the wire response alone. The complete failure taxonomy and the operator recovery procedures are recorded in §4.5 and §6.1.4.


### 6.3.4 External Systems

The system has no external-system integration. It calls no third-party API, exchanges no file with another system at runtime, presents no interface to a legacy system, and sits behind no gateway. What exists are four non-code touchpoints — the same-host client, the operator shell, the npm CLI and the Git remote — plus a read-only consumer of the committed corpus. This sub-section records each external-systems area the specification enumerates against that reality.

#### 6.3.4.1 Third-Party Integration Patterns

No third-party integration pattern is implemented. Of the patterns an integration architecture normally selects from, only synchronous inbound request–response is present, and it is present because the process is a server.

| Pattern | Adopted at `c82e433` | Evidence |
|---|---|---|
| Synchronous request–response (inbound) | Yes — the only pattern; HTTP/1.1 on loopback, one fixed reply | `server.js` lines 6–10; measured |
| Outbound API call (REST, gRPC, GraphQL, SOAP) | No — no client, no endpoint, no credential | no `http.request`, `https`, `fetch` or `axios` in the tree; empty dependency graph |
| Asynchronous messaging (queue, topic, event bus) | No | §6.3.3.2 |
| Webhook or callback emission | No — nothing is ever sent outward | no outbound socket is created |
| Polling or scheduled pull from a remote source | No — no timer, no scheduler, no remote address | no `setInterval`/`setTimeout` in `server.js` |
| File or batch exchange | No runtime exchange; an external process reads the committed corpus out-of-band | corpus files are never opened by `server.js` |
| Shared database or shared cache | No — neither exists | §3.4.1; §6.2 |
| Embedded SDK, widget or iframe surface | No — the response is `text/plain`, so nothing can be embedded or executed | `server.js` line 8 |

The absence is a design constraint rather than a gap: a third-party dependency would introduce an external failure mode and a credential, both of which would break the byte-reproducibility the repository exists to provide (`README.md`: `Do not touch!`).

#### 6.3.4.2 Legacy System Interfaces

No legacy system interface exists. The repository contains artefacts in legacy formats and one artefact in a foreign language, but none of them is an interface to a running legacy system, and no code in the tree parses, converts or serves any of them.

| Artefact | What it is | Interface role at `c82e433` |
|---|---|---|
| `sample.doc` (98,304 bytes) | A binary OLE2-format document from the pre-XML Office era | Inert corpus content; no code opens it, and no converter exists in the tree |
| `industry.csv` (749 bytes, 44 lines) | A single `Industry` header cell plus 43 category rows | Inert corpus data; an external consumer must parse it, the server does not |
| `LoginTest.java` (128 bytes, 12 lines) | A Java class in package `com.blitzyTest` whose `main` body is the bare identifier `Web` on line 7 | Cannot compile — it has no imports, so `Web` resolves to nothing — and no Java build file exists; it is a scaffold with no runtime or interface role |
| `100Pages.pdf` (9,456,545 bytes) | A generated specification for project `existing_project_2810_lakshya_ADO_1` | Documentation asset; describes a target stack the baseline does not implement (§6.3.1) |

The practical compatibility statement is therefore about data formats, not protocols: whoever consumes this repository must handle OLE2 binary, PDF, JPEG, CSV and a non-compiling Java source, and none of that work is performed by the system itself. `LoginTest.java` deserves the explicit note that despite its name it establishes no login interface — it contains no authentication call, no WebDriver dependency and no executable logic.

#### 6.3.4.3 API Gateway Configuration

No API gateway exists at any layer. There is no reverse proxy, no ingress controller, no load balancer, no TLS terminator, no route map, no upstream pool, no request-size or connection limit, and no CORS or header-rewriting policy in front of the process.

| Gateway function | Present | Consequence at `c82e433` |
|---|---|---|
| Reverse proxy or ingress | No — `git ls-files` matches no nginx, HAProxy, Envoy, Traefik, ingress or Compose artefact | The process's socket is the only network boundary |
| TLS termination | No — plaintext HTTP end to end, no certificate or key file | Transport is unencrypted, and no redirect to a secure scheme exists |
| Routing or path rewriting | No — the handler ignores the path, so there is nothing to route | Any path reaching the socket is answered identically |
| Edge controls (auth, quota, IP allow-list, body-size cap) | No | §6.3.2.2 to §6.3.2.4; a 5 MiB body was accepted |
| Health or readiness endpoint for a load balancer | No — no `/health` route; any path returns `200`, so a probe cannot distinguish healthy from merely listening | `server.js` lines 6–10 |

A gateway could not be usefully placed in front of this commit even if one were installed: the listener binds `127.0.0.1:3000` (`server.js` line 3), a request to the host's non-loopback address `100.64.48.14:3000` was refused (`curl` exit `7`), and the `Do not touch!` rule in `README.md` forecloses changing the bind so that a proxy could reach it. `100Pages.pdf` prescribes nginx, PM2 and Let's Encrypt as part of its target state; that prescription, recorded in §3.4.5, is not implemented and belongs to a different project identifier.

#### 6.3.4.4 External Service Contracts

The system holds no contract with any external service: no provider agreement, no API version commitment, no schema, no rate or quota allowance, no credential, and no service-level objective. What does exist are four contracts at the process boundary, each enforced by code or by the runtime, and each documented here because an integrator depends on them.

| Contract | Counterparty | Terms the baseline enforces | Evidence |
|---|---|---|---|
| Inbound HTTP contract | Any same-host caller | Any method and path yields `200`, `Content-Type: text/plain`, body `Hello, World!\n` (14 bytes); unparsable framing yields `400`; oversized header or URL yields `431`; `CONNECT` yields no bytes | `server.js` lines 7–9; measured across eight methods |
| Process lifecycle contract | Operator or supervisor | One stdout line, `Server running at http://127.0.0.1:3000/`, after a successful bind; exit `1` with a stack trace on a bind conflict; `SIGTERM` releases the socket immediately and drops in-flight responses | `server.js` lines 12–14; measured `EADDRINUSE` and `SIGTERM` |
| Manifest contract | npm CLI and other tooling | Package `hello_world@1.0.0`, MIT, author `hxu`, no dependencies, `main` naming the absent `index.js`, `test` script that exits `1` by design | `package.json`; `package-lock.json`; `npm ls --all` reports an empty tree |
| Corpus contract | External integration or analysis process | 11 tracked files totalling 11,680,037 bytes, immutable at `c82e433`; the process opens none of them | `git ls-files`; `README.md` |

**Service-level commitments.** None is declared anywhere in the repository — no configuration file, metric or test could carry one (§2.4.2, §5.1.4). The de facto guarantees a caller can rely on, each measured, are narrower and firmer than an SLA:

| Guarantee | Basis |
|---|---|
| Byte-exact reply for every non-`CONNECT` request | 200 sequential and 50 concurrent requests all returned the identical 14 bytes |
| No application-level failure mode to handle | The only status the application assigns is `200`; there is no `5xx` path |
| Retry safety irrespective of method | The process writes no state, so a replay cannot duplicate an effect |
| Deterministic startup outcome | Success prints one line; failure exits `1` immediately; nothing in between is reachable |

An integrator that needs availability, retries, notification, authentication or quotas must own every one of them, because the system neither measures nor reports on its own success beyond that single startup line.


### 6.3.5 Required Diagrams

The three diagrams below render the integration architecture that actually exists: one inbound socket, one uniform handler, and a set of absent layers recorded explicitly so the diagram cannot be misread as an incomplete design. The canonical successful request–response sequence appears in §6.3.2.1; the message flow diagrams here cover the connection-lifecycle and failure flows that the successful path does not show.

#### 6.3.5.1 Integration Flow Diagram

The flow has one inbound edge and no outbound edge. Everything to the left of the process is a same-host actor; the corpus on the right is read by an external process, never by the code.

```mermaid
flowchart LR
    subgraph Outside["Outside the repository boundary"]
        Client["Same-host HTTP client<br/>curl, test harness, integration process"]
        Operator["Operator or supervisor<br/>spawns and signals the process"]
        NpmCli["npm CLI<br/>reads manifest and lockfile"]
        Remote["Git remote origin<br/>source distribution"]
        Ingest["External ingestion process<br/>read-only corpus consumer"]
    end

    subgraph Proc["Node.js process - one file, server.js"]
        Boot["Bootstrap<br/>lines 3-4 and 12-14"]
        Listener["TCP listener<br/>127.0.0.1:3000"]
        Handler["Uniform handler<br/>lines 6-10"]
        Boot -->|"createServer then listen"| Listener
        Listener -->|"emit request"| Handler
        Handler -->|"status, header and body"| Listener
    end

    subgraph Store["Committed corpus - passive store"]
        Files["11 tracked files<br/>11,680,037 bytes"]
    end

    Client -->|"any method, any path, HTTP/1.1"| Listener
    Listener -->|"200 text/plain 14 bytes"| Client
    Operator -->|"node server.js"| Boot
    Boot -.->|"one readiness line on stdout"| Operator
    NpmCli -.->|"identity and empty dependency graph"| Files
    Remote -.->|"checkout c82e433"| Files
    Ingest -.->|"streams binaries, parses CSV and manifests"| Files
    NoOut["No outbound edge exists<br/>no client socket, no credential, no broker, no third-party service"]
    Handler -.-> NoOut
    Files -.->|"never opened by the process"| Handler
```

#### 6.3.5.2 API Architecture Diagram

The diagram traces one request from the socket to the wire and marks, at the point where each conventional API layer would sit, that it does not exist. The handler is the whole application tier: no router, no validator, no service layer and no data access follow it.

```mermaid
flowchart TD
    Caller["Same-host caller<br/>any method, any path"] --> Sock["TCP listener<br/>127.0.0.1:3000"]
    Sock --> Parser["node:http parser<br/>framing, size limits"]
    Parser --> Dispatch{"framing valid?"}
    Dispatch -->|"no"| ErrResp["400 Bad Request or 431<br/>Connection: close, empty body"]
    Dispatch -->|"yes"| Handler["Inline handler<br/>lines 6-10"]
    Handler --> Resp["status 200, Content-Type text/plain<br/>body Hello, World! plus newline"]
    Resp --> Frame["runtime adds Date, Connection<br/>Keep-Alive, Content-Length 14"]
    Frame --> Wire["14 bytes on the loopback socket"]
    Wire --> Caller
    Handler -.->|"req never read"| Ignored["Method, path, headers and body<br/>have no effect on the reply"]
    Absent["Layers absent by construction<br/>gateway, TLS, authentication, authorization<br/>router, validator, versioning, rate limiter, data access"]
    Absent -.-> Sock
```

#### 6.3.5.3 Message Flow Diagrams

Four message flows carry every behaviour the endpoint exhibits. The first shows the connection lifecycle a successful client sees; the other three are the only failure flows reachable.

**Flow 1 — persistent connection carrying two requests.** Node answers in order on one socket, and the second request's `Connection: close` is honoured by the runtime.

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant N as http.Server and parser
    participant H as Handler
    C->>N: GET /a HTTP/1.1 with Host
    N->>H: request event
    H-->>N: 200, text/plain, 14 bytes
    N-->>C: response with keep-alive, timeout=5
    C->>N: GET /b HTTP/1.1 with Host and Connection close
    N->>H: request event
    H-->>N: 200, text/plain, 14 bytes
    N-->>C: response with Connection close, then socket closed
```

**Flow 2 — unparsable framing.** The parser rejects the request before the application exists in the flow, so the handler is never invoked and no application headers appear.

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant P as node:http parser
    participant H as Handler
    C->>P: GARBAGE with no valid request line
    P->>P: framing rejected
    P-->>C: 400 Bad Request, Connection close, no body
    Note over H: never invoked
```

**Flow 3 — CONNECT method.** Node dispatches `CONNECT` to the `'connect'` event rather than to the request pipeline. No listener is registered, so the socket is destroyed with zero bytes sent.

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant N as http.Server
    participant H as Handler
    C->>N: CONNECT example.com:443 HTTP/1.1
    N->>N: dispatch to connect event
    Note over N: no connect listener registered
    N-->>C: socket destroyed, zero bytes
    Note over H: never invoked
```

**Flow 4 — startup with the port already bound.** The bind failure reaches the `'error'` event, which has no listener, so the process terminates with a stack trace instead of serving.

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator
    participant P as New Node.js process
    participant B as Incumbent listener on 127.0.0.1:3000
    Op->>P: node server.js
    P->>B: bind 127.0.0.1:3000
    B-->>P: EADDRINUSE
    P-->>Op: unhandled error event, stack trace on stderr
    P-->>Op: exit code 1, no listener, no readiness line
```


### 6.3.6 External Dependency Inventory

The complete external dependency set is small and fully enumerable. It contains no library obtained from a registry, no remote service and no credential, so every entry below is either the platform the code runs on, a local actor, or a development-time tool.

| Dependency | Type and direction | Role at runtime | Evidence |
|---|---|---|---|
| Node.js runtime with the core `http` and `net` modules | Platform, in-process | Parses HTTP, owns the listening socket, serialises responses, supplies the event loop; nothing works without it | `server.js` line 1; verification host ran `v22.23.5`; `package.json` declares no `engines` range, so any release providing the core `http` API satisfies it |
| Host TCP stack and loopback interface | Platform, local | Carries request and response bytes on `127.0.0.1:3000`; no name resolution occurs | `server.js` line 3; single `LISTEN` on `0100007F:0BB8` |
| Same-host HTTP client (curl, harness, integration process) | Peer, inbound synchronous | Issues requests and receives the fixed reply; the system is inert without one but never initiates contact | measured across eight methods |
| Operator shell or process supervisor | Actor, bidirectional | Spawns `node server.js`, reads stdout and stderr, delivers `SIGTERM`; the only restart mechanism | `server.js` lines 12–14; measured readiness line and exit codes |
| npm CLI | Tooling, development-time | Reads `package.json` and `package-lock.json` for identity, scripts and the dependency graph; never read by the process | `npm ls --all` reports an empty tree |
| Git remote `origin` | Tooling, development-time | Supplies the checkout at `c82e433`; the commit is the contract's version identity | `git ls-files`, `git log` |
| External ingestion or analysis process | Consumer, read-only filesystem | Streams the binary fixtures and parses `industry.csv` and the manifests; the process never opens these files | `README.md` purpose statement; no `fs` usage in `server.js` |
| Host filesystem | Passive local store | Holds the 11 tracked files (11,680,037 bytes); read by external processes and by the runtime at startup, never by application code | `server.js` opens nothing |

The dependency set that is **absent** is longer, and its absence is the integration architecture's defining property:

| Category | Dependencies present | Effect on integration |
|---|---|---|
| Runtime libraries from a registry | None — `package.json` has no `dependencies` or `devDependencies`, and `package-lock.json` holds one root entry | No install step, no version drift, no transitive supply-chain surface |
| Remote services and SaaS APIs | None | No endpoint, credential, quota or outage to manage |
| Identity provider (OIDC, SAML, OAuth) | None | No authentication or authorization decision can be made (§6.3.2.2, §6.3.2.3) |
| Message broker or queue | None | No producer, consumer, delivery guarantee or dead-letter path (§6.3.3.2) |
| Database, cache or object store | None | No connection string, pool, migration or backup; the process owns no data (§6.2) |
| Cloud platform, orchestrator or container registry | None — no `Dockerfile`, Compose file, Kubernetes or Terraform artefact | The deployable unit is the repository itself, started by hand |
| Observability stack (APM, metrics, log shipper, tracing) | None | Instrumentation and alerting belong to the operator, not the system |
| Reverse proxy, gateway or TLS terminator | None | The loopback socket is the whole network boundary (§6.3.4.3) |
| DNS, service registry or load balancer | None | The endpoint is two `const` declarations; callers hardcode `127.0.0.1:3000` |

Two operational consequences follow directly. First, the only version exposure in the entire system is the Node.js runtime itself — there is no lockfile entry to pin, no advisory feed to watch for a library, and no compatibility matrix beyond "the core `http` API exists". Second, the only dependency that can fail at runtime is the host: the socket bind, the runtime binary and the filesystem holding `server.js`. Every failure therefore surfaces as a startup failure or a refused connection, never as a degraded third-party call (the failure taxonomy is in §6.3.3.5).


### 6.3.7 References

- `server.js` — the only tracked `.js` file (14 lines, 342 bytes): the single `require('http')` on line 1, the loopback endpoint constants on lines 3–4, the request-ignoring handler on lines 6–10 (`statusCode = 200`, `Content-Type: text/plain`, the 14-byte body), and the `listen` call with its readiness line on lines 12–14. This file established every API protocol fact, the absence of authentication, authorization, rate limiting, versioning and routing, and the absence of any outbound call.
- `package.json` — `hello_world@1.0.0`, MIT, author `hxu`, `main: "index.js"` (absent), placeholder `scripts.test`; established the empty dependency graph, the absence of `engines`, and that `version: "1.0.0"` is package metadata rather than an API version.
- `package-lock.json` — `lockfileVersion` 3 with a single root entry under `""` and no `resolved` or `integrity` records; confirmed that nothing is installed, so no client library or SDK can exist.
- `README.md` — the two-line governance rule `test project for backprop integration. Do not touch!`; established the system's role as an observation target and the constraint that forecloses rebinding the listener.
- `LoginTest.java` — `package com.blitzyTest`, with a `main` body consisting of the bare identifier `Web` on line 7; established that the only Java artefact is a non-compiling scaffold with no authentication or legacy-system interface behind it.
- `industry.csv` — a single `Industry` header cell plus 43 data rows (44 lines); established the dataset an external consumer parses, and the only textual match for messaging vocabulary (`Job Search Aids`), which is a data value, not code.
- `100Pages.pdf` — a 1,080-page generated specification for project identifier `existing_project_2810_lakshya_ADO_1`, pages 2–4 of which prescribe `helmet.js`, `express-rate-limit` (example: 100 requests per 15-minute window per IP), HTTPS/TLS and CORS origin whitelisting; established the target-state divergence recorded in §6.3.1 and §6.3.2.4.
- `sample.doc`, `demo.jpg` — a 98,304-byte OLE2 binary and a 2,123,398-byte JPEG; established the legacy-format and large-payload content of the corpus that external consumers must stream or parse, and that no code opens them.
- `test.py.txt`, `test.txt.txt` — zero-byte placeholders; confirmed no additional executable content or integration surface.
- Repository root (path `""`) — 11 tracked files, zero sub-directories, no `Dockerfile`, Compose file, Kubernetes or Helm manifest, Terraform file, CI workflow, proxy configuration, environment file, schema or API description; this is the evidence base for the not-applicable determination and for every absence table.
- Git metadata — single commit `c82e433` on `QA-14-dec-win-vm-branch`, plus the unmerged `origin/QA-26-aug-branch` (`express@5.2.1`, `GET /`, `GET /good-evening`, `CONNECT` 404 handler); established the contract's version identity and the off-baseline Express variant.
- `/proc/net/tcp` (verification host) — the single `LISTEN` entry on `0100007F:0BB8` and the refused connection to the host's non-loopback address `100.64.48.14:3000`; established loopback-only exposure, the absence of any gateway path, and the socket release on `SIGTERM`.
- Live measurements against `node v22.23.5` — responses for `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, `OPTIONS`, `TRACE`; `400` for malformed framing and unsupported versions; `431` for a ~20 KB header and a ~20 KB URL; zero bytes for `CONNECT`; two ordered responses for pipelined requests; a 5 MiB `POST` answered in 6.9 ms; 200 sequential and 50 concurrent requests all `200`; exit code `1` with `EADDRINUSE` on a second bind. These supplied every measured value in §6.3.2 and §6.3.3.

No external web sources were consulted; every statement derives from the tracked files above or from measurements taken against the checked-out baseline. Cross-referenced specification sections: §2.4 (constraints and the absence of declared SLAs), §3.4 (no third-party service, the technologies named but not adopted), §4.5 (error classes and recovery procedures), §5.1 (architecture style, components, external integration points), §6.1 (core-services applicability and resilience patterns), §6.2 (no database or storage).


## 6.4 Security Architecture

### 6.4.1 Applicability Determination and Security Posture

**Detailed Security Architecture is not applicable for this system.** The baseline has no principal, no credential, no token, no session, no secret, no key and no protected resource, so there is no authentication flow to design, no authorization policy to enforce and no data at rest to encrypt. What substitutes for a security architecture is a single architectural decision — the listener is bound to the loopback interface — plus a set of standard practices that the repository already satisfies by construction.

The determination is verifiable rather than asserted. Four independent checks all return nothing:

| Check performed on the baseline `c82e433` | Result | What it rules out |
|---|---|---|
| Text search of every tracked file for `auth`, `login`, `credential`, `password`, `token`, `jwt`, `session`, `cookie`, `mfa`, `otp`, `bcrypt`, `argon`, `salt`, `csrf` | One incidental hit: `"author": "hxu"` in `package.json` line 9 | Any identity, session or credential mechanism |
| Text search for `https`, `tls`, `ssl`, `crypto`, `encrypt`, `hash`, `cipher`, `cert`, `secret`, `vault`, `kms`, `hsts`, `csp`, `helmet`, `cors` | Zero matches across all 11 tracked files | Any transport security, key material or security header middleware |
| Dependency review of `package.json` and `package-lock.json` | No `dependencies` block; one root entry under `""`, no `resolved` or `integrity` record | Any authentication, session, crypto or security-hardening library |
| Ref-wide search of every local and remote branch | No application file on any branch holds auth code; the only matches are markdown documents on `origin/QA-26-aug-branch` that *state the absence* of authentication | A security implementation hidden on another branch |

The system's entire serving surface is `server.js`: 15 lines, 342 bytes, sha256 `332fc2d0…acc2e0`, one `require('http')`, two endpoint constants and a handler that never reads the request object (`(req, res)` with `req` unused, line 6). A component that never inspects an inbound header cannot make an identity or policy decision.

#### 6.4.1.1 The Compensating Control: Loopback Confinement

All authority in the system derives from one constant and one call: `hostname = '127.0.0.1'` (`server.js` line 3) passed to `server.listen(port, hostname, …)` (line 12). This is a network-placement control, not an application control, and it was measured rather than assumed:

| Probe | Result | Security meaning |
|---|---|---|
| Kernel socket table (`/proc/net/tcp`, state `0A`) while the process runs | One `LISTEN` entry on `0100007F:0BB8` (127.0.0.1:3000) | The socket is reachable only on the loopback interface |
| `GET http://127.0.0.1:3000/` | `200`, 14 bytes | Same-host callers are unconditionally allowed |
| `GET http://100.64.48.14:3000/` (the host's own non-loopback address) | Connection refused, `curl` exit `7` | Off-loopback callers are refused by the kernel before the process sees them |

The control fails closed in exactly one direction and open in another, and both matter. Off-host traffic cannot reach the service at all — there is no credential to steal, no session to hijack and no policy to bypass because there is no reachable entry point. But every process on the host is fully trusted: any local user who can open a socket obtains the identical response, and any local process can bind nothing else on port 3000 while the listener holds it. The security boundary is therefore the host, not the application.

#### 6.4.1.2 Standard Security Practices Followed Instead

Because a bespoke security architecture is absent by design, the following standard practices carry the security posture. Each is a property of the committed tree, not an intention:

| Standard practice | How this repository satisfies it | Evidence |
|---|---|---|
| Attack-surface minimisation | One module, one route-equivalent, one response; no parser of application data, no file access, no outbound socket, no dynamic code evaluation | `server.js` lines 1–14; no `fs`, `eval`, `http.request`, `fetch` or `process.env` anywhere |
| Network least exposure | Bind restricted to loopback; no wildcard address, no proxy, no port forwarding, no container publish | `server.js` lines 3 and 12; `/proc/net/tcp` `0100007F:0BB8`; refused connect on the host's routable address |
| No secrets in source control | No credential, key, certificate, `.env`, `.npmrc` or `.nvmrc` in the tree at any commit; nothing to rotate | file listing of the root; ref-wide search returning zero credential matches |
| Dependency minimalism | Zero third-party packages, hence zero supply-chain surface, zero transitive licenses and zero known-vulnerable transitive dependencies | `package.json` with no `dependencies`; `package-lock.json` with a single root entry |
| Input handling delegated to a maintained runtime | Malformed requests are rejected by Node.js before the handler runs; the application never parses untrusted input | measured `400` for a malformed request line and for a missing `Host`, `431` for a 20 KB header |
| Integrity and provenance | Every artifact is versioned in Git at a known commit; per-file sha256 digests make local divergence detectable | 11 tracked files at `c82e433`; digests recorded in §2.4.5 and reproduced in §6.4.9 |
| Immutability of the security-critical constant | The bind address is compiled in, not configurable, so it cannot be widened by a configuration change or an environment variable | `const hostname` on line 3; no environment read in the module; `README.md` "Do not touch!" |

#### 6.4.1.3 What Would Require a Real Security Architecture

The absence of security controls is proportionate only while three conditions hold, and each is a documented invariant rather than an accident:

| Condition that currently holds | Design authority it substitutes for | Triggers required work if it changes |
|---|---|---|
| The bind address is loopback-only | Network access control | Widening the bind demands authentication, TLS and authorization *before* the change, not after |
| The response is a constant with no request data | Input validation and output encoding | Reading any header, path parameter, query or body creates an injection and validation surface |
| The process owns no state and no user data | Access control, encryption at rest, retention | Introducing a store creates data-subject, encryption, backup and erasure obligations |

The trajectory is recorded as a governance rule rather than a roadmap: `README.md` reads `test project for backprop integration. Do not touch!`, so the absent controls are the complete design, consistent with §5.4.4 and the not-applicable determinations in §6.1.1. Sections §6.4.2 to §6.4.4 document each mandated area against this baseline, recording what exists, what does not, and which enforcement point an operator must therefore supply.


### 6.4.2 Authentication Framework

No authentication framework exists. Identity is not established, asserted, transmitted or verified anywhere in the baseline, and the handler does not read a single byte of the request, so no credential could be presented to it in the first place.

#### 6.4.2.1 Identity Management

The system has no concept of a principal. The handler is declared as `(req, res) => { … }` (`server.js` line 6) and `req` is never referenced in the body, so no header, cookie, query parameter or path segment is inspected; `res.statusCode = 200`, one header and one `res.end` (lines 7–9) are the entire application behaviour. Every caller — `curl`, a test harness, a browser on the same host — receives byte-identical output, and nothing in the response distinguishes one caller from another.

| Identity-management function | Present | What the baseline does instead | Evidence |
|---|---|---|---|
| Principal identification (user, service, client) | No | No principal exists; the caller is an anonymous TCP peer | `server.js` lines 6–10; `req` unused |
| Credential ingestion (`Authorization`, API key, client certificate) | No | No header is read; no TLS, so no client certificate could arrive | `server.js`; no `https`, `tls` or `req.headers` reference in the tree |
| Directory or identity-provider integration (LDAP, OIDC, SAML, Auth0) | No | No outbound socket is ever opened, so no identity provider could be reached | zero `http.request`, `fetch`, `axios` or driver references; no dependency |
| User store or account lifecycle | No | No file, database or cache is opened | no `fs` reference; no store dependency |
| Identity propagated to downstream systems | No | There is no downstream system | zero outbound calls; §6.1.2.2 |

`LoginTest.java` does not contradict this finding; it illustrates it. The file declares `package com.blitzyTest` and `public class LoginTest` with a `main` whose body is the single bare identifier `Web` (line 7), no `import` statements, no annotations and no WebDriver or JUnit dependency in any manifest. It does not compile, it belongs to no test framework, and there is no login flow in this repository for it to exercise. Its name records an intent to test authentication in some other system, not an authentication capability here.

Because no identity exists, the security-relevant consequence is precise: attribution is impossible. The service cannot distinguish a legitimate operator's smoke test from an unwanted local request, and no log line records who called (see §6.4.3.5).

#### 6.4.2.2 Multi-Factor Authentication

Multi-factor authentication is absent, and it is unreachable by construction rather than merely unimplemented: a second factor presupposes a first one.

| MFA element | Present | Reason it cannot exist here |
|---|---|---|
| Password or first knowledge factor | No | No credential store or verification step exists |
| TOTP/HOTP generator or validator | No | No crypto library is present or permitted; zero dependencies |
| Push, SMS or e-mail second channel | No | The process opens no outbound connection, so it cannot dispatch a challenge |
| Hardware token or WebAuthn | No | No TLS and no browser-facing surface; the endpoint serves plain text |
| Recovery codes or fallback factor | No | Nothing to recover |

The compensating judgement is that the value protected by the endpoint is a constant 14-byte greeting. Introducing a second factor would add operational cost and a credential store to protect a string that is already public in `server.js`. Should the endpoint ever front sensitive data, MFA belongs at an external identity provider rather than in this module, because the module has no session layer to attach a step-up challenge to.

#### 6.4.2.3 Session Management

The system is sessionless at every layer it controls. Measured across five request shapes — `GET /`, `POST /anything`, `OPTIONS` with an `Origin` header, `HTTP/1.0`, and a request carrying a body — no response contained a `Set-Cookie` header or any other session identifier. The response header block is fixed: `Content-Type`, `Date`, `Connection`, `Keep-Alive: timeout=5`, `Content-Length: 14`.

| Session concern | Present | Observation |
|---|---|---|
| Session issuance and identifier generation | No | No `Set-Cookie`, no token, no hidden field; nothing to issue |
| Session store (memory, file, database, cache) | No | No store is opened; the process holds only two constants and a string literal |
| Session lifetime, idle timeout, absolute expiry | No | No session exists, so no lifetime applies; `Keep-Alive: timeout=5` is a TCP connection idle limit, not a session |
| Logout, revocation, fixation defence, concurrent-session limits | No | Nothing to revoke or rotate |

Connection reuse deserves a clear distinction from a session: keep-alive holds a TCP socket open for roughly five idle seconds so that multiple requests share one connection, and it grants no continuity of identity because there is none to continue. The absence of sessions also removes an entire class of defects — fixation, cookie theft, CSRF against cookie-bearing endpoints, cross-site cookie leakage — because no browser-held state is ever created. The trade-off is that each request must be evaluated in isolation, which is possible only because every request receives the same answer.

#### 6.4.2.4 Token Handling

No token is issued, accepted, validated, refreshed, revoked or stored. There is no JWT library, no signing key, no `Authorization` header parse and no bearer-token code path; a request that includes an `Authorization` header is treated exactly like one that does not, and its content is discarded unread.

| Token lifecycle stage | Present | Consequence |
|---|---|---|
| Issuance and signing | No | No key material, therefore no signing algorithm to misconfigure (`alg: none`, key confusion) |
| Transmission and storage | No | No cookie, no header parsing, no client-side storage |
| Validation (signature, issuer, audience, expiry) | No | Nothing presented is trusted or parsed |
| Refresh, rotation, revocation | No | No long-lived secret exists; nothing to rotate after an incident |

Because no token exists, the standard token threats have no foothold: there is no algorithm confusion, no key leakage, no replay of a stolen assertion and no expiry-window misconfiguration. The corresponding risk is total absence of proof of origin if the endpoint ever guarded anything of value; that is the trigger recorded in §6.4.1.3, not a latent gap in the current design.

#### 6.4.2.5 Password Policies

No password is collected, stored, verified or reset, so no password policy is enforced and none is needed. The tree contains no user table, no hash column, no `crypto` reference and no dependency capable of hashing; a search of all 11 tracked files for `bcrypt`, `argon`, `scrypt`, `pbkdf`, `salt`, `password` and `passwd` returns zero matches, and a byte-level scan of every asset for credential-shaped material finds none.

| Password-policy domain | Present | Applicable standard practice for any future implementation |
|---|---|---|
| Storage and hashing (algorithm, cost, salting) | No | Delegate authentication to an external identity provider; if credentials must be stored locally, use a memory-hard KDF (Argon2id or bcrypt) with per-user salt, never a fast hash |
| Composition, length and expiry rules | No | Prefer a length floor with no forced rotation, screening against breached-password lists |
| Reset, recovery and lockout | No | Out of scope while no account exists; requires an out-of-band channel the process cannot currently provide |
| Credential transmission | No | Requires TLS before any credential crosses the wire; plaintext HTTP is the present transport (§6.4.4.4) |

The absence of a password policy is therefore a statement about scope, not a control weakness: there is no credential to protect, and the module's single exported behaviour is a constant string that is already visible in source. Sections §6.4.3 and §6.4.4 continue the assessment with authorization and data protection, and §6.4.5.1 shows in one diagram why the authentication path consists of a loopback check and nothing else.


### 6.4.3 Authorization System

No authorization system exists in the application layer. There is no role model, no permission set, no resource-level check and no policy engine; the only authorization decision in the system is made by the operating system's network stack, which admits same-host peers and refuses everyone else.

#### 6.4.3.1 Role-Based Access Control

There are no roles, no role assignments and no role-evaluation code. A role model requires a subject to assign a role to; §6.4.2.1 establishes that no subject exists.

| RBAC element | Present | Observation |
|---|---|---|
| Role definitions (admin, reader, service) | No | No enumeration, constant, table or configuration entry defines a role |
| Role-to-principal binding | No | No principal exists to bind |
| Role-to-permission mapping | No | No permission set exists to map |
| Enforcement of role at request time | No | The handler contains three statements and no branch |

The nearest structural analogue is the host trust boundary: every process able to reach `127.0.0.1:3000` holds the only role that exists — unconditional reader of a constant greeting. It is not a role in any enforceable sense, because nothing distinguishes two local callers and nothing could deny one of them.

#### 6.4.3.2 Permission Management

No permissions are managed, granted, delegated, reviewed or revoked. There is no administrative interface, no configuration file read at startup, no environment variable consulted and no permission table anywhere in the tree; a search of every tracked file for `role`, `permission`, `privilege`, `acl` and `rbac` returns no match other than the words "Technology" inside `industry.csv` (a taxonomy entry) and "log" inside the `console.log` call.

| Permission-management function | Present | Consequence |
|---|---|---|
| Grant, delegate, review, revoke | No | No privilege can escalate or be over-granted, because none is recorded |
| Administrative surface or management endpoint | No | Nothing to authenticate to, so no administrative plane needs protection |
| Configuration-driven policy (file, environment, remote) | No | Policy cannot be changed without a source change and a new commit |
| Segregation of duties | No | The operating-system user that runs the process holds every capability the service has |

The last row is the operative one for an operator. The process runs with the identity of whoever launched `node server.js`, and that identity's file, network and signal rights are the service's effective rights. Least privilege is therefore achieved by running the process as an unprivileged account rather than by any code-level control.

#### 6.4.3.3 Resource Authorization

There is exactly one resource — the HTTP exchange itself — and it is authorized for every caller that reaches the socket, regardless of method, path, headers or body. This was measured rather than inferred:

| Request issued | Application response | Authorization decision implied |
|---|---|---|
| `GET /` | `200`, `text/plain`, 14 bytes | Allowed |
| `POST /anything` with a 5-byte body | `200`, identical 14 bytes; body ignored | Allowed — method and path are irrelevant |
| `OPTIONS /` with `Origin: http://evil.example` | `200`, identical body, no `Access-Control-Allow-Origin` | Allowed — no origin-based rule exists |
| `GET /` over HTTP/1.0 | `200`, `Connection: close` | Allowed — protocol version is irrelevant |

Two negative facts complete the picture. There is no object identifier in the request path, so horizontal privilege escalation (accessing another subject's object) has no subject and no object. There is no privileged operation, so vertical escalation has nothing to escalate to. The only reachable "resource" is a string literal compiled into `server.js` line 9 that is equally visible to anyone who can read the repository, which is why treating it as unclassified and universally readable is not a disclosure of anything.

#### 6.4.3.4 Policy Enforcement Points

Three enforcement points exist, none of them in application code. Each was verified directly, and each denies or admits at a different layer:

| Enforcement point | Decision it makes | Measured evidence |
|---|---|---|
| Kernel socket binding (`127.0.0.1`) | Off-loopback peers are refused before the process is involved | `LISTEN` on `0100007F:0BB8` in `/proc/net/tcp`; connect to the host's own routable address `100.64.48.14:3000` refused, `curl` exit `7`, while `127.0.0.1:3000` returned `200` |
| Node.js HTTP parser (runtime, not application) | Requests that violate HTTP framing are rejected | `400 Bad Request` with `Connection: close` for a malformed request line and for HTTP/1.1 without `Host`; `431 Request Header Fields Too Large` for a 20 KB header; valid requests pass through untouched |
| Operating-system process identity | Only processes running on the host can attempt a connection at all | The bind address admits no other source; no authentication in the process to distinguish those processes |

```text
// server.js lines 6-10 - the whole request path, with no decision in it
const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Hello, World!\n');
});
```

The deployment sequence matters as much as the list. The loopback decision is taken at bind time and cannot be renegotiated per request; the parser decision is taken before the handler is invoked and is never revisited; no third decision follows. A request therefore passes exactly two gates and then receives the only response that exists. This is the enforcement model that §6.4.5.2 diagrams, and it is why the system has no application-level denial path — no `401`, `403`, `404` or `429` is reachable in any input.

#### 6.4.3.5 Audit Logging

There is no audit trail. The system contains one output statement, `console.log` in the listen callback (`server.js` line 13), which prints `Server running at http://127.0.0.1:3000/` exactly once per process. Nothing is logged per request, so no record of a request's time, source, method, path, headers or outcome exists anywhere.

| Audit requirement | Present | Consequence |
|---|---|---|
| Who performed an action | No | No principal exists to attribute, and no identifier is captured |
| What was accessed and when | No | No per-request logging; request volume and timing are unknowable from inside the process (§5.4.2) |
| Outcome of the action | No | Every outcome is the same `200`, so there is nothing to distinguish |
| Tamper-evident retention and review | No | Output is unstructured stdout, transient, with no file, rotation, retention or forwarding |

Two secondary facts bear on auditability. First, the only other output the process can emit is Node's stderr crash trace on a bind or module error, which is unformatted and discloses local filesystem paths — a diagnostic disclosure rather than an audit record, and the one place where the system leaks internal detail. Second, because the bind address is loopback-only, the population that could act is already restricted to local processes, so forensic reconstruction falls back to operating-system facilities (process accounting, shell history, auditd or equivalent) that the repository neither configures nor references. The audit posture is therefore hosted entirely outside the application, and an operator requiring attribution must obtain it from the host, not from this service.


### 6.4.4 Data Protection

The system processes no user data, stores no state and transmits a constant string over a loopback socket in plaintext. Data protection therefore reduces to three facts: nothing sensitive is collected, nothing is persisted, and the only transport is unencrypted but unreachable from off-host.

#### 6.4.4.1 Encryption Standards

No cryptographic operation is performed anywhere in the baseline. A search of every tracked file for `crypto`, `encrypt`, `decrypt`, `hash`, `cipher`, `cert`, `tls`, `ssl` and `https` returns zero matches; `server.js` requires only the core `http` module (line 1), never `https` or `crypto`, and the manifest declares no cryptographic dependency.

| Encryption domain | Standard applied | Present | Evidence |
|---|---|---|---|
| Data in transit | TLS 1.2+ with HSTS would be the baseline in a networked service | No | Plain HTTP/1.1 on loopback; response headers contain no `Strict-Transport-Security`; no `https` module used |
| Data at rest | AES-256 or platform-managed volume encryption for stored data | Not applicable — nothing is written | No `fs`, no database, no cache, no temp file; the process holds only constants and a literal |
| Hashing of credentials or identifiers | Memory-hard KDF for passwords, SHA-256+ for integrity | No credential hashing exists | No hash call in the tree; §6.4.2.5 |
| Fixture assets on disk | Encryption at rest is the operator's choice | Not encrypted — and unencrypted by the repository | `100Pages.pdf` (9,456,545 bytes) contains no `/Encrypt` dictionary; `sample.doc` (98,304 bytes) is a plain OLE2 stream; `industry.csv`, `demo.jpg` and the manifests are plain files |

The absence of transport encryption is a deliberate consequence of scope rather than an oversight: every byte crosses a loopback interface that never reaches a network device, so there is no passive-capture or on-path position to defend against. The moment the bind address widened, that reasoning would collapse and TLS would become mandatory — the change-control rule recorded in §6.4.1.3 and §6.4.7.

#### 6.4.4.2 Key Management

There is no key management because there is no key. The repository holds no private key, certificate, symmetric secret, API token, signing secret or trust store, and a byte-level scan of all 11 tracked files for `BEGIN RSA PRIVATE KEY`, `BEGIN PRIVATE KEY`, `password`, `secret`, `token`, `apikey` and `bearer` finds no credential material.

| Key-management function | Present | Observation |
|---|---|---|
| Key generation, storage, rotation, destruction | No | No key exists at any lifecycle stage |
| Certificate provisioning and renewal | No | No `https` listener, no certificate file, no ACME client |
| Secret distribution (vault, KMS, environment, file) | No | No `.env`, `.npmrc`, `.nvmrc` or configuration file exists; `server.js` reads no environment variable |
| Secret scanning of history | Effectively satisfied | Nothing to find at `c82e433`; the remote history contains no credential, so no rotation or history rewrite is owed |

The practical benefit is that there is no secret to leak, no rotating credential to expire and no secret-sprawl surface in CI, container images or logs. The practical constraint is that any future secret — a token, a certificate, a database password — has no established delivery mechanism in this repository. It would need one, introduced deliberately rather than by committing a value.

#### 6.4.4.3 Data Masking Rules

No masking, redaction, tokenisation or pseudonymisation logic exists, and none is required on the request path: the response body is the fixed literal `Hello, World!\n` — 14 bytes with `Content-Length: 14` measured on every probe — and the handler returns before any data source is touched. No personal data is read, written, logged or transmitted by the running service.

| Data class | Contents | Sensitivity | Protection applied |
|---|---|---|---|
| Runtime payload | The literal greeting in `server.js` line 9 | Public by design — visible in source | None needed; sent to every same-host caller |
| Fixture corpus | `100Pages.pdf`, `demo.jpg`, `sample.doc`, `industry.csv` | Public reference material: an IEEE conference-paper template with fictional authors, an unencrypted multi-page PDF, a JPEG and a 45-entry industry taxonomy | Not served by the service; no code references them, so they never leave the host |
| Source and manifests | `server.js`, `package.json`, `package-lock.json`, `README.md`, `LoginTest.java` | Public — MIT-licensed repository | None; versioned in Git |
| Placeholders | `test.py.txt`, `test.txt.txt` (0 bytes each) | Empty | None |
| Operational output | The readiness line and Node's stderr crash trace | Low, with one exception: the trace discloses local filesystem paths | Redaction rule: keep the process's stderr on the host, and never ship raw traces to a shared channel |

The one genuine masking rule that follows from the code is the last row. Because the handler logs nothing, the risk of leaking request content is nil; because the runtime prints a full stack with absolute paths on a fatal error, trace handling — not payload handling — is the disclosure surface an operator must control. That rule is stated formally in §6.4.7 and the competing claims about log content are reconciled in §5.4.2.

#### 6.4.4.4 Secure Communication

Communication is plaintext HTTP/1.1 over TCP on the loopback interface, and the measured response carries no security headers of any kind. The complete header set emitted for `GET /` was `Content-Type: text/plain`, `Date`, `Connection: keep-alive`, `Keep-Alive: timeout=5` and `Content-Length: 14`; the application sets exactly one of them (`server.js` line 8).

| Hardening header or control | Present | Measured consequence |
|---|---|---|
| `Strict-Transport-Security` | No | No TLS to enforce; irrelevant over loopback, mandatory if the bind widens |
| `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` | No | Browser-renderable content is never served: the body is `text/plain`, so no script, frame or style context exists |
| `Access-Control-Allow-Origin` (CORS) | No — and no wildcard either | Cross-origin browser reads are denied by the absence of any `Access-Control-*` header, verified with an `OPTIONS` request carrying `Origin: http://evil.example` that returned `200` with no CORS headers |
| Host-header validation | Enforced by the runtime, not the application | HTTP/1.1 request without `Host` returned `400 Bad Request` with a chunked empty body |

Two properties make this acceptable in scope. First, there is no confidentiality requirement to breach: the payload is a public constant. Second, there is no discoverable off-host path: the socket is bound to `127.0.0.1`, and a connection attempt to the host's routable address was refused at the kernel. The exposure is therefore *host-local plaintext*, and the compensating control is the bind constant rather than any header or cipher suite.

#### 6.4.4.5 Compliance Controls

No regulated data is processed, so no framework imposes a control obligation on the running service. The classification below states applicability and the obligation that survives anyway, because a system with no controls still transfers duties to its operator.

| Framework or obligation | Applicability | Basis | Residual obligation |
|---|---|---|---|
| GDPR / data-subject rights | Not applicable | No personal data is collected, stored or processed; the corpus holds fictional author names in a template | None while the corpus is unserved; obligations begin if any user data is ever accepted |
| PCI DSS | Not applicable | No cardholder data, no payment path, no account | None |
| HIPAA / PHI | Not applicable | No health data, no covered entity relationship | None |
| SOC 2 / ISO 27001 controls | Not claimed | No control documentation, no monitoring, no access review exists in the repository | Operator attests on the host, not the service |

Three properties support the not-applicable position and are themselves the only compliance-relevant facts in the tree: the repository declares the MIT licence (`package.json` line 10) with no third-party dependency licences to reconcile; it contains no CI pipeline, dependency-scanning job or vulnerability-disclosure document, which is consistent with a dependency-free module; and the process writes nothing, so there is no retention schedule, erasure procedure or backup containing data to govern. Where compliance work does remain, it is host-level — operating-system patching, local account hygiene, network isolation of the host and supervision of the process — and §6.4.8 records it as inherited operator requirements rather than as application controls.


### 6.4.5 Security Flow and Zone Diagrams

The three diagrams below record the security model as it is, not as it would be for a networked service. Each shows the full path an attempt takes, the point at which it is decided, and the stages a conventional architecture would place where this system has nothing.

#### 6.4.5.1 Authentication Flow Diagram

The flow has no authentication stage. A request either reaches the process — in which case no credential, token, session or header is examined — or it is refused by the kernel or the HTTP parser before the handler runs.

```mermaid
flowchart TD
    Peer["Any client attempting a connection"] --> Scope{"Loopback scope check<br/>kernel, bind 127.0.0.1:3000"}
    Scope -->|"off-loopback peer"| Denied["Connection refused<br/>no bytes reach the process"]
    Scope -->|"same-host peer"| Framing{"HTTP framing valid<br/>Node.js parser"}
    Framing -->|"malformed request line<br/>or missing Host"| BadRequest["400 Bad Request<br/>Connection close"]
    Framing -->|"header block above the runtime limit<br/>measured 431 at a 20 KB header"| TooLarge["431 Request Header<br/>Fields Too Large"]
    Framing -->|"valid"| Handler["Handler runs, server.js lines 6-10<br/>req object never read"]

    subgraph AbsentStage["Authentication stage - absent from the code"]
        NoCredential["No credential examined<br/>Authorization header is not parsed"]
        NoProvider["No identity provider, session or token issued"]
        NoCredential --> NoProvider
    end

    Handler -.->|"control passes through unconditionally"| NoCredential
    NoProvider -.->|"caller remains anonymous"| Response["200 OK, text/plain<br/>Hello, World! in 14 bytes"]
```

Read as a security control, the diagram's important property is that the two gates it does contain are both outside the application. The loopback check is performed at bind time and cannot be renegotiated per request; the framing check is performed by the maintained runtime before the handler is invoked. No gate consults an identity, so the "anonymous caller" outcome is the only reachable one.

#### 6.4.5.2 Authorization Flow Diagram

Every branch of the request space funnels into the same allow decision, because the handler contains no branch at all. The diagram makes the funnel explicit so a reader can see that a denial response is not merely unimplemented but unreachable.

```mermaid
flowchart TD
    Req["Request admitted by the kernel and the parser"] --> Read["Application reads the request object"]
    Read --> NotRead["Nothing: req is unused in the handler body"]

    subgraph UniformAllow["Every shape of request maps to one outcome"]
        NotRead --> GetPath["GET /"]
        NotRead --> PostPath["POST /anything with a 5-byte body"]
        NotRead --> OptionsPath["OPTIONS with Origin evil.example"]
        NotRead --> Http10Path["HTTP/1.0 GET /"]
        GetPath --> Allow["Authorization decision: allow<br/>no role lookup, no policy evaluation"]
        PostPath --> Allow
        OptionsPath --> Allow
        Http10Path --> Allow
    end

    Allow --> Resp["200 OK, text/plain, 14 bytes"]
    Resp --> Unreachable["Never reachable by any input:<br/>401, 403, 404, 429, 503"]
```

The only denials in the system are generated before this flow begins, by the kernel (`ECONNREFUSED` to an off-loopback peer) and by the runtime (`400`, `431`). Both are transport-level refusals of malformed or misplaced traffic, not authorization decisions about a principal acting on a resource.

#### 6.4.5.3 Security Zone Diagram

The service occupies four zones, and the perimeter sits between the host and everything else rather than around the process. Inside the host, Zone C holds no trust check of its own; Zone A has no route to it.

```mermaid
flowchart LR
    subgraph OffHost["Zone A - off-host network"]
        Remote["Remote client or scanner"]
        Refused["Connection refused at the kernel<br/>measured against the host routable address"]
        Remote -->|"targets the host routable address"| Refused
    end

    subgraph HostOS["Zone B - host boundary - the effective security perimeter"]
        LocalProc["Any local process or user<br/>fully trusted, no credential required"]
        subgraph ProcZone["Zone C - service process - no internal trust checks"]
            Listener["Listener on 127.0.0.1:3000<br/>plaintext HTTP"]
            HandlerZone["Handler returns a constant<br/>no identity, no policy, no request log"]
            Listener --> HandlerZone
        end
        HostLogs["Operating-system facilities<br/>process accounting, socket owners"]
        LocalProc -->|"TCP connect on loopback"| Listener
        HandlerZone -.->|"no application log is written"| HostLogs
    end

    subgraph SupplyZone["Zone D - supply chain - zero runtime dependencies"]
        Repo["Git tree at c82e433<br/>11 tracked files, no secrets"]
        Integrity["Integrity asserted by per-file sha256 digests"]
        Repo --> Integrity
    end

    Integrity -->|"operator runs node server.js from the checkout"| LocalProc
```

Three readings follow directly from the zones. First, Zone A is sealed: the refused connection is the security control, and it is enforced by the operating system, which is why the bind constant is treated as security-critical in §5.4.4. Second, Zone C has no internal perimeter — no trust boundary separates the listener from the handler, because there is no privileged operation behind it to protect. Third, Zone D is the only zone whose compromise would persist: a modified checkout changes the code that runs, and the digest comparison against `c82e433` is the detection mechanism (§2.4.5, §6.4.7).


### 6.4.6 Security Control Matrix

The matrix consolidates the control state across all three mandated areas. Each row records the control, whether it is implemented, where it is enforced, and the evidence on which the finding rests, so that absence is documented with the same rigour as presence.

#### 6.4.6.1 Identity and Access Controls

| Control | State | Enforced at | Evidence |
|---|---|---|---|
| Principal identification | Absent | — | `server.js` lines 6–10; `req` unused, so no header is read |
| Credential verification | Absent | — | No credential, hash or user store in any tracked file |
| Multi-factor authentication | Absent | — | No OTP, WebAuthn or notification channel; no outbound socket |
| Session issuance and expiry | Absent | — | No `Set-Cookie` in any of five measured request shapes |
| Token validation and rotation | Absent | — | No token, key or JWT dependency; no `Authorization` parse |
| Role-based access control | Absent | — | No role, permission or policy construct anywhere in the tree |
| Resource-level authorization | Absent | — | `POST /anything`, `OPTIONS` with an `Origin` header and `GET /` all return the same `200` |
| Network access control | **Implemented** | Kernel socket bind, `server.js` line 3 + line 12 | `LISTEN` on `0100007F:0BB8`; routable-address connect refused (`curl` exit `7`) |

#### 6.4.6.2 Transport and Data Controls

| Control | State | Enforced at | Evidence |
|---|---|---|---|
| Transport encryption (TLS) | Absent | — | Plain HTTP/1.1; no `https`, `tls` or certificate reference in the tree |
| Response hardening headers | Absent | — | Measured header block: `Content-Type`, `Date`, `Connection`, `Keep-Alive`, `Content-Length` only |
| CORS restriction | Absent, and effectively closed | — | No `Access-Control-Allow-Origin` header is emitted for any origin |
| Host-header validation | **Implemented** | Node.js runtime parser | HTTP/1.1 request without `Host` returned `400 Bad Request` |
| Request-framing validation | **Implemented** | Node.js runtime parser | Malformed request line → `400`; 20 KB header → `431` |
| Data-at-rest encryption | Not applicable | — | Nothing is written; no `fs`, database or cache access |
| Key and secret management | Not applicable | — | No key, certificate, secret or `.env` file exists at any commit |
| Payload confidentiality | Satisfied by content class | — | Body is the public constant `Hello, World!\n`, 14 bytes |
| Sensitive-data masking | Not applicable on the request path | — | No personal data is read, echoed or logged; the only disclosure surface is a crash trace with local paths |
| Retention and erasure | Not applicable | — | No persisted record exists to retain or erase |

#### 6.4.6.3 Platform and Process Controls

| Control | State | Enforced at | Evidence |
|---|---|---|---|
| Audit logging of access | Absent | — | One `console.log` at startup (`server.js` line 13); no per-request output |
| Request-rate limiting | Absent | — | No counter, throttle or `429` path; bursts of 1,000 concurrent requests all returned `200` (§6.1.3.5) |
| Error-response information discipline | Implemented by delegation | Node.js runtime | `400`/`431` bodies are empty with `Connection: close`; no stack, version or framework fingerprint (no `X-Powered-By`) |
| Third-party supply chain | Minimised | Repository scope | Zero dependencies; `package-lock.json` has a single root entry and no `resolved` or `integrity` record |
| Integrity verification | **Implemented** | Git plus recorded digests | 11 tracked files at `c82e433`; per-file sha256 values recorded in §2.4.5 and §6.4.9 |
| Immutability of the bind constant | **Implemented** | Source code | `const hostname` on line 3; no environment or configuration input exists |
| Least privilege of the process | Operator responsibility | Host | The process runs as whoever launched it and opens no file, no outbound socket and no privileged port |

**Reading the matrix.** Six controls are implemented, ten are absent, and six are not applicable under the data classification in §6.4.4.3. The count matters less than the shape: every implemented control is either a property of the source (`hostname` constant, absence of dependencies), a property of the runtime (framing and `Host` validation, error discipline) or a property of the host (the bind and the process identity). Not one is an application-layer security control, which is the precise sense in which a security architecture is not applicable here.


### 6.4.7 Security Policies

The policies below are the security rules this repository actually imposes. Each is verifiable against the committed tree, so a reviewer can check compliance without interviewing an owner. They are stated as obligations on future changes, because the baseline already satisfies every one.

#### 6.4.7.1 Bind Address and Exposure Policy

| Policy | Rule | Rationale | Verification |
|---|---|---|---|
| SP-01 | The listener must remain bound to `127.0.0.1`; no wildcard, routable or `0.0.0.0` address is permitted | Loopback confinement is the only access control in the system | `hostname` constant on `server.js` line 3; `LISTEN` row must read `0100007F:0BB8` |
| SP-02 | Any change to the bind address is a security review, not a configuration change | A widened bind exposes an unauthenticated plaintext endpoint with no credential to add after the fact | `README.md` governance rule; §5.4.4; §6.4.1.3 |
| SP-03 | Authentication and TLS must precede, not follow, any widening of the bind or any exposure through a proxy or tunnel | The system has no mechanism to add later, so ordering is the only safe control | no auth, session, token or TLS construct exists in the tree |

#### 6.4.7.2 Input Handling Policy

| Policy | Rule | Rationale | Verification |
|---|---|---|---|
| SP-04 | The handler must not read, echo or persist request content unless validation is introduced with it | Reading a header, path, query or body creates an injection and validation surface the module does not have | `req` is unused in `server.js`; no `fs` or `eval` reference |
| SP-05 | Request parsing and framing rejection stay delegated to the maintained Node.js runtime | Handlers that parse HTTP themselves reintroduce defects the runtime already prevents | `400` on malformed request line and missing `Host`; `431` on an oversized header |
| SP-06 | No response may include a stack trace, framework fingerprint or internal path | Disclosure of internals is the only information-leak channel an attacker could use | no `X-Powered-By`; runtime errors are empty bodies |

#### 6.4.7.3 Secret and Dependency Policy

| Policy | Rule | Rationale | Verification |
|---|---|---|---|
| SP-07 | No credential, key, certificate or token may be committed; configuration must not be introduced through an untracked `.env` | There is no rotation mechanism and no secret store in this repository | ref-wide search finds no credential material; no `.env`, `.npmrc` or `.nvmrc` exists |
| SP-08 | Runtime dependencies must remain zero unless a change is explicitly justified | Every dependency adds upgrade, licence and vulnerability obligations the project has none of today | `package.json` has no `dependencies`; `package-lock.json` holds only the root entry |
| SP-09 | A committed change must preserve the constant response contract (`200`, `text/plain`, 14 bytes) | Consumers and fixtures depend on byte-identical output; a contract change is a behavioural change | `server.js` lines 7–9; `Content-Length: 14` measured |

#### 6.4.7.4 Operational and Logging Policy

| Policy | Rule | Rationale | Verification |
|---|---|---|---|
| SP-10 | The process must run under an unprivileged host account, since its rights are the service's effective rights | No application-level authorization exists to bound what the process may do | §6.4.3.2; the process opens no privileged port |
| SP-11 | Stderr crash traces stay on the host; they must not be forwarded to shared or third-party channels | Traces are the only internal-detail disclosure the system can produce | §5.4.2; §6.4.4.3 |
| SP-12 | Attribution and anomaly detection must be obtained from host facilities, not from the service | The service logs nothing per request, so it can neither attribute nor detect | single `console.log` at `server.js` line 13; §6.4.3.5 |
| SP-13 | Integrity of the checkout must be verified by digest against `c82e433` before the process is trusted | The supply chain has no signature or CI gate; the digest is the only detection control | §2.4.5 digests; `git status` on the working tree |

**Enforcement model.** None of these policies is enforced by code, and that is consistent with the system's size: a policy that would need a mechanism belongs to the host, the repository review process or the operator. Their value is that each maps to a one-command verification, so a security review of this repository takes minutes rather than an audit cycle — read `server.js`, confirm the bind constant, run the digest comparison, and confirm the manifests declare no dependency.


### 6.4.8 Compliance Requirements

No regulatory framework applies to this service (§6.4.4.5). What remains is a small set of security requirements that the repository must satisfy to sustain its current posture, and a set of obligations it transfers to the operator. Both are listed as traceable requirements so a review can confirm each one against a file or a measurement.

#### 6.4.8.1 Requirements Satisfied by the Baseline

| Requirement | Statement | State | Evidence |
|---|---|---|---|
| SR-01 | The service must not be reachable from another host | Satisfied | Loopback bind, `LISTEN` on `0100007F:0BB8`; routable-address connect refused |
| SR-02 | The repository must contain no credential, key or secret | Satisfied | Ref-wide search for `password`, `secret`, `token`, `apikey`, `BEGIN PRIVATE KEY` returns no match; no `.env` file exists |
| SR-03 | No personal or regulated data may be processed or stored | Satisfied | Constant 14-byte response; no store, no log of request content; §6.4.4.3 classification |
| SR-04 | Untrusted HTTP input must be rejected before application code runs | Satisfied | `400` on malformed request line and missing `Host`; `431` on an oversized header |
| SR-05 | No internal implementation detail may be returned to a client | Satisfied | Empty error bodies; no `X-Powered-By`, no version banner, no stack in a response |
| SR-06 | The dependency graph must remain auditable | Satisfied trivially | Zero dependencies; `package-lock.json` with a single root entry and no `resolved` or `integrity` record |
| SR-07 | The deployed artifact must be identifiable and integrity-checkable | Satisfied | Git commit `c82e433` with 11 tracked files and per-file sha256 digests (§2.4.5) |
| SR-08 | The system must not emit records that outlive the process | Satisfied | Output is transient stdout; no file, no rotation, no retention to govern |

#### 6.4.8.2 Obligations Transferred to the Operator

| Obligation | Why the service cannot discharge it | Where it is recorded |
|---|---|---|
| Host patching and Node.js runtime currency | The module pins no runtime (`engines` absent); the verified host ran Node.js v22.23.5, chosen by the operator | §3.6; SP-10 |
| Local account and process hygiene | The service has no authorization layer, so any local process is trusted in full | §6.4.3.2; SP-10 |
| Network isolation of the host | The loopback bind protects the port, not the host's other services | §6.4.5.3; SP-01 |
| Attribution and monitoring | No per-request logging exists; requests cannot be attributed to a caller | §6.4.3.5; SP-12 |
| Handling of crash output | Traces carry local filesystem paths and must not be forwarded | §5.4.2; SP-11 |
| Change control over security-critical constants | `README.md` forbids modification, but nothing enforces it mechanically | SP-02; SP-13 |

**Audit evidence available on request.** Four artifacts are sufficient to audit this security posture end to end: `server.js` in full (the bind constant, the ignored request object and the single header set are all on 15 lines), the two manifests (proving an empty dependency graph), the contents of `/proc/net/tcp` while the process runs (proving the loopback-only listener), and a digest comparison of the checkout against `c82e433` (proving the reviewed code is the running code). Any claim in §6.4.1 to §6.4.7 can be checked from these four without access to the running system's internals.


### 6.4.9 References

- `server.js` — the only executable file (15 lines, 342 bytes, sha256 `332fc2d04eb5b8f3cb230855457af80d0dfc246f958d6e49615610d656acc2e0`): `require('http')` on line 1, `hostname = '127.0.0.1'` on line 3 and `port = 3000` on line 4, the handler on lines 6–10 with `req` unused and only `Content-Type` set, the `listen` call on line 12 and the single startup `console.log` on line 13. Established the bind constant as the sole access control, the absence of request inspection, sessions, tokens, authorization branches and per-request logging.
- `package.json` — `hello_world@1.0.0`, MIT, author `hxu` (line 9), `main: "index.js"` (absent), placeholder `scripts.test`; established the empty dependency graph, the absence of `engines` and of any security library.
- `package-lock.json` — `lockfileVersion` 3 with a single root entry under `""` and no `resolved` or `integrity` records; confirmed zero installed or resolved packages.
- `README.md` — the two-line governance rule `test project for backprop integration. Do not touch!`; established that the absent controls are the complete design and that bind-address changes fall outside accepted scope.
- `LoginTest.java` — `package com.blitzyTest`, 13 lines, no imports, `main` body consisting of the bare identifier `Web` on line 7; established that no login flow and no test framework exist in this repository.
- `industry.csv` — 45-line `Industry` taxonomy; inspected for embedded credentials or personal data and confirmed to contain neither, and to be referenced by no code.
- `100Pages.pdf` — 9,456,545 bytes, sha256 `9648ff4d5d9d8f1d9ed1a515959ec4df2193df8b1879fc7aadaac2e561b06d11`, `%PDF-1.7` header, 4098 streams, no `/Encrypt` dictionary; established that committed assets are unencrypted at rest and are never served by the process.
- `sample.doc` — 98,304 bytes OLE2, sha256 `9e5046f28fce4054d8902a99988487926f1760774d1ac6de05bfa7aaebc28365`; printable-content inspection identified an IEEE conference-paper template with fictional author names and no credential material, which grounded the data classification in §6.4.4.3.
- `demo.jpg` — 2,123,398 bytes, sha256 `c4e2cb568ecc402379e078e9403275840e1b4c9b03a0b43b146d7623dc72b8bb`; confirmed as an unserved corpus asset.
- `test.py.txt`, `test.txt.txt` — zero-byte files, sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`; confirmed no additional executable or configuration content.
- Repository root (path `""`) — the folder itself: 11 tracked files, all mode `100644`, zero sub-directories, no `.blitzyignore`, no `.env`, `.npmrc` or `.nvmrc`, no `Dockerfile`, CI workflow, dependency-scan or vulnerability-disclosure document, and no certificate or key file.
- `/proc/net/tcp` (verification host) — the `LISTEN` row on `0100007F:0BB8` alongside the refused connection to the host's routable address established the loopback-only listener and its role as the sole policy enforcement point.
- Runtime measurements on the checked-out baseline (Node.js v22.23.5, npm 11.21.3) — response headers for `GET /`, `POST /anything`, `OPTIONS` with `Origin`, `HTTP/1.0` and a bodied request; `400` for a malformed request line and a missing `Host`; `431` for a 20 KB header; `curl` exit `7` for the routable-address connect. These supplied every header, status-code and enforcement claim in §6.4.2 to §6.4.6.
- Ref-wide history search (`git grep` across `refs/heads` and `refs/remotes`) — confirmed that no branch holds authentication, session, token or cryptography code; the only matches are markdown documents on `origin/QA-26-aug-branch` and `origin/blitzy-f2018e61-…` that state the absence of authentication.

No web sources were consulted; every statement derives from the tracked files, from the Git history, or from measurements taken against the checked-out baseline. Cross-referenced specification sections: §2.4 (constraints, byte ledger, per-file digests), §3.6 (deployment and run procedure), §5.4.2 (logging and disclosure surface), §5.4.4 (authentication and authorization posture), §6.1.1 (not-applicable service architecture determination), §6.1.2.2 (absence of outbound calls), §6.1.3.5 (load measurements).


#### 6.4.6.4 Control Tally

Counting row by row across the three tables above gives the authoritative tally; it supersedes the approximate figures quoted in the reading note of §6.4.6.3.

| Domain | Implemented | Absent | Not applicable |
|---|---|---|---|
| 6.4.6.1 Identity and access | 1 — network access control | 7 — identity, credential, MFA, session, token, RBAC, resource authorization | 0 |
| 6.4.6.2 Transport and data | 3 — Host validation, framing validation, payload confidentiality by content class | 4 — TLS, hardening headers, CORS, CORS-adjacent origin policy | 4 — data-at-rest encryption, key management, masking, retention |
| 6.4.6.3 Platform and process | 4 — error discipline, supply-chain minimisation, integrity verification, bind immutability | 2 — audit logging, rate limiting | 0 |

Two rows sit outside the tally because they are not application controls at all: least privilege of the process is transferred to the operator (SP-10, §6.4.2.2), and the disclosure rule for crash traces is a policy rather than a mechanism (SP-11). The totals are 8 implemented, 13 absent and 4 not applicable across 25 evaluated controls, and the composition is what matters: no implemented control lives in application code, which is the concrete basis for the not-applicable determination in §6.4.1.


## 6.5 Monitoring and Observability

### 6.5.1 Applicability Determination and Basic Monitoring Practices

**Detailed Monitoring Architecture is not applicable for this system.** The baseline emits no metric, writes no structured record, propagates no trace context and defines no alert or threshold, and it declares no monitoring dependency of any kind. What exists instead is a small, precisely bounded set of externally observable signals — one startup line, one constant response and one exit status — from which every practical check in this section is derived.

The determination rests on a whole-tree search rather than on inspection of one file. `git grep` was run case-insensitively over all 11 tracked text files for `metric`, `prometheus`, `opentelemetry`, `otel`, `trace`, `span`, `probe`, `monitor`, `alert`, `winston`, `pino`, `sentry`, `datadog`, `statsd`, `newrelic`, `process.on`, `SIGTERM`, `uncaughtException`, `verbose`, `audit`, `dashboard` and `timing`. Every one returned zero matches. The three binary assets (`100Pages.pdf`, `demo.jpg`, `sample.doc`) were additionally scanned with `strings` for `prometheus`, `opentelemetry`, `statsd` and `datadog`, also with zero matches. The only near-misses in the corpus are the words `Healthcare` and `Transportation/Logistics` in `industry.csv` and the `console.log` call in `server.js`.

| Monitoring capability | State at `c82e433` | Evidence |
|---|---|---|
| Metrics exposition (`/metrics` or exporter) | Absent | Zero matches for `metric`, `prometheus`, `opentelemetry`, `statsd`; no dependency in `package.json` |
| Structured or per-request logging | Absent | One `console.log` (`server.js` line 13); stdout stays at 41 bytes across a 200-request burst |
| Distributed tracing and correlation IDs | Absent | No `trace`, `span` or `X-Request-Id` reference anywhere in the tree |
| Alert rules, thresholds, notification channels | Absent | Zero matches for `alert`, `monitor`, `probe`; no configuration file exists to hold a rule |
| Dashboards or probe definitions | Absent | No dashboard export, no `Dockerfile`, CI workflow, Compose file or Kubernetes manifest |
| Health or readiness endpoint | Absent | `/health`, `/healthz`, `/metrics`, `/status`, `/livez`, `/readyz` each return `200`, `text/plain`, 14 bytes — the same greeting as every other path |

Monitoring is nevertheless possible without touching the code, because four signals are observable from outside the process. The table below is the complete inventory; §6.5.3 to §6.5.6 build only on these.

| Signal | Source | Observation method | What it establishes |
|---|---|---|---|
| Readiness line | `console.log` in the `listen` callback (`server.js` line 13) | Capture the process's stdout; the line is exactly 41 bytes and written once, only after a successful bind | That the listener bound, at the moment of startup |
| Greeting response | The handler (`server.js` lines 7–9) for every non-`CONNECT` request | Any HTTP client; `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!\n` | That the process is alive, serving and still conforming to its contract |
| Exit status and stderr trace | Node.js default unhandled `'error'` path | Wait on the child process; a bind conflict yields exit `1` and a 626-byte stack trace naming `EADDRINUSE` | That startup failed, and why |
| Host process facts | `/proc/<pid>/status`, `/proc/<pid>/fd`, `/proc/net/tcp` | Read the procfs entries for the node process id | Resident memory, thread and descriptor counts, and the presence of the loopback listener |

**Why the verdict is "not applicable" and not "not yet built".** A monitoring architecture exists to attribute and aggregate telemetry emitted by an application. This application has one execution path of three statements, no outbound call, no state and no branch, so there is nothing to instrument that a single request-level probe does not already reveal. The repository also forecloses building toward one: `README.md` reads `test project for backprop integration. Do not touch!`, and the zero-dependency manifests (`package.json` declares no `dependencies`; `package-lock.json` holds only the root entry under `""`) exclude even an agent library. The position matches the not-applicable determinations in §5.4.1, §6.1.1 and §6.4.1.

**The basic monitoring practices that are followed instead.** Each is a deliberate operator practice over the signals above, chosen because no code change is permitted and none is needed.

| Practice | Mechanism | What it detects |
|---|---|---|
| Black-box liveness probe | A timed `GET` to `http://127.0.0.1:3000/` expecting `200` with a 14-byte `text/plain` body, run on a fixed interval | Process death, a non-listening port, a hijacked port, a contract regression |
| Startup readiness assertion | Match the captured first stdout line against `Server running at http://127.0.0.1:3000/` (41 bytes) | A process that started but never bound |
| Exit-status surveillance | Record the exit code and retain stderr on the host | `EADDRINUSE` bind conflicts, `MODULE_NOT_FOUND`, signal termination (`143` for `SIGTERM`) |
| Host resource sampling | Read RSS, `Threads` and the descriptor table from procfs for the node pid | Memory growth, descriptor exhaustion, unexpected thread or socket growth |
| Contract and corpus integrity check | Compare status, `Content-Type` and `Content-Length` per probe; compare `sha256` digests of the checkout against the values recorded in §2.4.5 | A modified checkout or a substituted service on port 3000 |
| Crash-output custody | Keep stderr on the host; never forward the raw trace (policy SP-11 in §6.4.7) | Prevents disclosure of absolute filesystem paths while preserving diagnostics |

**Boundary conditions that would make a monitoring architecture applicable.** The verdict is proportionate only while the invariants below hold, and each is recorded as a design constraint elsewhere.

| Change | Why monitoring would then be required |
|---|---|
| Any widening of the bind address beyond `127.0.0.1` | Requests would become unattributable and unaccountable from a network the operator does not control (§5.4.4, §6.4.7) |
| Introduction of an outbound dependency | A call that can fail, be retried or be slow requires latency, error-rate and dependency-health telemetry (§6.1.2.2) |
| Introduction of request state, a store or a session | Capacity, saturation and data-integrity metrics become necessary; none exists today (§6.1.4.3) |
| A second deployable unit or a second instance | Per-instance aggregation, correlation and instance-level health cannot be derived from one probe on one port (§6.1.3.1) |

Because none of those conditions holds, the remainder of this section documents each mandated monitoring area against the baseline as it is: what exists, what does not, and the external practice that substitutes. Absences are stated with evidence so a reader can distinguish "not required" from "not implemented".


### 6.5.2 Monitoring Infrastructure

#### 6.5.2.1 Metrics Collection

No metric is collected, aggregated or exposed by the system. There is no counter, timer, gauge or histogram in `server.js` — the file contains one `require`, two constants, three response statements and one `listen` call — and no metrics library appears in either manifest. Node's own instrumentation surfaces (`perf_hooks`, `process.memoryUsage()`, `process.uptime()`, `server.getConnections()`) are all available in the runtime and all unused; a search of the tree for `timing`, `metric` and `perf` returns nothing.

Consequently every metric is derived from outside the process. The table below is the exhaustive set of derivations available at the baseline, and every metric definition in §6.5.6.1 is drawn from one of them.

| Signal origin | Collection mechanism | Metrics derivable |
|---|---|---|
| HTTP response | Timed client request to `127.0.0.1:3000`; record status, `Content-Type`, `Content-Length` and time to first byte | Probe success ratio, response latency, contract conformance |
| Response `Date` header | Read on every response | A server-side timestamp per request, the only time record the system emits |
| Process table entry in procfs | Read `/proc/<pid>/status` | Resident memory (`VmRSS`), thread count, peak memory (`VmPeak`) |
| Descriptor table in procfs | Count entries in `/proc/<pid>/fd` | Descriptor inventory; measured 22 and unchanged after 50 sequential requests |
| Socket table in procfs | Inspect `/proc/net/tcp` for state `0A` | Listener presence on `0100007F:0BB8` and the absence of any other bound port |
| Child process status | Wait on the spawned process | Last exit code (`0`, `1`, `143` observed) and the presence of a stderr trace |
| Captured stdout | Byte count and content match | Readiness-line presence and the 41-byte invariant |

Two properties of that list matter for design. First, derivation is asynchronous and external: an observer samples the service, and its own clock and correctness govern the metric, so measurement error belongs to the collector rather than to the system. Second, nothing derivable is cumulative — the service holds no counters, so a request count can only be a count of successful probes, never a count of served requests. The gap is unavoidable and is stated again in §6.5.6.2.

The `Date` header deserves its own note because it is the one piece of server-generated telemetry the system produces. Every measured response carried a `Date` value (`Mon, 14 Dec 2026 08:04:22 GMT` in the sample), generated by the Node.js runtime and therefore reflecting the host clock rather than the client's. It is the only basis on which an external collector can align a response with server time, and it is how a post-mortem reconstructs when a failure occurred (§6.5.4.4).

#### 6.5.2.2 Log Aggregation

There is one log statement in the system and no aggregation layer. `console.log` in the listen callback (`server.js` line 13) writes `Server running at http://127.0.0.1:3000/` once per process; the record is 41 bytes including its newline and has no level, timestamp, request identifier, host name or structure. The handler contains no output statement at all, which was confirmed by measurement: stdout remained exactly 41 bytes after a malformed request (which the runtime answered with `400 Bad Request`) and after a burst of 200 concurrent requests, while stderr stayed at zero bytes.

| Record class | Content | Destination | Lifetime |
|---|---|---|---|
| Startup readiness | One unstructured line, 41 bytes, written once | stdout | Process lifetime; discarded on termination unless the parent captures it |
| Per-request record | None exists | — | — |
| Runtime error record | Node.js stack trace on an unhandled `'error'` event; 626 bytes measured for `EADDRINUSE` | stderr | Process lifetime; the trace names absolute paths on the host |
| Application warning or audit record | None exists | — | — |

Aggregation therefore means a stream capture owned by the operator: a shell redirect, a `journald` unit, a container log driver or a supervisor's log file. The repository configures none of these — there is no `Dockerfile`, no CI workflow and no process-manager manifest — so capture is an inherited operator obligation, already recorded as such in §5.4.2 and in the operator obligations of §6.4.8.2.

Three consequences follow and should be stated plainly. There is no rotation, retention or redaction configuration, because nothing is written to a file; retention is whatever the capturer enforces. There is no way to filter or parse records, because there is no structure to parse and only two record shapes exist. And the crash trace is the only record that discloses internal detail, so policy SP-11 in §6.4.7 keeps it on the host rather than forwarding it to a shared channel — the correct trade for a system whose useful diagnostic is a single predictable line.

#### 6.5.2.3 Distributed Tracing

Distributed tracing is not merely absent; it has nothing to describe. A trace correlates spans across process and network boundaries, and this system crosses neither: `server.js` opens no client socket (zero matches for `http.request`, `https`, `fetch`, `axios` or any driver), so a request is one synchronous event-loop turn inside one process, executed by three statements and answered with a constant. There is exactly one candidate span, and its duration is measurable with a stopwatch on the client.

| Trace element | State | Consequence |
|---|---|---|
| Trace or span emission | Absent | No span, context object or instrumentation hook exists in the tree |
| Context propagation (W3C `traceparent`, B3, Jaeger) | Absent | No header is read from the request, so an inbound context could not be honoured |
| Correlation identifier in the response | Absent | Measured header block is `Content-Type`, `Date`, `Connection`, `Keep-Alive`, `Content-Length`; no identifier of any kind |
| Downstream client span | Not applicable | No outbound call exists (§6.1.2.2) |

Adding tracing would also conflict with two standing invariants: an agent library is a runtime dependency, which the zero-dependency posture in §6.4.7 policy SP-08 forbids without explicit justification, and reading `traceparent` would require the handler to inspect headers, which policy SP-04 forbids because it introduces an input-validation surface the module does not currently have. The correct conclusion is that request-level correlation in this system is achieved by timestamp and sequence on the client side, and no instrumentation should be deployed.

#### 6.5.2.4 Alert Management

No alert rule, threshold, silence, severity mapping or notification channel exists in the repository, and none could be stored there: the tree holds no configuration file of any format — only the two npm manifests and `README.md`. Alerting is therefore entirely an external practice layered on the liveness probe, and it is deliberately simple because only two conditions are observable: a probe that succeeds and a probe that fails.

| Alert function | State | Operator substitute |
|---|---|---|
| Rule definition and storage | Absent | A probe schedule held in the operator's own tooling, not in the repository |
| Threshold and duration evaluation | Absent | Consecutive-failure counting on the external probe (§6.5.6.3) |
| Severity classification | Absent | The recommended ladder in §6.5.4.2, adopted by the operator as a convention |
| Notification and routing | Absent | The route table in §6.5.4.1; the observing process is the only available first observer |
| Deduplication, silencing and escalation | Absent | Manual, since a single operator holds the process |

The important design point is that an alert here must never be a metric threshold on the service's own output, because the service publishes nothing to threshold. A probe result is the entire signal, and it is binary and self-describing: `200` with 14 bytes means the process is alive and conforming; exit `7` from the client (connection refused) means nothing is listening; a `2xx` with a different body length means something other than this service owns port 3000. §6.5.3.1 turns those three observations into an interpretation matrix and §6.5.6.3 into a threshold matrix.

#### 6.5.2.5 Dashboard Design

No dashboard exists, and no dashboard could be generated from the repository: there is no telemetry endpoint to point a dashboard at and no dashboard definition of any kind in the tree. A dashboard for this system is therefore a small external board built from probe results and procfs samples, and its value lies in making the four available signals legible at a glance rather than in breadth.

| Panel | Data source | Sampling | Green / red meaning |
|---|---|---|---|
| Liveness | Timed `GET /` probe | Interval chosen by operator; 10–30 s suits a local fixture | Green: `200` and 14 bytes; red: refused, timed out or unexpected body |
| Latency | Same probe, time to first byte | Per probe | Green: sub-millisecond to low single-digit ms; red: above the objective set in §6.5.6.4 |
| Process resources | `/proc/<pid>/status`, `/proc/<pid>/fd` | Per scrape | Green: RSS stable and descriptors flat; red: sustained growth or descriptor count rising |
| Contract and corpus | Probe headers, plus `sha256` digests of the checkout | Per probe / per deployment | Green: `text/plain`, `Content-Length: 14`, digests match `c82e433`; red: any deviation |

Two layout rules follow from the signal set. Liveness and latency belong on the same time axis, because a probe that times out and a probe that fails are different faults with different runbooks (§6.5.4.3). Resource panels must show rate of change rather than absolute values, because the measured baseline moves substantially during a burst — RSS rose from 47,756 kB at idle to 58,876 kB after 200 concurrent requests — without indicating any fault. The panel arrangement is drawn in §6.5.5.3.

A dashboard for this system should not be extended past those four panels. Anything more would be a chart of data the service does not produce, and the honest instrument set is the reason the not-applicable determination in §6.5.1 is defensible.


### 6.5.3 Observability Patterns

#### 6.5.3.1 Health Checks

There is no health-check endpoint. The handler answers every request with the same three statements regardless of method or path, so a probe to `/health`, `/healthz`, `/metrics`, `/status`, `/livez` or `/readyz` returns exactly what `/` returns — verified as `200`, `text/plain`, 14 bytes for all six — and no path can be distinguished from any other.

| Probe target | Measured response | Distinguishes anything? |
|---|---|---|
| `GET /` | `200`, `text/plain`, 14 bytes | No — this is the only behaviour the process has |
| `GET /health`, `/healthz`, `/livez`, `/readyz` | `200`, `text/plain`, 14 bytes | No — identical to `/` |
| `GET /metrics`, `/status` | `200`, `text/plain`, 14 bytes | No — identical to `/` |

The practical substitute is a black-box probe against `/` that asserts the full contract rather than only the status code. This is stronger than a status-only check, because it also catches a port squatter: any other service answering on `127.0.0.1:3000` would most likely fail the `Content-Length: 14` and `text/plain` assertions.

| Probe observation | Interpretation | Action |
|---|---|---|
| `200`, `text/plain`, `Content-Length: 14`, body `Hello, World!\n` | Serving correctly | None |
| Connection refused (client exit `7`, no status) | Process absent, exited, or bound elsewhere | Runbook RB-01 (§6.5.4.3) |
| `200` with another body, type or length | A different process owns port 3000 | Runbook RB-02 |
| Connection accepted but no response within the client timeout | Listener present, event loop blocked or backlog saturated | Runbook RB-03 |
| `400` / `431` from the runtime | Probe request itself is malformed; the listener is alive | Correct the probe; do not restart |

**Liveness and readiness are different signals here, and only one of them is emitted by the process.** Readiness is the startup line — `console.log` in the listen callback (`server.js` line 13) — which is written exactly once, only after a successful bind, and is lost entirely if the parent does not attach to stdout. Liveness is the greeting response, which is continuous while the process lives. A supervisor that reads only stdout therefore cannot distinguish a healthy idle process from a wedged one, because there is no output after startup and no heartbeat (§5.4.1).

Two measurement facts shape a correct probe. First, no server-side timeout is configured, so a peer that sends a partial header block is held indefinitely — a half-open socket was still open after 75 s while other requests continued to be served — which means the probe must impose its own timeout (`curl -m`, for example) and must not interpret a held socket as a global outage. Second, readiness is fast: from process launch to the first successful response took 29 ms, 30 ms and 35 ms across three consecutive trials, so a readiness gate of a few hundred milliseconds is generous and a multi-second gate would mask a genuine startup failure.

#### 6.5.3.2 Performance Metrics

No performance metric is computed by the system: no timer wraps the handler, no latency histogram is kept and no throughput counter exists. Performance is observable only as the round-trip time of an external probe, which includes the client, the loopback interface and the runtime's own parsing — a fact worth stating because it means a latency reading is an upper bound on server work, not an attribution of it.

| Scenario | Samples | Latency measured | Errors |
|---|---|---|---|
| Sequential probe, one connection per request | 20 | Mean 0.5 ms; min 0.4 ms; max 1.0 ms | 0 |
| Concurrent burst, all issued at once | 200 | Mean 1.51 ms; p50 1.15 ms; p95 4.23 ms; max 5.63 ms | 0 |
| Aggregate throughput of the 200-request burst | 200 | 88.0 ms wall clock, approximately 2.3k responses/s | 0 |

The cost structure explains the numbers and bounds what a performance metric can mean. The runtime parses the request, the handler executes three statements with no I/O, and the runtime serialises a fixed header block and 14 bytes; nothing is read from disk, resolved by DNS, awaited or contended. Latency therefore does not vary with application work, only with host scheduling and client behaviour, and a difference between two readings carries no information about correctness (§5.4.5, §6.1.3.5).

Three metrics that a conventional instrumentation layer would supply are permanently unavailable from inside this process and must not be approximated by inference: event-loop lag, as queueing delay in an event loop that is idle by construction is not measurable from outside; CPU time attributable to request handling, since the handler performs no allocation beyond the response; and request rate, which can only be a count of probes. The usable performance signals are the probe's time to first byte and its stability over time.

#### 6.5.3.3 Business Metrics

The system's business function is narrow and fully specified: it provides a byte-exact greeting fixture for backprop integration, as stated in `README.md` (`test project for backprop integration. Do not touch!`). Business metrics are therefore conformance metrics over that contract, not user or revenue metrics — there is no user, no session, no transaction and no downstream effect to count.

| Business invariant | Assertion | Source of truth |
|---|---|---|
| Response status and media type | `200` and `Content-Type: text/plain` for every non-`CONNECT` request | Handler lines 7–8; measured on every probe |
| Payload identity | Body is exactly `Hello, World!\n`, 14 bytes, matching `Content-Length: 14` | `server.js` line 9; measured `Content-Length: 14` |
| Method and path independence | The same bytes for any method and any path | Measured on `GET`, `POST`, `OPTIONS`, `HEAD` and HTTP/1.0 (§6.4.3.3) |
| Fixture integrity | 11 tracked files, 11,680,037 bytes, per-file `sha256` equal to the values in §2.4.5 | Git tree at `c82e433` |

The fourth invariant is the one genuine business-level metric available, because the fixture's value is that its contents do not change. A digest comparison of the checkout against `c82e433` — `server.js` hashing to `332fc2d0…acc2e0`, for example — yields a binary answer that no response-level probe can give: whether the running code and the committed corpus are the reviewed ones.

Two useful derived indicators follow, both computable from probe results without any change to the service. A **contract conformance ratio** is the fraction of probes over a window that returned the full four-part assertion (`200`, `text/plain`, `Content-Length: 14`, exact body); it should be 1.0 and any value below it is a defect rather than a degradation, because the response is constant. A **contract drift flag** is set when a probe returns `200` with a different body length, which distinguishes a substituted service on port 3000 from an outage.

#### 6.5.3.4 SLA Monitoring

No service-level objective, availability target, latency budget or error budget is declared anywhere in the repository; §2.4.2 and §5.4.5 reach the same finding, and there is no configuration file in which such a value could be recorded. What exists is a de facto guarantee that follows from the code, and it is what an operator can actually monitor.

| Objective class | Declared in repository | De facto guarantee at `c82e433` |
|---|---|---|
| Availability | None | Serves while the foreground process lives; no supervisor, no heartbeat, no restart policy |
| Readiness | None | First successful response 29–35 ms after launch (3 trials) |
| Latency | None | Sub-millisecond to low-single-digit ms on loopback; 0.5 ms mean sequential (20 samples) |
| Payload contract | Implied by the fixture's purpose | `200`, `text/plain`, 14 bytes for any non-`CONNECT` request; zero application-level errors reachable |

Several objective classes are simply not meaningful for this system and should not be monitored at all: throughput targets (bounded by one event loop and same-host clients), error-rate budgets (no `5xx` path exists), and availability percentages across a multi-instance fleet (only one instance can bind the port — a second attempt exits `1` with `EADDRINUSE`, measured). An availability figure quoted for this service can only describe the supervisor's ability to keep a single process running, and it must be measured by the external probe, never inferred from a health endpoint.

§6.5.6.4 restates these as recommended operator objectives, explicitly labelled as recommendations derived from measurement rather than as commitments the repository makes.

#### 6.5.3.5 Capacity Tracking

No capacity target is declared and no capacity metric is exported, so tracking capacity means watching the four process-level facts available from procfs alongside the port's exclusivity rule.

| Dimension | Observed at the baseline | Binding limit or gate |
|---|---|---|
| Resident memory | 47,756 kB at idle; 56,652 kB after 50 sequential requests; 58,876 kB after a 200-request burst | Node.js default heap; no limit expressed in the repository |
| Threads | 7, constant across idle and burst readings | One JavaScript execution thread; the remainder belong to the runtime's background pool |
| Descriptors | 22 idle and 22 after 50 sequential requests; one is the listening socket | Operating-system descriptor limit; no application-level cap exists |
| Listening sockets | Exactly one `LISTEN` row on `0100007F:0BB8` | Port exclusivity: a second instance exits `1` (§6.1.3.1) |

The memory figures need a precise reading before they are used as a capacity signal. RSS rose by roughly 11 MB across the 200-request burst and settled lower when sampled again after a smaller batch, which is the expected behaviour of connection bookkeeping and per-request allocation without a collection pause — not evidence of a leak. The meaningful capacity indicator is therefore the trend of RSS across gauges separated by minutes, not the delta across a burst. For descriptors the same holds: a flat count of 22 across 50 sequential requests shows keep-alive sockets are reclaimed after the runtime's idle timeout (`Keep-Alive: timeout=5`) rather than accumulating, and sustained growth would indicate connections being held — the symptom produced by a peer that opens a socket and never completes its header block.

Scaling responses are unavailable, which shapes what tracking is for. There is no auto-scaler, no metrics exporter to feed one and no artefact to scale (§6.1.3.2), so capacity tracking here serves one purpose: detecting degradation of a single fixture instance on a single host, and confirming that a restart is the whole remedy (§6.5.4.3).


### 6.5.4 Incident Response

#### 6.5.4.1 Alert Routing

Nothing in the repository routes an alert: there is no notification integration, no webhook, no paging service, no ticket connector and no on-call schedule. Routing is determined entirely by the operating model, and the model has one distinctive property — the first observer is whoever launched the process, because the only startup signal is written to that process's stdout.

| Event | First observer | Route available |
|---|---|---|
| Startup bind failure | Operator who launched `node server.js` | stderr trace and exit `1` in the launching shell |
| Process death while running | Same-host client or the external probe | Client sees refused or reset connection; probe reports failure to the operator's own tooling |
| Startup line never appears | Operator watching stdout | Absence of a 41-byte line within the readiness window |
| Contract drift (a different service on port 3000) | External probe asserting body length | Probe records the discrepancy; the operator inspects the port holder |
| Descriptor or memory growth | Whatever samples procfs, if configured | No route exists inside the repository |

The consequence for design is that a probe schedule must be owned by tooling outside the checkout, and that its failure output must reach a human without the service's cooperation. A foreground shell redirecting stdout and stderr to a file satisfies the minimum: the file records the readiness line or the crash trace, and the shell's exit status records the outcome. Anything richer — a monitored job, a hosted uptime check against a loopback address, a host-level agent — is added by the operator and is not configurable in this repository (§6.5.2.4).

#### 6.5.4.2 Escalation Procedures

No escalation procedure exists: no severity taxonomy, no response-time commitment, no on-call rotation and no declared owner appear in the tree. `package.json` records the npm author field `hxu`, and the Git remote is a public GitHub repository owned by its publisher, but neither is an operational contact or a service-level commitment.

For a single-process fixture on one host, a two-level ladder is sufficient and is the recommended operator convention rather than a repository rule.

| Severity | Definition for this system | Recommended response | Route |
|---|---|---|---|
| S1 | Port `3000` refused or unbound on a host that is expected to serve; no process to be found | Immediate: restart the process (RB-01) | Operator on the host |
| S2 | Port `3000` held by an unexpected process, or the greeting contract has drifted | Immediate: identify and remove the holder (RB-02) | Operator on the host |
| S3 | A single probe held open with no response while other probes succeed | Same day: terminate the stuck socket's peer or the process (RB-03) | Operator on the host |
| S4 | Memory or descriptor count trending upward without a failed probe | Scheduled: sample again, then restart if the trend persists (RB-05) | Operator, next maintenance window |

Escalation beyond the operator occurs only in one circumstance: a repository change is required, such as an edit to `server.js`'s endpoint constants. Because `README.md` states `test project for backprop integration. Do not touch!` and any such change alters a contract the fixture exists to hold constant, it escalates to the repository owner rather than being handled at the host (§6.4.7, SP-02).

#### 6.5.4.3 Runbooks

Five runbooks cover every failure reachable at the baseline. Each is written to the evidence already committed in §4.5.6, §5.4.6 and §6.1.4, and each ends in a verification step that uses a signal from §6.5.1 rather than an assumption.

| Runbook | Trigger | Procedure | Verification |
|---|---|---|---|
| RB-01 Service not listening | Probe refused (client exit `7`, no status) or no readiness line in stdout | Confirm no process is bound to `127.0.0.1:3000`, then run `node server.js` from the repository root | A 41-byte readiness line appears, and a probe returns `200` with 14 bytes within roughly 50 ms |
| RB-02 Port held by another process | Probe returns `200` with an unexpected body, length or media type, or startup exits `1` with `EADDRINUSE` | Identify the holder of `127.0.0.1:3000`, stop it, restart the service | Exit status `0` at launch, readiness line present, `Content-Length: 14` restored |
| RB-03 Socket accepted but unanswered | A probe times out while other probes succeed | Identify the peer holding a half-open header block; terminate that peer, or the process if it cannot be isolated | Probe returns within its timeout; descriptor count returns to its baseline of 22 |
| RB-04 Checkout has drifted | Digests differ from §2.4.5, or `git status` shows modification | `git checkout -- .` at `c82e433`, then restart the process | `sha256` of `server.js` reads `332fc2d04eb5b8f3cb230855457af80d0dfc246f958d6e49615610d656acc2e0` |
| RB-05 Host lost or memory trending | Host unreachable, or RSS rising across gauges on a healthy service | Provision a host, check out `c82e433`, start the process; if only memory trends, restart | Probe `200` with 14 bytes; RSS back near the 47,756 kB idle reading |

Three properties of these runbooks are worth stating explicitly, because they are what makes the absence of monitoring tooling tolerable. Every procedure is a host-level action requiring no application cooperation, and every one ends in the same verifiable state — the constant 14-byte response. None requires a restart-ordering concern, because the process owns no state: `SIGTERM` releases the socket at once (measured, exit `143`) and in-flight responses are lost, but nothing persisted is at risk (§6.1.4.2). And the recovery time objective is the time to relaunch the runtime, measured at 29–35 ms from launch to first successful response.

#### 6.5.4.4 Post-Mortem Processes

No post-mortem process, template or review artefact exists in the repository, and no incident record has been committed. Because the system cannot report on itself, a post-mortem rests on evidence collected outside it — and the available evidence is unusually clean, since a failure here is a binary event rather than a graded degradation.

| Post-mortem question | Evidence available | Evidence that does not exist |
|---|---|---|
| When did the service stop serving? | First failed probe timestamp; last successful probe's `Date` header (server clock) | Any server-side timestamp of the last served request; uptime cannot be queried |
| What happened to the process? | Exit code (`1` for a bind failure, `143` for `SIGTERM`), 626-byte stderr trace naming `EADDRINUSE` | Structured event log; process metrics from before the death |
| Was the contract violated before failure? | Probe history of status, `Content-Type` and `Content-Length` | Any record of requests the service served; the handler logs nothing |
| Was the running code the reviewed code? | `sha256` digests of the checkout against §2.4.5, and the Git commit `c82e433` | Deployment record, image digest or CI attestation — none exists |

The template that follows from that table has four fields: last successful probe time (from the `Date` header), first failed probe time (from the collector's clock), exit status with the retained stderr trace, and a digest confirmation of the checkout. Anything more requires host facilities — shell history, `auditd` records, process accounting — which the repository neither configures nor references, consistent with policy SP-12 in §6.4.7 that attribution must come from the host.

One recurring failure deserves a standing note in every post-mortem for this system: an `EADDRINUSE` exit is not a service fault. It states that something else owned port 3000, and the corrective action belongs to the host — which is why the trace, not the service, is the primary artefact.

#### 6.5.4.5 Improvement Tracking

No improvement backlog, changelog, issue template, retrospective log or CI signal exists in the repository. The only mechanism by which an improvement enters the system is a Git commit on a branch, and the branches that exist show the mechanism at work.

| Channel | State | Constraint governing it |
|---|---|---|
| Branch-based change | Present — 6 branches exist locally and on `origin`, including `origin/QA-26-aug-branch` at `b4f550d` | `README.md` forbids modification, so a change is an exception requiring justification (§6.4.7, SP-02) |
| Continuous integration signal | Absent — no workflow file of any kind in the tree | No automated verification of a change exists; verification is the manual probe of RB-01 |
| Changelog or release notes | Absent | Version stays `1.0.0` in both manifests; no release process is defined |
| Issue or defect tracker integration | Absent — no template or link in the repository | Tracking lives in the Git host's own facilities, outside the tree |

The one worked example is instructive. `origin/QA-26-aug-branch` adds `express@5.2.1` and, relevant to this section, replaces the unhandled bind failure with an explicit report: the `listen` callback inspects the error, prints `Server failed to bind 127.0.0.1:3000 (<code>)` through `console.error`, sets `process.exitCode = 1`, and deliberately avoids printing the `Error` object because its stack would disclose local paths. That is precisely the improvement an operator would want from a monitoring review — a single structured failure line instead of a 626-byte trace — and it is committed on a branch rather than on the baseline, which is the correct place for it under the standing governance rule. It remains off-baseline: the checked-out tree at `c82e433` still fails fast with the unhandled `'error'` event.


### 6.5.5 Monitoring Diagrams: Architecture, Alert Flow and Dashboard Layout

#### 6.5.5.1 Monitoring Architecture Diagram

The architecture has no monitoring tier inside the application. Every signal originates at the process boundary: the response, the startup line, the exit status and the host's procfs view. Collection, evaluation and retention all happen in operator-owned tooling, which is why the diagram separates the process from the collectors with an explicit absence note rather than drawing an agent inside the service.

```mermaid
flowchart LR
    subgraph ServiceProc["Service process — server.js, no telemetry inside"]
        Listener["Listener on 127.0.0.1:3000<br/>single LISTEN entry"]
        HandlerNode["Handler: 200, text/plain, 14 bytes<br/>three statements, no logging"]
        BootLine["Readiness line on stdout<br/>41 bytes, written once"]
        Listener --> HandlerNode
    end

    subgraph Signals["Observable signals"]
        RespSig["Greeting response<br/>status, Content-Type, Content-Length, Date"]
        BootSig["Startup line text<br/>Server running at http://127.0.0.1:3000/"]
        ExitSig["Exit status with stderr trace<br/>1 on EADDRINUSE, 143 on SIGTERM"]
        HostSig["procfs facts<br/>VmRSS, Threads, 22 descriptors, one LISTEN"]
    end

    subgraph Collectors["Operator-owned collectors, outside the repository"]
        Probe["Probe runner<br/>timed GET with client timeout"]
        Capture["stdout and stderr capture<br/>shell redirect, journald or job log"]
        Sampler["procfs sampler"]
        DigestCheck["sha256 comparison<br/>of the checkout against c82e433"]
    end

    subgraph Artifacts["Operator artifacts"]
        Decision["Pass or fail per interval<br/>plus severity classification"]
        Retention["Host-local records<br/>retained on the host, never forwarded"]
    end

    HandlerNode --> RespSig
    RespSig --> Probe
    BootLine --> BootSig
    BootSig --> Capture
    ExitSig --> Capture
    HostSig --> Sampler
    Probe --> Decision
    Sampler --> Decision
    DigestCheck --> Decision
    Decision --> Retention
    Capture --> Retention
    AbsentNote["Absent at every layer: metrics endpoint, trace context,<br/>APM agent, alert rule, dashboard definition"]
    AbsentNote -.->|"nothing emitted"| HandlerNode
```

Read from left to right, the diagram makes the determination in §6.5.1 concrete: there is no edge that carries application-generated telemetry, because the four signal nodes are the response, the startup line, the exit status and the host's view of the process. The only arrows leaving the process carry artifacts that an HTTP client, a shell or procfs can already see.

#### 6.5.5.2 Alert Flow Diagram — Runtime Failure

The runtime-path alert flow has one input, the scheduled probe, and three terminal outcomes that map to severity levels and runbooks. It is drawn in full because the branching — refusal versus drift versus timeout — is the whole of the alerting logic available.

```mermaid
flowchart TD
    ProbeTick["Scheduled probe interval"] --> DoProbe["Timed GET http://127.0.0.1:3000/"]
    DoProbe --> EvalResp{"200 with text/plain<br/>and 14-byte body?"}
    EvalResp -->|"yes"| Healthy["Mark healthy<br/>no notification"]
    EvalResp -->|"refused or timed out"| Down["Mark unhealthy<br/>severity S1"]
    EvalResp -->|"200 with another body length or type"| Drift["Contract drift<br/>severity S2"]
    Down --> Consecutive{"Consecutive failures reach<br/>the operator's threshold?"}
    Consecutive -->|"no"| Observe["Record the interval and keep probing"]
    Consecutive -->|"yes"| Route["Route to the operator on the host<br/>no paging or ticketing integration exists"]
    Observe --> ProbeTick
    Route --> RB01["RB-01: confirm the port, restart node server.js"]
    RB01 --> Verify["Verify: readiness line plus 200 with 14 bytes"]
    Drift --> RB02["RB-02: identify and stop the port holder"]
    RB02 --> Verify
    Verify -->|"restored"| Healthy
    Verify -->|"still failing"| Escalate["Escalate to the repository owner<br/>a source change would be required"]
    EsclarateNote["No rule, threshold or channel exists in the repository:<br/>this flow is the operator's, not the system's"]
    EsclarteNote -.-> Consecutive
```

The final dotted node states the constraint that shapes the flow: every threshold in it is chosen by the operator, because the repository contains no rule file to read one from (§6.5.2.4). The recommended numeric thresholds are in §6.5.6.3.

#### 6.5.5.3 Alert Flow Diagram — Startup Failure

Startup is the only path in the system that can fail irrecoverably on its own, so it carries its own flow. `server.js` registers no `'error'` listener, so a bind conflict becomes an unhandled event that Node.js rethrows: a 626-byte stack trace on stderr naming `EADDRINUSE`, and exit status `1`. There is no retry, no fallback port and no degraded mode; the loop closes only when an operator frees the port.

```mermaid
flowchart TD
    Launch["Operator runs node server.js"] --> Bind{"Bind 127.0.0.1:3000<br/>succeeds?"}
    Bind -->|"yes"| Ready["Readiness line: 41 bytes on stdout"]
    Ready --> FirstProbe["First probe succeeds<br/>measured 29 to 35 ms after launch"]
    Bind -->|"no"| Conflict["Port held: by a second instance or another process<br/>no reusePort, no fallback port"]
    Conflict --> Trace["stderr stack trace, 626 bytes<br/>exit status 1"]
    Trace --> Notify["Operator reads the trace in the launching shell<br/>the only notification channel available"]
    Notify --> RB02s["RB-02: identify and stop the holder of port 3000"]
    RB02s --> Launch
    FirstProbe --> Steady["Steady state: probe on the configured interval"]
    Steady -->|"refused, reset or silent"| RestartS["RB-01: restart the process"]
    RestartS --> Launch
    Steady -->|"200 with 14 bytes"| HealthyS["Continue serving<br/>no further signal is emitted"]
    HealthyS --> Steady
```

The loop on the left is the entire recovery procedure for a failed start, and it is manual by necessity: with no supervisor configuration in the tree, nothing restarts the process. The loop on the right is the steady state, whose defining property is silence — after the first line the process emits nothing, so the probe is the only continuing indication that the service is alive.

#### 6.5.5.4 Dashboard Layout Diagram

The layout below is the four-panel board described in §6.5.2.5, arranged so that liveness and latency share a time axis, resource panels show rate of change rather than absolute values, and conformance sits apart from availability. Each panel is annotated with the measured baseline value that sets its expectation band.

```mermaid
flowchart TB
    subgraph RowOne["Row 1 — liveness and latency, shared time axis"]
        LivenessPanel["Liveness: last probe result<br/>200 with 14 bytes, or refused or timed out"]
        LatencyPanel["Latency: time to first byte<br/>0.5 ms mean sequential, 4.23 ms p95 under a 200-request burst"]
        LivenessPanel --> LatencyPanel
    end

    subgraph RowTwo["Row 2 — process resources as rate of change"]
        MemoryPanel["Resident memory trend<br/>47,756 kB idle to 58,876 kB after a burst, settles again"]
        DescriptorPanel["Descriptors and threads<br/>22 descriptors and 7 threads, flat after 50 sequential requests"]
        MemoryPanel --> DescriptorPanel
    end

    subgraph RowThree["Row 3 — contract and corpus conformance"]
        ContractPanel["Contract conformance ratio over the window<br/>target 1.0; any miss is a defect, not a degradation"]
        DigestPanel["Checkout digest status<br/>matches c82e433 server.js hash or not"]
        ContractPanel --> DigestPanel
    end

    NoPanels["Deliberately absent: request rate, per-status error rate, saturation,<br/>uptime and instance count — the service exports none of them"]
    NoPanels -.->|"no data source"| LivenessPanel
```

Three layout decisions follow from the measurements rather than from convention. Liveness shares an axis with latency because a refused probe and a slow probe are different faults requiring different runbooks. Memory is plotted as a trend because a burst raises RSS by about 11 MB with no fault present, so an absolute threshold would fire on healthy traffic. And the conformance row is separate from the availability row because a `200` carrying 14 bytes from a substituted process on port 3000 would satisfy liveness while failing the contract entirely.


#### 6.5.5.5 Alert Flow Diagram — Host Loss and Restoration

Failure of the host, rather than of the process, is the one path with no local remedy: nothing in the system can detect it, no standby can be woken and no virtual address repoints. The flow below is the complete operator remediation, ending in the same verifiable state as every other runbook.

```mermaid
flowchart TD
    HostProbe["Scheduled probe stops succeeding"] --> LocalCheck{"Process present on the host?"}
    LocalCheck -->|"no, host unreachable"| HostLost["Host unavailable<br/>no standby, no virtual address, no failover"]
    LocalCheck -->|"yes, probe refused"| RB01h["RB-01: restart node server.js"]
    RB01h --> VerifyH["Verify: readiness line plus 200 with 14 bytes"]
    HostLost --> Provision["Provision a replacement host"]
    Provision --> Checkout["Check out commit c82e433<br/>verify sha256 of server.js"]
    Checkout --> Start["Start node server.js as an unprivileged account"]
    Start --> VerifyH
    VerifyH -->|"serving"| HealthyH["Service restored<br/>no state to reconcile, identical bytes"]
    VerifyH -->|"not serving"| EscalateH["Escalate to the repository owner<br/>change control required"]
    DigestNote["Detection of a modified checkout<br/>is the sha256 comparison, not a runtime signal"]
    DigestNote -.-> Checkout
```

Two facts make this flow short. The recovery point objective is the commit itself, so nothing needs restoring beyond the tree, and the recovery time objective is the time to relaunch the runtime plus the operator's own action — the service side of that interval was measured at 29 to 35 ms from launch to first successful response. And because the process owns no state, restoration cannot produce a divergent copy: the constants and the payload are identical on every host.


### 6.5.6 Metrics Definitions, Alert Threshold Matrices and SLA Requirements

#### 6.5.6.1 Observable Metric Definitions

Every metric below is computed outside the process from a signal in §6.5.1. None is emitted by the service, and none requires a code change, a dependency or a configuration file — which is why this set, and not a larger one, is the system's complete metric catalogue.

| Metric ID | Definition | Source and cadence |
|---|---|---|
| MO-01 | Liveness result: `pass` when the probe returns `200` with `Content-Type: text/plain` and a 14-byte body; otherwise `fail` with the observed cause | Timed `GET /` probe, every interval |
| MO-02 | Probe time to first byte, in milliseconds | Same probe, per interval |
| MO-03 | Contract conformance ratio: passing probes divided by total probes over the window | Derived from MO-01 over the window |
| MO-04 | Readiness latency: elapsed time from process spawn to the first passing probe | Per launch |
| MO-05 | Readiness-line presence: `pass` when the first stdout line equals `Server running at http://127.0.0.1:3000/` at 41 bytes | stdout capture, per launch |
| MO-06 | Termination status: the exit code observed by the parent (`0`, `1`, `143`) | Process wait, per termination |
| MO-07 | Resident memory: `VmRSS` in kB for the node process id | `/proc/<pid>/status`, per scrape |
| MO-08 | Thread count: `Threads` field for the node process id; baseline 7 | `/proc/<pid>/status`, per scrape |
| MO-09 | Descriptor count: entries in `/proc/<pid>/fd`; baseline 22, one of which is the listener | `/proc/<pid>/fd`, per scrape |
| MO-10 | Listener presence: `pass` when a `LISTEN` row exists on `0100007F:0BB8` | `/proc/net/tcp`, per scrape |
| MO-11 | Checkout integrity: `pass` when `sha256` of each tracked file equals the value in §2.4.5 | Digest comparison, per deployment |
| MO-12 | Crash-record size: bytes written to stderr at termination; 626 bytes measured for `EADDRINUSE` | stderr capture, per termination |

Three definitional rules keep this catalogue honest. MO-01 is the only availability signal, because the service has no health endpoint to consult (§6.5.2.5). MO-02 is an upper bound on server work, since it includes the client and the loopback hop. MO-03 must be read as a defect indicator rather than a degradation curve: the response is constant, so any value below 1.0 over a window means something specific broke, not that the service is under load.

#### 6.5.6.2 Metrics Unavailable at the Baseline

The table below lists what an operator would expect from a monitored service and cannot obtain here, with the nearest usable substitute for each. It is included because an absent metric that is silently assumed to exist produces worse decisions than one that is documented as missing.

| Metric | Why it is unavailable | Available substitute |
|---|---|---|
| Requests served, by method and path | The handler contains no counter and no output statement, so no request is recorded anywhere | Count of successful probes (MO-01); a lower bound only, never the true served volume |
| Per-request latency distribution inside the server | No timer wraps the handler; Node's `perf_hooks` is unused | Time to first byte (MO-02), which is an upper bound including client and transport |
| Error rate by status class | The application has no error path; the only errors are runtime `400`/`431` and appear solely to the client | Client-side observation of `400`/`431` on malformed probes |
| Active connection count | Not tracked by the application | `ESTABLISHED` rows on `0100007F:0BB8` in `/proc/net/tcp` |
| Event-loop lag and CPU time per request | The loop is idle by construction; nothing measures lag | Nothing meaningful — do not infer it from probe latency |
| Uptime reported by the service | No endpoint and no output after startup | Start time from `/proc/<pid>/stat`, differenced against the host clock |
| Business transaction volume | The system has no transaction, user or state | Contract conformance ratio (MO-03) and checkout integrity (MO-11) |

#### 6.5.6.3 Alert Threshold Matrix

No threshold exists in the repository; the matrix below is the recommended operator default, derived from the measurements in §6.5.3 rather than from a declared objective. Cadence and window values are operator-chosen, and each row names the runbook from §6.5.4.3 that resolves it.

| Alert ID | Condition | Severity | Action |
|---|---|---|---|
| MN-01 | Three consecutive probe failures (refused, reset or client timeout) at a 10 s interval | S1 | Runbook RB-01 — confirm the port, restart the process |
| MN-02 | Any probe returning `200` with a body length other than 14 bytes, or a media type other than `text/plain` | S2 | Runbook RB-02 — a different process owns port 3000 |
| MN-03 | No readiness line within 5 s of launch (measured readiness is 29–35 ms) | S1 | Runbook RB-01, then RB-02 if exit status is `1` |
| MN-04 | Observed exit status `1` with an `EADDRINUSE` trace | S1 | Runbook RB-02 — free port 3000 before restarting |
| MN-05 | Probe time to first byte p95 above 50 ms over 5 minutes (measured p95 is 4.23 ms under a 200-request burst) | S3 | Inspect host load; if sockets are held, runbook RB-03 |
| MN-06 | Descriptor count above 32 sustained for 15 minutes (baseline 22, flat after 50 sequential requests) | S4 | Runbook RB-05 — sample again, then restart |
| MN-07 | `VmRSS` above 60,000 kB sustained for 30 minutes at rest (idle baseline 47,756 kB) | S4 | Runbook RB-05 — sample again across gauges, then restart |
| MN-08 | `sha256` of any tracked file differs from §2.4.5, or no `LISTEN` row on `0100007F:0BB8` while the process lives | S2 | Runbook RB-04 for digests; RB-01 for a missing listener |

Two calibration notes apply to every row. The latency and memory thresholds sit well above the measured baseline on purpose: a burst moves RSS by about 11 MB and p95 latency into the low single-digit milliseconds on a healthy service, so tighter bands would fire on normal traffic. And no alert uses a metric the process exports, because it exports none — every condition is evaluated on probe results, exit status or procfs, which is what makes the matrix implementable without touching the code.

#### 6.5.6.4 SLA Requirements

The repository declares no service-level agreement; §2.4.2 and §5.4.5 reach the same finding. What can be stated are the guarantees that follow from the code and, below them, the objectives an operator may adopt. The distinction matters: the first column is a fact about `c82e433`, the others are operator commitments that the repository neither makes nor enforces.

| Class | De facto guarantee at `c82e433` | Recommended operator objective |
|---|---|---|
| Availability | Serving while the foreground process lives; no supervisor, no heartbeat, no restart policy | Probe success ratio at or above 99% per 24 h, measured only on the operator's probe |
| Readiness | First successful response 29–35 ms after launch, three consecutive trials | Ready within 1 s of launch, asserted by the readiness line and a passing probe |
| Latency | 0.5 ms mean and 1.0 ms max over 20 sequential probes; p95 4.23 ms under a 200-request burst | p95 at or below 10 ms and max at or below 50 ms on loopback |
| Payload contract | `200`, `text/plain`, `Content-Length: 14`, body `Hello, World!\n`, for any non-`CONNECT` request | 100% of probes conforming; any single failure treated as a defect |

Three commitments a conventional SLA would carry are deliberately absent because the system cannot honour or measure them: throughput targets, since a single event loop and same-host clients bound the figure and the load driver, not the service, sets it (§6.1.3.5); error-rate budgets, since no `5xx` path and no application error status exist; and fleet availability, since only one instance can hold the port — a second bind exits `1`. Quoting any of the three would describe infrastructure the repository does not contain.

#### 6.5.6.5 Evidence Retention and Collection Cadence

Retention is entirely a host concern: the repository holds no record produced at run time, and the process writes nothing to disk. The table records where each artifact lives and therefore who owns its lifetime.

| Artifact | Where it is retained | Lifetime and owner |
|---|---|---|
| Probe results (MO-01 to MO-03) | Operator's probe tooling | Operator's retention policy; nothing survives in the repository |
| Readiness line (MO-05) | Host stdout capture: redirect, journald unit or job log | Until the capture rotates or is removed; no rotation is configured |
| Crash trace (MO-12) | Host stderr, on the host only per policy SP-11 | Until reviewed; never forwarded to a shared channel |
| procfs samples (MO-07 to MO-10) | Transient, read from `/proc` | None — values exist only for the life of the process |
| Digest values (MO-11) | Committed in the specification (§2.4.5) and reproducible with `sha256sum` | Permanent, versioned with the repository |
| Code and corpus | Git at `c82e433`, plus the `origin` remote | Permanent; the remote is the only copy that survives host loss |

A workable cadence follows from the cost of each observation rather than from convention: probe on a fixed interval matching MN-01's window, sample procfs at a slower rate than the probe because the values move only over minutes, run the digest comparison once per deployment or restart, and capture stdout and stderr for the whole life of each process. Nothing needs to run more frequently, because nothing the service emits changes faster than that.


### 6.5.7 References

- `server.js` — the only executable file (342 bytes, 14 lines, sha256 `332fc2d04eb5b8f3cb230855457af80d0dfc246f958d6e49615610d656acc2e0`): the single `require('http')` on line 1, the endpoint constants `127.0.0.1` and `3000` on lines 3–4, the three-statement handler on lines 6–10 that sets only `Content-Type` and returns 14 bytes, the `listen` call on line 12 and the single startup `console.log` on line 13. Established the absence of metrics, request logging, trace context, health endpoints, error listeners, timeouts and process signal handlers, and supplied every observable signal the section is built on.
- `package.json` — `hello_world@1.0.0`, description `Hello world in Node.js`, `main: "index.js"` (absent from the tree), the placeholder `scripts.test` (`echo "Error: no test specified" && exit 1`), author `hxu`, MIT licence; established the zero-dependency graph, the absence of `engines`, `start` and any build or probe script.
- `package-lock.json` — `lockfileVersion` 3, `requires: true`, a single root entry under `""` with no `resolved` or `integrity` records; confirmed that no APM agent, metrics client or logger could be present in an install tree.
- `README.md` — 2 lines, 73 bytes: `# hao-backprop-test` and `test project for backprop integration. Do not touch!`; established the fixture's business purpose and the governance rule that makes external, non-invasive monitoring the only permissible approach.
- `industry.csv` — 44-line industry taxonomy; produced the only incidental matches for the search terms (`Healthcare`, `Transportation/Logistics`), confirming that the observability term searches had no real hits in the corpus.
- `100Pages.pdf` (9,456,545 bytes), `demo.jpg` (2,123,398 bytes), `sample.doc` (98,304 bytes) — scanned with `strings` for `prometheus`, `opentelemetry`, `statsd` and `datadog`; zero matches in all three, confirming that no monitoring configuration is embedded in the committed assets.
- `test.py.txt`, `test.txt.txt` — zero-byte placeholders included in the whole-tree searches; confirmed that no additional executable or configuration content exists.
- Repository root (path `""`) — 11 tracked files, 11,680,037 bytes, zero sub-directories, no `.blitzyignore`; confirmed the absence of any `Dockerfile`, CI workflow, Compose file, Kubernetes manifest, Helm chart, supervisor unit, dashboard export, alert rule file, `.env`, `.npmrc` or `.nvmrc`.
- Git history and refs at `c82e433` — 6 branches (`QA-14-dec-win-vm-branch` checked out, `main`, `origin/QA-26-aug-branch`, `origin/Win-QA-Branch-19-dec`, `origin/QA-26-aug-branch`'s documentation folder, and `origin/blitzy-f2018e61-…`); `origin/QA-26-aug-branch` at `b4f550d` supplied the worked improvement example in §6.5.4.5 — `express@5.2.1`, a `Server failed to bind … (<code>)` line via `console.error`, and `process.exitCode = 1` instead of an unhandled stack trace. No branch contains metrics, tracing or alerting code.
- `/proc/<pid>/status` (verification host) — `VmRSS` 47,756 kB at idle, 56,652 kB after 50 sequential requests and 58,876 kB after a 200-request burst; `Threads: 7` in every reading; supplied the capacity-tracking figures in §6.5.3.5 and alert thresholds MN-06 and MN-07.
- `/proc/<pid>/fd` (verification host) — 22 descriptors at idle and 22 after 50 sequential requests, with exactly one socket; established the flat descriptor baseline used by MN-06.
- `/proc/net/tcp` (verification host) — one `LISTEN` row on `0100007F:0BB8`; established the listener-presence metric MO-10 and its absence from the repository as configuration.
- Runtime measurements on the checked-out baseline (Node.js v22.23.5, npm 11.21.3) — stdout at exactly 41 bytes before and after a 200-request burst and a malformed request, stderr at 0 bytes for a runtime-generated `400`, a 626-byte `EADDRINUSE` trace with exit `1`, exit `143` on `SIGTERM`, 29/30/35 ms readiness across three launches, 20 sequential probes at 0.5 ms mean and 1.0 ms max, a 200-request burst at 1.51 ms mean and 4.23 ms p95 with zero errors in 88.0 ms total, and `200 text/plain` 14-byte responses for `/health`, `/healthz`, `/metrics`, `/status`, `/livez` and `/readyz`. These supplied every latency, resource, probe and threshold claim in §6.5.2 to §6.5.6.

No external web sources were consulted; every statement derives from the tracked files, the Git refs, or measurements taken against the checked-out baseline. Cross-referenced specification sections: §2.4 (declared objectives, byte ledger, per-file digests), §3.6 (run and deployment procedure, absence of containerisation), §4.5 (failure classification and recovery procedures), §5.1 (architecture style and external integration points), §5.4.1 and §5.4.2 (observability and logging posture), §5.4.5 and §5.4.6 (performance measurements and service continuity), §6.1.1 to §6.1.4 (service topology, scalability and resilience), §6.4.7 and §6.4.8 (policies SP-02, SP-04, SP-08, SP-11, SP-12 and the operator obligations that monitoring inherits).


## 6.6 Testing Strategy

### 6.6.1 Applicability Determination and Test Strategy Matrix

**Detailed Testing Strategy is not applicable for this system.** The baseline is one 15-line CommonJS module that binds a loopback socket and answers every request with a constant 14-byte body, and the repository ships no test framework, no runner, no assertion library, no coverage tool, no CI pipeline and no test directory on any of its eight local and remote refs. What substitutes for a testing strategy is a set of command-level recipes that decide every functional requirement with `curl`, a raw socket, `git` or a text read, backed by the external probe metrics of §6.5.6.1.

#### 6.6.1.1 Basis for the Determination

The determination rests on searches of the whole tree and of every branch, not on inspection of one file. Each row below is a check a reader can repeat against the checkout.

| Check | Scope | Result at `c82e433` | What it rules out |
|---|---|---|---|
| Runner, assertion and coverage terms | `git grep -IIn` for `jest`, `mocha`, `vitest`, `supertest`, `chai`, `sinon`, `node:test`, `assert`, `describe(`, `it(`, `beforeEach`, `coverage`, `nyc`, `c8`, `istanbul`, `karma`, `cypress`, `playwright`, `puppeteer`, `selenium`, `webdriver`, `junit`, `testng`, `mockito`, `pytest`, `unittest` across `*.js`, `*.json`, `*.java`, `*.md`, `*.csv`, `*.txt` | Zero matches; the command exits `1` | Any JavaScript or Java test framework, assertion library, browser-automation tool or coverage collector |
| Test-shaped paths | `git ls-files` filtered for `test`, `spec`, `__tests__`, `coverage`, `fixture`, `mock` | Three names only: `LoginTest.java`, `test.py.txt`, `test.txt.txt` | A `test/`, `tests/`, `spec/` or `__tests__/` directory at any depth |
| Declared test command | `npm test` | Prints `Error: no test specified` and exits `1` (verified twice) | A wired suite reachable from the package manifest |
| Dependency graph | `npm ls --all` | `hello_world@1.0.0` followed by `(empty)` | A `devDependencies` runner such as Mocha, Jest or a `c8` coverage tool |
| CI configuration | Whole-tree name sweep for `.github/`, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci`, `.travis.yml`, `*.yml`, `*.yaml` | Nothing tracked | Any automated execution of tests |
| Every branch | `git grep` across all eight refs, excluding `blitzy/documentation` | `0` test-tooling matches on each ref | A suite hidden on `origin/QA-26-aug-branch` or the Blitzy branch |
| Embedded content | `100Pages.pdf` (4,090 decompressible streams, 52,353,600 characters of text), `industry.csv`, `sample.doc`, `demo.jpg` | Zero occurrences of `junit`, `selenium`, `webdriver`, `jest`, `mocha`, `pytest`, `testng`, `cypress`, `playwright`, `unit test`, `integration test`, `test strategy`, `quality gate`, `code coverage`, `test coverage` and `testing` | A testing plan recorded inside the committed corpus |

**The verdict is a decision, not an omission.** Three of the repository's own statements fix the position. `scripts.test` retains the npm-init placeholder `echo "Error: no test specified" && exit 1`, and requirement F-007-RQ-004 in §2.2.8 accepts that failing exit code as the declared state rather than a defect. §1.3.3 lists test automation and CI among the explicitly excluded capabilities. And `README.md` — `test project for backprop integration. Do not touch!` — combined with policy SP-09 in §6.4.7, makes the byte-identical response a property a change must preserve, so a committed suite would itself be a modification of the fixture whose value is its immutability.

The proportionate consequence is stated plainly: nothing in the repository verifies a change to `server.js`. The compensating practice is external and already documented — a probe that asserts the full contract (§6.5.3.1, metric MO-01) and a digest comparison of the checkout against the recorded hashes (§2.4.5, metric MO-11, policy SP-13). A test that is not wired cannot regress; a digest that is compared has no such weakness.

**What would require a real testing strategy.** The absence is proportionate only while the three invariants below hold, and each is recorded as a design constraint elsewhere.

| Change to the baseline | Why a testing strategy would then be required |
|---|---|
| Any bind widening beyond `127.0.0.1` (§6.4.1.1, SP-01) | Off-host callers create input variety that a constant-response probe cannot cover |
| Any response value derived from the request (§6.4.3.3, SP-04) | Each derived field becomes a case needing table-driven tests, and an injection surface needing negative tests |
| Any runtime dependency (§6.4.6.3, SP-08) | Dependencies introduce version drift, vulnerability scanning and mocking obligations that do not exist today |
| Any second module, branch, route or store (§6.1.1) | Cyclomatic paths beyond one, unit isolation between modules, and fixture data to seed and reset |

#### 6.6.1.2 The Basic Unit Testing Approach Used

Where verification is executed, it uses only facilities already present in the runtime, so that policy SP-08 (zero runtime dependencies) is preserved and no install step is introduced. Not one test file is committed today; the approach below is what the code permits and what was demonstrated against the unmodified checkout, with the suite held outside the repository so the `Do not touch!` rule is respected.

| Tool | Origin | Role in this system | Verified |
|---|---|---|---|
| `node:test` | Node.js built-in module | Test declaration, `before`/`after` hooks, TAP reporting | Suite of two tests executed; `# tests 2`, `# pass 2`, `# fail 0` |
| `node:assert/strict` | Node.js built-in module | Equality assertions on status, headers and body bytes | Used for all assertions in the executed suite |
| `node --test` | Node.js CLI | Runs test files and prints TAP; `--experimental-test-coverage` adds a coverage table | Ran in both forms; exit `0` on pass |
| `node:child_process` + `node:events` | Node.js built-in modules | Spawn `node server.js` and await the single readiness line before asserting | Readiness captured as exactly 41 bytes |
| Global `fetch` | Node.js runtime | Black-box HTTP client for the request matrix (no `supertest`, no `axios`) | Returned `200`, `text/plain`, `Content-Length: 14`, 14-byte body |

```js
// external suite: node --test greeting.test.mjs  (run from outside the checkout)
const child = spawn(process.execPath, ['server.js'], { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] });
const [line] = await once(child.stdout, 'data');
assert.equal(line.toString().trim(), 'Server running at http://127.0.0.1:3000/');
```

Executed against the checked-out baseline on Node.js v22.23.5, a two-test suite of this shape passed in 140.5 ms with the working tree still clean afterwards (`git status --porcelain` empty). Its tests asserted the F-001 payload contract (`200`, `text/plain`, `Content-Length: 14`, body equal to `Hello, World!\n`) and the F-004 uniformity rule (`POST`, `PUT` and `DELETE` to `/nope/deep?x=1` each returned `200` with 14 bytes).

**What a unit test can and cannot reach here.** `server.js` has exactly three executable regions — the module top level (offsets 0–342), the request handler (114–232) and the `listen` callback (266–339) — and all three run on import plus one request. There is therefore no statement a test can leave uncovered while the suite passes, no branch to exercise in isolation, and nothing to mock: the module opens no file, resolves no name, and calls no peer. That is precisely why the strategy in §6.6.1.4 is a thin matrix of black-box checks rather than a pyramid.

#### 6.6.1.3 Test Strategy Matrix

| Level | Applies at `c82e433` | Mechanism | Where the expectations come from |
|---|---|---|---|
| Unit (module contract) | Yes, outside the tree | Spawn the module, assert the readiness line, the response bytes and the three executable regions execute | §2.2.2 to §2.2.5; §6.6.2.1 |
| Integration (API contract) | Yes, black-box | HTTP client against `127.0.0.1:3000` covering method, path, body, HTTP version and `CONNECT` | §2.2.9 recipes; §6.6.2.2 |
| End-to-end (operator workflows) | Partially — manual | Run the four workflows of §1.3.1 and diff outputs between runs | §1.3.1; §6.6.2.3 |
| Performance | Yes, as a probe only | Sequential and concurrent loopback bursts; no threshold is declared by the repository | §5.4.5; §6.6.4.3 |
| Security | Yes, static plus protocol | Dependency audit, binder inspection, header and protocol probes, digest comparison | §6.4.6; §6.6.5 |
| Fixture integrity | Yes | `git ls-tree`, magic-byte reads, row counts, per-file `sha256` | §2.2.6, §2.2.7; §6.6.4.1 |
| Database integration | No | No store, driver, schema or migration exists | §3.5, §6.2.1 |
| External service mocking | No | No outbound socket, no stub target, no contract to fake | §6.1.2.2, §6.3.1 |
| UI automation and cross-browser | No | The only interface is `text/plain` over loopback; no DOM, no script, no browser-rendered content | §6.4.4.4 |
| Load, soak and resilience | No | One code path, no state, no peer; a second instance cannot bind (`EADDRINUSE`, exit `1`) | §6.1.3.1, §6.1.4 |

Three rows deserve their negative verdict spelled out, because each is a level a reviewer would otherwise expect. **Database integration testing has no subject**: `server.js` requires only `http` (line 1), no file, database or cache call exists in the tree, and `package-lock.json` has a single root entry with no resolved package, so there is no driver to instantiate and no schema to migrate. **External service mocking has no subject**: the module opens no client socket, so no stub, fake or contract double could be exercised. **UI automation has no subject**: the response is `text/plain` with a fixed 14-byte body and no `Content-Security-Policy`, no HTML, no script and no cookie — a browser would render plain text, so browser-automation frameworks (Selenium, Cypress, Playwright) have nothing to drive. `LoginTest.java` names that intent but cannot fulfil it: 13 lines, `package com.blitzyTest`, zero `import` statements, no annotations, no assertion, and a `main` body consisting of the bare identifier `Web` on line 7, with no `pom.xml`, `build.gradle` or JDK in the tree.

#### 6.6.1.4 Requirement-to-Test Traceability

Every functional requirement in §2.2 is decidable without a committed suite, because each acceptance criterion is a command result rather than an internal state. The mapping below is the complete traceability matrix for this system.

| Requirement group | Level | Executable check | Pass criterion |
|---|---|---|---|
| F-001-RQ-001 to RQ-005 (response contract) | Unit / API | `curl -s -i http://127.0.0.1:3000/` and `curl -s … | wc -c` | `200 OK`, `Content-Type: text/plain`, body 14 bytes, no extra headers |
| F-002-RQ-001 to RQ-004 (endpoint binding) | Unit / protocol | Connect on loopback, connect on the host's routable address, launch a second instance | Loopback `200`; routable address refused; second instance exits `1` with `EADDRINUSE` |
| F-003-RQ-001 to RQ-003 (readiness line) | Unit | Capture stdout and stderr of the spawned process | One line of 41 bytes, exact text, stderr `0` bytes while serving |
| F-004-RQ-001 to RQ-004 (uniform handling) | API | Method and path matrix, body-bearing `POST`, raw `CONNECT` | `200` with 14 bytes for every method except `CONNECT`, which receives a zero-byte close |
| F-005-RQ-001 to RQ-006 (corpus) | Fixture integrity | `git ls-tree -r --name-only HEAD`, magic-byte reads, `sha256sum` | 11 root paths, nine extensions, three binary signatures, two empty files |
| F-006-RQ-001 to RQ-004 (taxonomy) | Fixture integrity | `head -1`, `wc -l`, `sort | uniq -d` on `industry.csv` | Header `Industry`, 44 lines, 43 distinct rows, no code reference to the file |
| F-007-RQ-001 to RQ-004 (manifest) | Static | `grep -c '"dependencies"'`, `grep -n '"resolved"'`, `npm test` | No dependencies, no resolved record, `npm test` exits `1` |

The matrix is the answer to the question a testing chapter usually answers with a pyramid: for a system whose behaviour is one constant exchange, traceability is established by naming the command that decides each requirement, and every command above runs in seconds against the checkout alone.


### 6.6.2 Testing Approach

The approach below covers each mandated area at the level the system actually supports. Where an area has no subject, the absence is stated with the evidence that rules it out, so a reader can distinguish "not required" from "not implemented".

#### 6.6.2.1 Unit Testing

**Frameworks and tools.** There is no third-party test tooling in the repository and none may be added without breaching the zero-dependency posture of §6.4.7 policy SP-08. Unit-level verification therefore uses the runtime's own modules, and every one of them was exercised against the checkout.

| Tool | Kind | Purpose in this system | Observed behaviour |
|---|---|---|---|
| `node:test` | Built-in module | Declares tests, `before`/`after` hooks, TAP output | `# tests 2`, `# pass 2`, `# fail 0`, `# duration_ms 140.5` |
| `node:assert/strict` | Built-in module | Byte-level equality on the readiness line, headers and body | All assertions in the executed suite |
| `node --test <file>` | CLI runner | Discovery and execution; no config file exists to read | Exit `0` on pass; `--experimental-test-coverage` prints a coverage table |
| `node:child_process`, `node:events` | Built-in modules | Spawn `node server.js` and await the readiness line | Readiness captured at exactly 41 bytes |
| Global `fetch` | Runtime API | HTTP client for the request matrix | `200`, `text/plain`, `Content-Length: 14`, 14-byte body |

The Java artifact has no tooling at all and cannot acquire any within this tree. `LoginTest.java` holds `package com.blitzyTest`, `public class LoginTest`, zero `import` statements, no annotation, no assertion and a `main` whose body is the bare identifier `Web` on line 7; no `pom.xml`, `build.gradle`, `.classpath` or JDK configuration exists, and neither `java` nor `javac` was present in the verification environment. JUnit, TestNG, Mockito and Selenium/WebDriver appear nowhere in any manifest or import, so no Java test can be compiled, collected or run here. The file is a source-parsing fixture (§2.2.6, F-005-RQ-006), not a test.

**Test organization structure.** No test file is committed, so the structure is a property of the external suite a verifier writes; a layout that mirrors the requirement groups is what the executed probe used.

```text
fixture-tests/                 # outside the checkout: README.md says "Do not touch!"
  contract/greeting.test.mjs   # F-001 payload, F-004 uniformity
  lifecycle/bind.test.mjs      # F-002 binding, F-003 readiness, EADDRINUSE exit
  fixture/corpus.test.mjs      # F-005 corpus shape, F-006 taxonomy, F-007 manifest
```

Three organizational rules follow from the runtime rather than from convention. Every test file must spawn the server itself, because `server.js` exports nothing — `require('./server.js')` returns an object with `[]` keys and starts the listener as a side effect, so the module can only be exercised at process level. The suite must live outside the repository, because a committed test file would itself modify the fixture and violate the `Do not touch!` rule and policy SP-09. And the lifecycle group must run before and after the contract group on the same host, because port `3000` is a compiled constant (`server.js` line 4) with no override path — there is no `process.env` read anywhere in the module.

**Mocking strategy.** Nothing is mocked, and the reason is structural rather than stylistic. A mock replaces a collaborator whose behaviour a test does not control; this module has no collaborator. It opens no file, resolves no host name, opens no client socket, reads no clock, and requires only the core `http` module (line 1). Replacing `http.createServer` with a stub would leave the only assertion possible — that the stub was called — and would test the harness instead of the module.

| Candidate to mock | Present in the module | Correct treatment |
|---|---|---|
| Database driver or ORM | No driver, no schema, no dependency | Not applicable — nothing to substitute |
| Outbound HTTP client (`fetch`, `axios`, `http.request`) | Zero occurrences in any tracked file | Not applicable — no outbound call exists |
| Filesystem (`fs`) | Zero occurrences; `server.js` reads no file | Not applicable — the corpus is read only by external tooling |
| Environment or configuration loader | No `process.env`, `process.argv` or config file | Not applicable — host, port and payload are literals |
| Clock, randomness, timers | No `Date`, no `Math.random`, no timer in the module | Not applicable — output is constant |
| The HTTP server itself | `http.createServer` (line 6) | Never stubbed; the real loopback listener is the subject under test |

The one boundary that does need control is the port. Because `3000` cannot be configured, the harness owns exclusivity: it must confirm no process holds the port before spawning, must serialise itself against other suites on the same host, and must release the port before exiting. A second instance fails with an unhandled `'error'` event and exit code `1` (measured, 626 bytes of stderr), which is a legitimate assertion (F-002-RQ-004) but a false failure if it happens unintentionally.

**Code coverage requirements.** Coverage is a small, completely knowable number here: `server.js` is 342 bytes with exactly three executable regions, and all three run once the listener binds and one request is served.

| Coverage measure | Requirement | Mechanism | Measured result |
|---|---|---|---|
| Executable regions reached | 3 of 3 (whole-file 0–342, handler 114–232, `listen` callback 266–339) | Spawn the module, await readiness, issue one request | All three regions executed with count `1` under `NODE_V8_COVERAGE` |
| Line, function and branch coverage of `server.js` | 100%, or the suite is not testing the module | V8 coverage written on graceful process exit | Only achievable result is 100% or 0% — one straight-line path, no branch |
| Coverage of the test harness itself | Not a target | `node --test --experimental-test-coverage` | Reported 100% for the harness file, which is expected and irrelevant |

Two mechanics matter and were measured rather than assumed. The test-runner's `--experimental-test-coverage` table covers only files loaded in the runner process, so a spawned `server.js` never appears in it — the earlier run reported 100% for the harness and omitted the module entirely. Capturing the module's coverage requires `NODE_V8_COVERAGE` inherited by the child *and* a graceful exit; a child terminated by `SIGTERM` writes no coverage file at all, because the module installs no signal handler (§4.5). The pragmatic rule for this system is that the readiness assertion plus one 14-byte response is the coverage gate: the module has no unreached statement to measure.

**Test naming conventions.** Names are derived from the requirement IDs of §2.2 so a failing test names the specification clause it defends, and every name states the observed behaviour rather than the method called.

| Convention | Pattern | Example from the executed suite |
|---|---|---|
| Behaviour test | `F-<feature>: <observable behaviour>` | `F-001: greeting is byte-exact` |
| Rule test | `F-<feature>: <rule the request space must obey>` | `F-004: method and path are ignored` |
| Failure-path test | `F-<feature>-RQ-<n>: <failure and expected outcome>` | `F-002-RQ-004: second instance exits 1 with EADDRINUSE` |
| Fixture test | `F-<feature>: <artifact and invariant>` | `F-005: corpus is 11 root files across nine extensions` |

**Test data management.** There is no seed data, no database fixture and no generated payload. The three data classes that do exist are each immutable inputs.

| Data class | Examples | Management rule |
|---|---|---|
| Process constants | `hostname = '127.0.0.1'`, `port = 3000`, `'Hello, World!\n'` | Never parameterised or overridden; assertions compare against the literals |
| Committed corpus | `industry.csv` (43 rows), `100Pages.pdf`, `demo.jpg`, `sample.doc`, `LoginTest.java`, two 0-byte files | Read-only; opened by tests for assertions only, never copied into or written inside the checkout |
| Expected literals | The 41-byte readiness line, the 14-byte body, the header set | Declared inline in the test file; no golden-file directory exists or is needed |

Three rules keep test data from corrupting the fixture. No test may write inside the checkout — asserts the two zero-byte files by digest `e3b0c442…b855` rather than by rewriting them, and the executed suite left `git status --porcelain` empty. `industry.csv` assertions are limited to shape (header `Industry`, 44 lines, 43 distinct labels). And the synchronization token is the readiness line rather than a fixed sleep, so a slow host delays a test instead of failing it.

#### 6.6.2.2 Integration Testing

**Service integration test approach.** No service integrates with this one, so integration testing reduces to the two boundaries the process genuinely crosses: the operating-system socket layer and the process lifecycle. Both were probed and both are deterministic.

| Integration boundary | Test | Expected outcome | Evidence basis |
|---|---|---|---|
| Kernel socket (loopback admit) | Connect to `127.0.0.1:3000` | `200`, `text/plain`, 14 bytes | `LISTEN` row `0100007F:0BB8` in `/proc/net/tcp` |
| Kernel socket (off-loopback refuse) | Connect to the host's routable address on port `3000` | Connection refused; `curl` exit `7` | Measured on `100.64.48.14:3000` |
| Process lifecycle (port exclusivity) | Start a second `node server.js` while the first runs | Exit code `1`, `EADDRINUSE` on stderr, first process unaffected | 626-byte stderr trace, unhandled `'error'` event |
| Process lifecycle (termination) | Send `SIGTERM` to the running process | Process gone within 0.4 s, port released (`curl` exit `7`), no shutdown line | Measured; no `SIGTERM`/`SIGINT` handler exists |
| Runtime HTTP parsing | Send a malformed request line; send a 20 KB header | `400 Bad Request` + `Connection: close`; `431 Request Header Fields Too Large` | Measured on raw sockets |
| Corpus ingestion | Point an external parser at the repository root | All 11 files read; no file opened by the service itself | Workflow 3 of §1.3.1 |

**API testing strategy.** The API is one endpoint with one response, so the strategy is an exhaustive black-box matrix rather than a sampling strategy: the whole request space is enumerable, and each cell below is a pass/fail assertion.

| Case | Request | Expected response | Requirement |
|---|---|---|---|
| Greeting | `GET /` | `200`, `text/plain`, `Content-Length: 14`, body `Hello, World!\n` | F-001-RQ-001 to RQ-003 |
| Method uniformity | `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`, `TRACE` on `/nope/deep?x=1` | Each `200` with 14 bytes; `HEAD` `200` with no body | F-004-RQ-001, F-004-RQ-002 |
| Body indifference | `POST` with a JSON or 5 MiB body | `200` with 14 bytes; body never read | F-004-RQ-003 |
| Header indifference | `Authorization`, `Accept: application/json`, `Accept-Encoding: gzip`, `Origin` | Identical response; no `Access-Control-Allow-Origin`, no content negotiation | F-001-RQ-004, F-001-RQ-005 |
| Path indifference | `/`, `/health`, `/metrics`, `/livez`, `/__test__` | All `200` with 14 bytes — no path is distinguishable | F-004-RQ-002 |
| Protocol version | `HTTP/1.0` without `Host` | `200`, `Connection: close`, no `Content-Length` | F-004-RQ-001 |
| Tunnel exception | Raw `CONNECT example.com:443` | Zero response bytes, then close | F-004-RQ-004 |
| Runtime rejection | `GARBAGE` request line; 20 KB header | `400` with `Connection: close`; `431` | F-004 (documented divergence) |
| Unreachable statuses | Any input seeking `401`, `403`, `404`, `405`, `429` or `5xx` | None produced; the application has one outcome | §6.4.3.3 |

**Database integration testing.** Not applicable. There is no database, cache, queue or file store: `server.js` requires only `http`, contains no `fs` call, and `package-lock.json` declares `lockfileVersion` 3 with a single root entry and no `resolved` or `integrity` record, so no driver can be present. `industry.csv` is a 749-byte static file that no code references — grep across `*.js`, `*.java`, `*.json` and `*.md` for `industry` returns nothing — so it cannot serve as a test dataset for a persistence layer that does not exist (§6.2.1 reaches the same determination).

**External service mocking.** Not applicable. The module opens no client connection of any kind: `http.request`, `https`, `fetch`, `axios`, `net.`, `tls`, `dgram` and every database driver have zero occurrences across all tracked files. There is no contract to stub, no latency to simulate, and no failure mode to inject at an integration boundary. The only "external" parties are the operator's HTTP client and the host kernel, and both are real in every test.

**Test environment management.** One host, one process, no install step. The requirements are few enough to state exhaustively.

| Requirement | Detail | Consequence if unmet |
|---|---|---|
| Node.js runtime | Any release that provides `node:test` and global `fetch`; the module itself declares no `engines` | The harness fails to run while the module still runs — pin the runtime in the harness, not in the repository |
| Loopback interface and free port `3000` | The port is a compiled constant with no override path | A bind conflict yields `EADDRINUSE` and exit `1`, indistinguishable from a genuine failure unless the harness asserts it deliberately |
| Clean checkout at `c82e433` | Per-file digests from §2.4.5; `git status --porcelain` empty | A modified module invalidates every assertion built on the 14-byte contract (SP-09, SP-13) |
| Unprivileged account | The process needs no privileged port and opens no file for writing | Running as root grants capabilities the service never uses (SP-10) |
| No container, supervisor or CI runner | None exists in the tree; the harness spawns the process itself | Containerising would change reachability, since the bind is loopback-only (§3.6.3) |
| Environment variables | Ignored by the module — it reads none | Passing `PORT` or `HOST` has no effect; do not design a suite around them |

Preparation is therefore: confirm the port is free, confirm the checkout digest, confirm the runtime, then spawn. Teardown is: send `SIGTERM`, confirm the exit, confirmation is a refused connection (`curl` exit `7`), and confirm `git status --porcelain` is still empty. Nothing is provisioned and nothing is cleaned up beyond that, because the process owns no state.

#### 6.6.2.3 End-to-End Testing

**E2E scenarios.** End-to-end testing means the four primary user workflows of §1.3.1, each of which is reproducible from a clean checkout without a harness.

| Scenario | Steps | Expected observable result |
|---|---|---|
| E2E-1 Start the fixture | `git checkout c82e433`; `node server.js` from the root | One stdout line, exactly 41 bytes: `Server running at http://127.0.0.1:3000/`; stderr empty |
| E2E-2 Exercise the endpoint | Issue any method to any path on `http://127.0.0.1:3000/` | `200`, `text/plain`, 14-byte body, for every method except `CONNECT` |
| E2E-3 Ingest the corpus | Point an analysis or documentation process at the repository root | All 11 files readable, nine extensions, three binary formats parsed by content |
| E2E-4 Compare runs | Repeat E2E-1 to E2E-3 against the same commit and diff the outputs | Empty diff — the fixture's stated purpose in `README.md` |

E2E-4 is the only scenario whose failure is meaningful in a regression sense, and it is why the digest comparison (MO-11) belongs in the end-to-end set: a diff between two runs can only appear if the checkout, the runtime or the host changed.

**UI automation approach.** Not applicable, and the reason is not merely that no test tool exists. The service emits `Content-Type: text/plain` with a fixed 14-byte body (`server.js` lines 8–9), sets no `Content-Security-Policy`, `X-Frame-Options` or any other hardening header, writes no `Set-Cookie`, and serves no HTML, script, style or image — measurable on every response. A browser given that response renders plain text, so there is no DOM to query, no event to drive, no selector to bind and no rendered state to screenshot. Selenium, Cypress, Playwright and Puppeteer appear in no manifest anywhere in the repository, and the one file that names browser automation — `LoginTest.java`, with its bare `Web` identifier and no import — does not compile and has no login flow in this repository to exercise.

**Test data setup and teardown.** Setup is empty by construction: no database to seed, no user to create, no file to generate, no environment variable to set. Teardown is equally short and was verified on every probe.

| Phase | Action | Verification |
|---|---|---|
| Setup | Confirm no listener on `127.0.0.1:3000`; confirm the checkout digests; spawn `node server.js` | Readiness line within a few hundred milliseconds (measured 29–35 ms to first successful response) |
| Exercise | Run the request matrix and the corpus assertions | Each case compared to the literals in §6.6.2.2 |
| Teardown | `SIGTERM` the process; confirm the port is refused; confirm the working tree is clean | `curl` exit `7` with status `000`; `git status --porcelain` empty |
| Residual state | None — no temp file, no log file, no cache entry, no row | Nothing to remove; only kernel socket bookkeeping in `TIME_WAIT` expires on its own |

**Performance testing requirements.** Performance testing exists here to bound a regression, not to characterise load. The measured baseline is sub-millisecond on loopback, and the cost structure explains it: the runtime parses the request, three statements execute with no I/O or allocation beyond the response, and a fixed header block plus 14 bytes is serialised.

| Scenario | Samples | Measured baseline | Usable threshold |
|---|---|---|---|
| Sequential, one connection per request | 50 | Mean 0.3 ms; p50 0.2 ms; p95 0.6 ms; max 2.1 ms | p95 at or below 10 ms |
| Concurrent, 50 threads, all in flight | 200 | 71 ms wall total; all `200` with 14 bytes; mean 3.3 ms; p95 8.1 ms; max 14.0 ms | Zero incorrect responses; p95 at or below 50 ms |
| Throughput | 200 | Approximately 2.8k responses/s from a same-host client | Not a commitment — the load driver bounds it, not the service |
| Process resources after a burst | 200 | RSS 58,808 kB; 7 threads; 22 descriptors | RSS stable across gauges minutes apart; descriptor count flat |

Three requirements shape any performance run. The client and the server must be on the same host, because the listener is loopback-only and an off-host driver cannot connect at all. The probe must impose its own timeout, because the module configures none — a peer that withholds part of its header block held a socket open for 75 s while other requests continued to be served. And results must be read as an upper bound on server work that includes the client, the transport and the runtime's parsing, so a latency difference between two runs carries no information about correctness. Thresholds and their derivation are restated as quality gates in §6.6.4.3.

**Cross-browser testing strategy.** Not applicable. No browser is a supported client of this system: the payload is `text/plain`, there is no HTML, no script, no cookie, no CORS header and no HTTPS, and the listener is unreachable from any other host. Browser differences cannot manifest in a 14-byte plain-text body served over plain HTTP on loopback. If the service ever served HTML or script, the trigger list in §6.6.1.1 would apply and a browser matrix would become mandatory alongside TLS and a CSP (§6.4.4.4).

#### 6.6.2.4 Example Test Patterns

Four patterns cover the entire testable surface. Each was executed against the unmodified checkout from a directory outside the repository, and each is short enough to paste into a harness.

**Pattern 1 — process lifecycle with readiness synchronisation.** Assert the F-003 line before asserting anything about the endpoint, so a bind failure is reported as a bind failure rather than as a timeout.

```js
const child = spawn(process.execPath, ['server.js'], { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'] });
const [line] = await once(child.stdout, 'data');
assert.equal(line.toString().trim(), 'Server running at http://127.0.0.1:3000/');
```

**Pattern 2 — byte-exact contract assertion.** Compare the body to the literal, not to a trimmed or normalised copy, because the trailing newline is part of the contract (F-001-RQ-003).

```js
const res = await fetch('http://127.0.0.1:3000/');
assert.equal(res.status, 200);
assert.equal(res.headers.get('content-length'), '14');
assert.equal(await res.text(), 'Hello, World!\n');
```

**Pattern 3 — table-driven uniformity.** One loop asserts F-004 over the whole request space; the same shape extends to paths and headers without new test files.

```js
for (const method of ['POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']) {
  const res = await fetch('http://127.0.0.1:3000/nope/deep?x=1', { method });
  assert.equal(res.status, 200);
  assert.equal((await res.text()).length, 14);
}
```

**Pattern 4 — failure path and fixture integrity.** The bind conflict is asserted as a deliberate expectation, and the corpus is asserted by command output rather than by a test-library API, because the corpus is shell-verifiable by design (§2.2.9).

```js
const second = spawnSync(process.execPath, ['server.js'], { cwd: REPO, encoding: 'utf8' });
assert.equal(second.status, 1);
assert.match(second.stderr, /EADDRINUSE/);
```

```bash
git ls-tree -r --name-only HEAD | wc -l          # expect 11
head -1 industry.csv                             # expect Industry
wc -l industry.csv                               # expect 44
```

Running patterns 1 and 3 as a single suite produced `# tests 2`, `# pass 2`, `# fail 0` in 140.5 ms. Pattern 4's shell assertions are the recipes of §2.2.9 and need no runner at all, which is why they remain the primary verification path for a repository that declares no test framework.


### 6.6.3 Test Automation

Automation here is a documented absence with a defined shape: the repository has no pipeline, no trigger and no runner wiring, and the checks that would be automated are short enough that a reader can run all of them by hand in seconds. What follows states what exists, what a pipeline would have to satisfy, and which automation constraints the code itself imposes.

#### 6.6.3.1 CI/CD Integration

No pipeline exists at HEAD. The tree contains no `.github/` directory, no `.gitlab-ci.yml`, no `Jenkinsfile`, no `.circleci` configuration, no `azure-pipelines.yml`, no build badge in `README.md` and no test step in `package.json` beyond the placeholder that fails by design. Every ref carries the same absence: `git ls-tree -r` shows no workflow or CI file on `QA-14-dec-win-vm-branch`, `main`, `origin/QA-26-aug-branch`, `origin/Win-QA-Branch-19-dec` or the Blitzy branch.

| Pipeline concern | State at `c82e433` | What a pipeline would require |
|---|---|---|
| Workflow definition | Absent — no CI file of any format | A workflow whose only stage spawns `node server.js` and probes it |
| Install step | Not needed — `npm ci --dry-run` reports `up to date in 168ms` with no network fetch | Skip it; if run, npm 7 or later so the `lockfileVersion` 3 lockfile is readable |
| Build step | Absent — no transpiler, bundler or artefact | Nothing to build, cache or publish |
| Test step | `npm test` prints `Error: no test specified` and exits `1` | Do not wire it unchanged: it would fail every build by design (F-007-RQ-004) |
| Container or publish step | Absent — no `Dockerfile`, no `main` target, no `publishConfig` | Nothing to push; containerising would also break the loopback-only bind (§3.6.3) |
| Platform matrix | Absent, though the `QA-…` and `Win-…` branch names record that host parity is the property of interest | The same probe on each OS; the module uses no platform-specific API |

The single requirement a pipeline must not get wrong is the one §3.6.5 already records: `npm test` is not a gate. A correct gate starts the process, waits for the readiness line, requests `http://127.0.0.1:3000/` and asserts `200`, `text/plain` and a 14-byte body — the shape of the executed suite in §6.6.2.4.

**Verified automation path without a dependency.** The runtime can produce CI-consumable output on its own, which is what makes a pipeline feasible without touching the manifests. `node --test --test-reporter=junit` emitted well-formed JUnit XML with one `<testcase>` per test and the aggregate counts as comments, exit code `0`. That means a hosted CI runner could consume results with no reporter package, no `devDependencies` entry and no breach of policy SP-08.

#### 6.6.3.2 Automated Test Triggers

No trigger exists, because nothing is wired to anything. The table records each conventional trigger and the substitute that actually applies.

| Trigger | State in the repository | Standing substitute |
|---|---|---|
| Push or pull-request hook | Absent — no CI configuration to carry a hook | Operator runs the external suite before committing, per the `Do not touch!` rule |
| Scheduled run | Absent — no scheduler, no cron entry, no workflow `schedule` block | The liveness probe interval of §6.5.6.5, owned outside the repository |
| Tag or release gate | Absent — version stays `1.0.0`; no tag-triggered workflow | Digest comparison of the checkout against §2.4.5 (SP-13) |
| Pre-start verification | Absent in code; the operator may run it | Readiness line, `git status --porcelain` empty, port free |
| Deployment-time verification | Absent | Post-start probe asserting the four-part contract (MO-01) |

The one trigger the system arguably needs is a pre-deployment digest check, because it is the only automated control that detects a modified checkout. It costs one `sha256sum` invocation and requires no infrastructure.

#### 6.6.3.3 Parallel Test Execution

Parallelism is constrained by a compiled constant rather than by tooling. `const port = 3000` (`server.js` line 4) has no override path — the module reads no environment variable and accepts no argument — and a second bind attempt fails with `EADDRINUSE` and exit code `1`. Two suites therefore cannot run two instances on one host.

| Parallelisation axis | Feasible | Constraint |
|---|---|---|
| Concurrent requests against one instance | Yes | Measured 200 concurrent requests over 50 threads: all `200` with 14 bytes in 71 ms |
| Parallel test files, each spawning its own server, same host | No | Port `3000` is exclusive; the second spawn exits `1` with `EADDRINUSE` |
| Parallel suites on separate hosts | Yes | Each host needs its own checkout and a free port `3000` |
| Parallel test files sharing one spawned instance | Yes | Requires the harness to own the process and pass its base URL to each file |

Three practical points settle the choice. The whole suite runs in about 140 ms, so parallel execution buys nothing measurable. Concurrency is not the same axis as parallel test processes: the service handles concurrent requests effortlessly, while it cannot host two listeners. And because there is no store, no shared fixture and no mutable state, serialising the suite costs nothing but time it does not have.

#### 6.6.3.4 Test Reporting Requirements

There is no reporting configuration, no reporter dependency and no results directory in the repository. Reporting is whatever the runner writes to stdout plus the exit code, and that is sufficient because there are three facts to record.

| Report element | Source | Format | Requirement |
|---|---|---|---|
| Per-test outcome and duration | TAP stream from `node --test` | `ok N - <name>` with `duration_ms`, plus `# pass` / `# fail` counts | Retained verbatim; the counts are the pass/fail gate |
| Machine-readable result for a CI consumer | `node --test --test-reporter=junit` | JUnit XML with `<testcase name=… time=…/>`; verified emission, exit `0` | Optional; needs no dependency |
| Process evidence | Captured stdout and stderr of the spawned server | 41-byte readiness line on stdout; 0 bytes on stderr while serving; 626-byte `EADDRINUSE` trace on failure | Retained on the host only, per policy SP-11 |
| Conformance and provenance | Probe status, `Content-Type`, `Content-Length`; per-file `sha256` | Recorded in the run log against the §2.4.5 values | The only evidence that the reviewed code is the code under test |

Two reporting rules follow from the system. A report must include the process's captured output, because the readiness line is the only positive evidence that the listener bound — a suite that reports only `2 passing` cannot distinguish a genuinely successful run from a probe against a stray process on port `3000`. And crash traces stay on the host: they name absolute filesystem paths, so a published report should carry the exit status and the error code (`EADDRINUSE`) rather than the raw trace (SP-11, §6.4.4.3).

#### 6.6.3.5 Failed Test Handling and Flaky Test Management

A failure here is classifiable in one step, because each failure mode has a distinct signature and all of them were measured. The table is the triage procedure, and each row routes to the runbook that resolves it when the cause is environmental rather than a defect.

| Observed failure | Cause | Correct action |
|---|---|---|
| Child exits `1`; stderr contains `EADDRINUSE` and a 626-byte trace | Port `3000` already held — a stray instance or another process | Free the port and rerun; assert this outcome deliberately as F-002-RQ-004 (RB-01, RB-02) |
| Readiness assertion fails or times out | Process failed to bind, or module not found because `main` points at the absent `index.js` | Read the captured stderr; relaunch from the repository root with `node server.js` (RB-01) |
| Status or `Content-Type` differs, or body length is not 14 | Something other than this module owns the port, or the checkout was modified | Compare the checkout digest against §2.4.5, then identify the port holder (RB-02, RB-04) |
| `400` or `431` returned to a probe | The probe request was malformed or over-large; the listener is healthy | Fix the probe; do not restart the service |
| Latency above threshold while responses are correct | Host scheduling or a competing process | Treat as S3; inspect host load before treating it as a defect (MN-05) |
| Connection refused with no status (client exit `7`) | Process absent or exited | Restart; verify the readiness line (RB-01) |

**Flaky tests.** The determinism position is strong, and it was measured rather than assumed: three consecutive runs of the same two-test suite each reported `# pass 2` and `# fail 0`, and the response is a constant with no dependence on time, randomness, environment, peer or store. Any flakiness therefore originates in the harness, and there are exactly four sources worth naming.

| Flake source | Mechanism | Prevention |
|---|---|---|
| Fixed sleeps instead of readiness synchronisation | A `sleep` that is too short starts asserting before the bind completes | Await the 41-byte readiness line; readiness measured at 29–35 ms makes a generous timeout unnecessary |
| Residual port occupancy | A previous suite's process outlives the test run and the next spawn fails with `EADDRINUSE` | `SIGTERM` in teardown, then confirm a refused connection (client exit `7`) before the next spawn |
| Latency thresholds set too tight | A burst raises p95 to 8.1 ms on a healthy service, and host load moves it further | Assert correctness unconditionally and latency against the loose bands of §6.6.4.3 |
| Probing a stray listener | Some other process already answers on port `3000` with a different body | Assert the full contract, not just the status code, so a squatter fails the run rather than passing it |

**Quarantine policy.** A test that fails intermittently must not be retried blindly, because for this system a retry that passes is evidence of a harness defect rather than of a robust service — the same request must produce byte-identical output every time. The correct sequence is: capture the failure signature, classify it against the table above, fix the harness or the host, and only then rerun. There is no retry, backoff or quarantine mechanism in the repository, and none should be added while the response remains constant.


### 6.6.4 Quality Metrics

Metrics are stated here as targets a verifier can check, not as commitments the repository makes: no coverage threshold, success-rate policy or performance budget is declared anywhere in the tree, and there is no configuration file in which one could be recorded. The values below are derived from measurement of the checked-out baseline and from the requirement acceptance criteria in §2.2.

#### 6.6.4.1 Code Coverage Targets

Coverage for this system is a three-value question rather than a percentage to negotiate. `server.js` is 342 bytes with three executable regions and no branch, so a suite either reaches all of them or reaches none.

| Coverage target | Value | Measurement mechanism | Status at `c82e433` |
|---|---|---|---|
| Executable regions of `server.js` | 3 of 3 — whole file (0–342), handler (114–232), `listen` callback (266–339) | `NODE_V8_COVERAGE` on a graceful exit; each region observed with count `1` | Achievable and achieved by the probe suite in §6.6.1.2 |
| Line, function and branch coverage of `server.js` | 100% line and function; branch not applicable (no conditional exists) | Same V8 report | 100% or 0% are the only reachable outcomes |
| Coverage of the fixture corpus | Every asserted invariant executed — 11 paths, 9 extensions, 3 binary signatures, 2 empty files, 44 CSV lines | `git ls-tree`, `od` magic bytes, `sha256sum`, `wc -l`, `sort -u` | Complete when the §2.2.6 and §2.2.7 recipes run |
| Coverage tooling configuration | None required; no `nyc`, `c8` or `istanbul` config exists to maintain | Built-in `node --test --experimental-test-coverage` | No configuration file exists in the tree |

Two caveats keep the target honest. Coverage of the *product* cannot be obtained from the test-runner's own coverage table, because the server runs in a spawned child and only files loaded in the runner process are reported; the mechanism that does work requires an inherited `NODE_V8_COVERAGE` and a graceful exit, since a `SIGTERM`-killed child writes no coverage at all (measured). And coverage is not the metric that protects this fixture: a suite could reach 100% of three regions while the payload had changed. Digest equality against §2.4.5 is the control for that risk, and it is a quality gate in §6.6.4.4.

#### 6.6.4.2 Test Success Rate Requirements

| Requirement | Value | Rationale | Evidence |
|---|---|---|---|
| Pass rate for a conforming baseline | 100% — every assertion, every run | The response is a constant; a single failure is a defect or an environment fault, never tolerable variance | Three consecutive runs of the probe suite each reported `# pass 2`, `# fail 0` |
| Retries permitted to reach a pass | Zero | A retry that passes would mask a substituted listener or a harness race | No retry logic exists, and none is appropriate (§6.6.3.5) |
| Acceptable false-negative rate | Zero for contract assertions | A stale or squatted port must fail the run rather than pass it | The suite asserts headers and body length, not only the status code |
| Minimum evidence per run | Readiness line, per-test TAP outcome, exit code, captured stderr | Without the readiness line a pass cannot be attributed to this module | Readiness captured at exactly 41 bytes |
| Advisory-failure tolerance | Latency and resource assertions only | Host scheduling moves these numbers on a healthy service | Burst p95 of 8.1 ms on an unmodified baseline |

#### 6.6.4.3 Performance Test Thresholds

Every threshold below sits well above the measured baseline, because a burst legitimately moves latency into the low single-digit milliseconds and RSS by about 11 MB without any fault. The identifiers are usable in a report.

| ID | Threshold | Measured baseline | Severity if breached |
|---|---|---|---|
| PT-01 | Sequential probe p95 at or below 10 ms over 50 samples | Mean 0.3 ms; p95 0.6 ms; max 2.1 ms | S3 — inspect host load before treating as a defect |
| PT-02 | Concurrent burst p95 at or below 50 ms over 200 requests at 50 threads, with zero incorrect responses | 71 ms wall total; mean 3.3 ms; p95 8.1 ms; max 14.0 ms | S3 — same; correctness is non-negotiable, latency is advisory |
| PT-03 | Zero non-`200` or non-14-byte responses under a 200-request burst | 200 of 200 correct | S1 — a contract failure under load is a defect |
| PT-04 | RSS stable across gauges minutes apart at rest; a single burst may add about 11 MB transiently | 58,808 kB after 200 requests; 7 threads; 22 descriptors | S4 — sample again, then restart (RB-05) |
| PT-05 | Descriptor count flat across 50 sequential requests; a sustained rise above 32 is a finding | 22 before and after 50 requests | S4 — indicates held sockets, often a half-open peer (RB-03) |
| PT-06 | Readiness within 1 s of launch | 29, 30 and 35 ms across three launches | S1 — a slow launch is a bind problem, not a performance problem |

Three performance classes are deliberately not thresholded because the system cannot satisfy or measure them meaningfully: throughput targets (a same-host client bounds the figure, not the service), error-rate budgets (no `5xx` path exists), and saturation metrics (no queue, no pool, no store). The full reasoning is in §5.4.5 and §6.5.3.2.

#### 6.6.4.4 Quality Gates

A gate here is a check that must hold before the checkout is trusted or a run is reported as passing. Ten gates cover the system; each is one command or one assertion, and each cites what it protects.

| Gate | Condition | Blocking | Protects |
|---|---|---|---|
| QG-01 | `git status --porcelain` is empty and the checkout is at `c82e433` | Yes | The fixture's immutability (`README.md`, SP-09) |
| QG-02 | Per-file `sha256` matches §2.4.5 — `server.js` reading `332fc2d0…acc2e0` | Yes | That the reviewed code is the code under test (SP-13, MO-11) |
| QG-03 | `grep -c '"dependencies"' package.json` returns `0` and the lockfile holds only the `""` root entry | Yes | The zero-dependency posture (SP-08, SR-06) |
| QG-04 | The readiness line is exactly `Server running at http://127.0.0.1:3000/` at 41 bytes | Yes | That the listener bound (F-003-RQ-001, RQ-002) |
| QG-05 | One probe returns `200`, `text/plain`, `Content-Length: 14` and a 14-byte body | Yes | The response contract (F-001-RQ-001 to RQ-003, MO-01) |
| QG-06 | The method, path and header matrix returns identical bytes; `CONNECT` closes with zero bytes | Yes | Uniform handling (F-004, §6.6.2.2) |
| QG-07 | Exactly one `LISTEN` entry on `0100007F:0BB8`, and the host's routable address is refused | Yes | Loopback confinement, the only access control (SP-01, SR-01) |
| QG-08 | A second instance exits `1` with `EADDRINUSE` on stderr | Advisory | Fail-fast behaviour (F-002-RQ-004) |
| QG-09 | Corpus shape holds: 11 root paths, 9 extensions, 3 binary signatures, 2 empty files, `industry.csv` at 44 lines with 43 distinct labels | Yes | The fixture corpus (F-005, F-006) |
| QG-10 | `npm test` still prints `Error: no test specified` and exits `1` | Advisory | That the manifest has not silently gained a runner (F-007-RQ-004) |

The gates divide cleanly by failure meaning. QG-01 to QG-07 and QG-09 are blocking because each protects a property a consumer depends on; QG-08 and QG-10 are advisory because they confirm a documented quirk rather than a functional guarantee — a failing `npm test` is the expected state, not a defect. Two rule-level statements in §6.4.7 sit above all ten: SP-09 forbids changing the constant response, and SP-02 makes any change to the bind address a security review rather than a configuration edit, so a gate failure that would require a source change escalates to the repository owner instead of being fixed at the host.

#### 6.6.4.5 Documentation Requirements

No test documentation exists: no test plan, no test README, no results directory, no coverage badge and no `CONTRIBUTING` file. Two obligations survive that absence.

| Documentation artifact | State | Requirement |
|---|---|---|
| Test plan or strategy document | Absent from the repository | This section is the record; it must be updated rather than supplemented by an in-tree document |
| Run record for a verification | Absent | Each run must record the commit, the runtime version, the exit code, the readiness line, the per-test outcomes and the digests compared |
| Change record for a modified checkout | Absent | Any commit against the baseline owes a digests diff, a probe transcript and an explicit statement that the 14-byte contract is preserved (SP-09) |
| Operator-visible documentation | `README.md` is 2 lines, `# hao-backprop-test` and `test project for backprop integration. Do not touch!` | Must not be expanded with test instructions; harness documentation lives outside the checkout |
| In-code documentation | None — `server.js` has no comment | Not required: the module is 15 lines and self-describing |

The reason to keep documentation out of the tree is the same reason to keep the suite out of it: the fixture's value is that its 11 files do not change, and every file added would alter the corpus that F-005 requires to stay at exactly eleven root paths. A verification record therefore belongs to the run, not to the repository, and the four fields above are the minimum that makes a run reproducible by someone else.


### 6.6.5 Security Testing Requirements

Security testing follows the control matrix of §6.4.6 and is executed as a set of probes against the running process plus static checks against the tree. Because eight controls are implemented and thirteen are absent (§6.4.6.4), the plan tests what exists and records the absent classes with the change that would make each applicable, rather than reporting them as untested gaps.

| Security test | Method | Expected result | Control protected |
|---|---|---|---|
| Off-loopback refusal | Connect to the host's routable address on port `3000` | Connection refused, client exit `7`, while `127.0.0.1:3000` returns `200` | SR-01, SP-01, SP-02 |
| Listener inventory | Read `/proc/net/tcp` while the process runs | Exactly one `LISTEN` row on `0100007F:0BB8`; no wildcard address | SR-01, SP-01 |
| Fingerprint suppression | Inspect the response header block | No `X-Powered-By`, `Server`, `ETag`, `Last-Modified` or version banner | SR-05, SP-06 |
| Error-body discipline | Send a malformed request line and an oversized header | `400` and `431` with empty bodies and `Connection: close`; no stack, path or framework detail | SR-05, SP-06 |
| Framing rejection before application code | Same probes, confirming the handler never sees the input | Rejection produced by the Node.js parser, not by the module | SR-04, SP-05 |
| Credential absence | Text search of every tracked file for `BEGIN PRIVATE KEY`, `BEGIN RSA`, `password`, `secret`, `token`, `apikey`, `bearer` | No match; no `.env`, `.npmrc` or `.nvmrc` exists | SR-02, SP-07 |
| Supply-chain audit surface | `npm ls --all` and a read of `package-lock.json` | `(empty)` dependency tree; one root entry, no `resolved` or `integrity` record, so no package version exists to compare against an advisory database | SR-06, SP-08 |
| Session and token absence | Assert no `Set-Cookie`, `WWW-Authenticate` or correlation header on any request shape | None emitted; no session or token concept exists to test | §6.4.2.3, §6.4.2.4 |
| Header-hardening negative test | Assert the absence of `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy`, `X-Content-Type-Options` and `Access-Control-Allow-Origin` | All absent — recorded as an accepted gap, not a pass on a control | F-001-RQ-005, §6.4.4.4 |
| Tunnel handling | Send a raw `CONNECT example.com:443` | Zero response bytes, then close — no forward proxy is created | F-004-RQ-004, §6.4.7.2 |
| Crash-output custody | Capture stderr of a bind conflict and confirm where it is retained | 626-byte trace naming `EADDRINUSE` stays on the host; only the exit code and error code are reported onward | SP-11, SR-08 |
| Checkout integrity | `sha256sum` each tracked file against §2.4.5 | `server.js` reads `332fc2d0…acc2e0`; two empty files read `e3b0c442…b855` | SR-07, SP-13, QG-02 |

**Security test classes that have no subject.** Each row below would belong in a conventional security test plan; none can be executed here, and the third column names the change that would make it applicable. This mirrors the trigger table in §6.6.1.1 and the conditions in §6.4.1.3.

| Test class | Why it cannot run at `c82e433` | Becomes applicable when |
|---|---|---|
| Authentication bypass, credential stuffing, MFA coverage | No principal, credential, session or token exists; the handler never reads a header | Any identity mechanism is introduced, which must follow a bind widening (SP-03) |
| Authorization matrix and privilege escalation | No role, permission or object identifier exists; every request is allowed identically | Any resource or role is introduced (§6.4.3.1, §6.4.3.3) |
| Session fixation, CSRF, cookie theft | No `Set-Cookie` is ever emitted; no browser-held state exists | Any session is introduced (§6.4.2.3) |
| Injection (SQL, command, template) and path traversal | No parser, no query, no filesystem path and no shell is reached by request data | Any request value reaches a store, a file or a shell (SP-04) |
| XSS and content sniffing | The body is `text/plain` with no HTML, script or style | Any HTML or user-derived content is served |
| TLS configuration, cipher suites, certificate validity | Plain HTTP over loopback; no `https`, certificate or key exists in the tree | The listener becomes reachable off-host (§6.4.4.4, SP-03) |
| Rate limiting and denial-of-service thresholds | No counter, throttle or `429` path; bursts of 200 concurrent requests all returned `200` | Exposure widens beyond loopback, where request volume is not self-imposed |
| Secrets rotation and vault integration | No secret exists to rotate; no store mechanism is configured | Any credential is introduced (SP-07) |

Two practices complete the requirements. First, every static security check is a whole-tree search rather than a review of `server.js`, so a security regression introduced in a file nobody expects is still found — that is how the `author` field in `package.json` was identified as the only incidence of the word "auth" in the corpus. Second, the negative tests matter as much as the positive ones: asserting that `Access-Control-Allow-Origin` is absent and that no version banner is emitted is the security-relevant form of the assertion for a system whose controls are almost entirely absences.


### 6.6.6 Test Environment Architecture and Diagrams

The three diagrams below record the test model as it is: a harness outside the checkout driving one spawned process on one host, with every gate decided by a command result. Resource requirements are stated first because they are unusually small and they explain the shape of the environment architecture.

| Resource | Requirement for a full run | Observed / measured |
|---|---|---|
| Host | One machine with a loopback interface and TCP port `3000` free | Verification host satisfied both; a second instance fails with `EADDRINUSE` |
| Runtime | One Node.js release providing `node:test` and global `fetch`; the module itself pins none | Node.js v22.23.5, npm 11.21.3 |
| CPU and memory | One core is sufficient; the service process used about 58.8 MB RSS after a 200-request burst and 7 threads | 22 open descriptors, one of them the listener |
| Disk | The checkout itself (11,680,037 bytes) plus the harness files; no results directory | Nothing is written during a run; `git status --porcelain` stays empty |
| Wall-clock time | Seconds: roughly 140 ms for the executed two-test suite plus process start | Readiness measured at 29–35 ms; 200 concurrent requests completed in 71 ms |
| Network | Loopback only; no registry access, no package install | `npm ci --dry-run` reports `up to date in 168ms` with no network fetch |

#### 6.6.6.1 Test Execution Flow

The flow is the gate sequence of §6.6.4.4 in execution order. Each decision node is a gate with a named failure route, and the loop back to the precheck exists because a failed run ends in a host or harness remedy rather than in a code change.

```mermaid
flowchart TD
    StartNode["Operator or harness starts a run"] --> PrecheckGate{"QG-01 and QG-02<br/>clean checkout, digests match?"}
    PrecheckGate -->|"no"| Drift["Restore the checkout at c82e433<br/>and compare sha256 again"]
    Drift --> PrecheckGate
    PrecheckGate -->|"yes"| PortGate{"Port 3000 free on 127.0.0.1?"}
    PortGate -->|"no, held"| FreePort["Stop the holder<br/>a second bind exits 1 with EADDRINUSE"]
    FreePort --> PortGate
    PortGate -->|"yes"| SpawnNode["Spawn node server.js<br/>cwd = repository root"]
    SpawnNode --> ReadyGate{"Readiness line exactly 41 bytes<br/>within 1 s?"}
    ReadyGate -->|"no"| Triage["Capture stderr<br/>classify by failure signature"]
    Triage --> Remedy["Remedy host or harness<br/>RB-01 or RB-02"]
    Remedy --> PrecheckGate
    ReadyGate -->|"yes"| ContractGate["Assert QG-05: 200, text/plain,<br/>Content-Length 14, 14-byte body"]
    ContractGate --> UniformGate["Assert QG-06: method and path matrix<br/>CONNECT closes with zero bytes"]
    UniformGate --> FixtureGate["Assert QG-09: 11 paths, 9 extensions,<br/>44 CSV lines, 43 distinct labels"]
    FixtureGate --> PerfGate["Advisory: PT-01 and PT-02 latency bands<br/>and PT-04 resource readings"]
    PerfGate --> TeardownNode["SIGTERM, then confirm a refused port<br/>and an empty git status"]
    TeardownNode --> ReportNode["Record TAP counts, exit code,<br/>readiness line and compared digests"]
    ReportNode --> EndNode["Run complete: every blocking gate passed"]
```

Two properties of the flow are worth reading explicitly. The readiness gate precedes every contract assertion, so a bind failure is reported as a bind failure rather than as a timeout on the first request. And the failure branch rejoins the flow at the precheck, never at the contract gate, because a retry without a remedy would reintroduce the flakiness the flow is designed to exclude (§6.6.3.5).

#### 6.6.6.2 Test Environment Architecture

The environment has no tier between the harness and the process. There is no agent, no sidecar, no stub server and no container; the harness spawns the module directly, and the kernel provides the only isolation that exists.

```mermaid
flowchart LR
    subgraph SingleHost["One host: no container, no CI runner, no supervisor"]
        subgraph CheckoutZone["Checkout at c82e433 - read-only, 11 files"]
            ServerFile["server.js<br/>342 bytes, 15 lines"]
            CorpusFiles["Corpus<br/>csv, pdf, jpg, doc, java, 2 empty"]
        end

        subgraph HarnessZone["Harness - outside the checkout"]
            RunnerNode["node --test<br/>built-in runner, zero dependencies"]
            ClientNode["fetch client<br/>asserts headers and body bytes"]
        end

        subgraph ServiceZone["Service process - node server.js"]
            EntryNode["Process entry spawned by the harness"]
            ListenerNode["LISTEN 0100007F:0BB8<br/>127.0.0.1:3000 only"]
            HandlerNode["Handler<br/>200, text/plain, 14 bytes"]
            EntryNode --> ListenerNode
            ListenerNode --> HandlerNode
        end

        KernelNode["Kernel socket layer<br/>loopback admitted, routable address refused"]
        CaptureNode["stdout and stderr capture<br/>41-byte readiness line, 626-byte trace"]
    end

    subgraph AbsentZone["Absent from the environment"]
        NoImage["No container image"]
        NoPipeline["No CI pipeline"]
        NoStore["No database or fixture store"]
        NoStub["No stubs or service doubles"]
    end

    ServerFile -->|"read and executed"| EntryNode
    RunnerNode -->|"spawn, await readiness, SIGTERM"| EntryNode
    ClientNode -->|"HTTP over loopback"| ListenerNode
    KernelNode -->|"enforces the bind scope"| ListenerNode
    HandlerNode -->|"writes nothing per request"| CaptureNode
    EntryNode -->|"writes one line"| CaptureNode
    CorpusFiles -->|"read only by the harness assertions"| RunnerNode
    NoStub -.->|"nothing to substitute"| ClientNode
    NoStore -.->|"no rows to seed or reset"| RunnerNode
```

The kernel node carries the security property the environment depends on: the listener is admitted on loopback and refused on the host's routable address, so an environment built for testing is also the environment that proves SR-01. The capture node carries the second dependency: the readiness line and the crash trace are the only two records a run produces, and both are inherited from the spawned process rather than written by it.

#### 6.6.6.3 Test Data Flow

Data moves in one direction only. Constants and the committed corpus are read, the process turns them into a response, the harness compares that response to expected literals, and the outcome becomes a recorded result. Nothing is written back at any stage.

```mermaid
flowchart LR
    subgraph Sources["Data sources - all read-only"]
        ConstsNode["Process constants<br/>127.0.0.1, 3000, Hello, World literal"]
        CorpusNode["Committed corpus<br/>industry.csv and 8 other extensions"]
        ExpectedNode["Expected literals declared in the harness<br/>41-byte line, 14 bytes, header set"]
    end

    subgraph Execution["Transformation inside the run"]
        ServerRunNode["node server.js executes the constants"]
        ResponseNode["HTTP response<br/>200, text/plain, Content-Length 14"]
        DerivedNode["Corpus shape derived values<br/>44 lines, 43 distinct labels, magic bytes"]
        DigestNode["sha256 of each tracked file"]
    end

    subgraph Evaluation["Evaluation"]
        CompareNode{"Observed equals expected?"}
        PassNode["Assertion passes<br/>named by requirement ID"]
        FailNode["Assertion fails<br/>named by requirement ID"]
    end

    subgraph Evidence["Recorded evidence"]
        TapNode["TAP counts and process exit code"]
        LogNode["Readiness line, stderr, compared digests"]
        NoWriteNode["Nothing written: no temp file,<br/>no database row, no log file"]
    end

    ConstsNode --> ServerRunNode
    ServerRunNode --> ResponseNode
    ResponseNode --> CompareNode
    ExpectedNode --> CompareNode
    CorpusNode --> DerivedNode
    DerivedNode --> CompareNode
    CorpusNode --> DigestNode
    DigestNode --> LogNode
    CompareNode -->|"match"| PassNode
    CompareNode -->|"mismatch"| FailNode
    PassNode --> TapNode
    FailNode --> TapNode
    PassNode --> LogNode
    NoWriteNode -.->|"checked by git status --porcelain"| TapNode
```

The diagram's asymmetry is deliberate: three sources feed one comparison, and no edge returns from evidence to a source. That is what makes run-to-run comparison meaningful (E2E-4 in §6.6.2.3) — a second run over the same commit must traverse an identical graph and therefore produce an identical result, and any difference is attributable to the host, the runtime or the checkout rather than to the test data.


### 6.6.7 References

- `server.js` — the only executable file: 15 lines, 342 bytes, sha256 `332fc2d04eb5b8f3cb230855457af80d0dfc246f958d6e49615610d656acc2e0`; `require('http')` on line 1, `hostname = '127.0.0.1'` on line 3, `port = 3000` on line 4, the three-statement handler on lines 6–10 with `req` never read, `listen` on line 12 and the single `console.log` readiness line on line 13. Established every assertable fact in this section: the byte-exact payload, the fixed loopback port, the absent error listener, the absent per-request logging, the missing signal handler, and the three executable regions (0–342, 114–232, 266–339) against which coverage targets are set.
- `package.json` — `hello_world@1.0.0`, description `Hello world in Node.js`, `main: "index.js"` (absent from the tree), `scripts.test` = `echo "Error: no test specified" && exit 1`, author `hxu`, MIT licence, and no `dependencies`, `devDependencies` or `engines`. Established that no test runner can be installed without breaching the zero-dependency posture, that `npm test` fails by design (F-007-RQ-004), and that the runtime is unpinned.
- `package-lock.json` — `lockfileVersion` 3, `requires: true`, a single root entry under `""` with no `resolved` or `integrity` record. Confirmed the empty dependency graph behind the no-database, no-mocking and no-supply-chain-audit findings, and supported the npm 7-or-later requirement recorded for any future pipeline.
- `README.md` — 2 lines, 73 bytes: `# hao-backprop-test` and `test project for backprop integration. Do not touch!`. Established the governance rule that places the test harness outside the checkout, that forbids adding a test file or documentation to the corpus, and that makes digest comparison rather than a committed suite the control that protects the fixture.
- `LoginTest.java` — 13 lines, 128 bytes: `package com.blitzyTest`, `public class LoginTest`, zero `import` statements, no annotation and a `main` body consisting of the bare identifier `Web` on line 7. Established that no Java test framework, build file or JDK is available, so the only test-classified artifact in the corpus cannot be compiled, collected or run, and that UI automation has no subject here.
- `industry.csv` — 749 bytes, 44 lines: header `Industry` plus 43 distinct taxonomy labels, LF-terminated, referenced by no code. Supplied the fixture-integrity assertions (header, line count, distinct count) and confirmed the dataset is a read-only fixture rather than test data for a persistence layer.
- `100Pages.pdf` — 9,456,545 bytes, `%PDF-1.7`; 4,090 decompressible streams yielding 52,353,600 characters of text, containing zero occurrences of `junit`, `selenium`, `webdriver`, `jest`, `mocha`, `pytest`, `testng`, `cypress`, `playwright`, `unit test`, `integration test`, `test strategy`, `quality gate`, `code coverage`, `test coverage` and `testing`. Established that no testing plan or framework is embedded in the corpus.
- `demo.jpg` (2,123,398 bytes) and `sample.doc` (98,304 bytes, OLE2 compound document) — scanned for the same terms with zero matches; confirmed the binary assets carry no test content and serve only as corpus-parsing fixtures.
- `test.py.txt` and `test.txt.txt` — both 0 bytes, sha256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`. Included in every whole-tree search and asserted by digest rather than rewritten, confirming that no additional executable or configuration content exists and that the corpus holds two genuine zero-byte edge cases.
- Repository root (path `""`) — 11 tracked files, 11,680,037 bytes, zero sub-directories, no `.blitzyignore`. Established the absence of any test directory, `Dockerfile`, CI workflow, coverage configuration, `.env`, `.npmrc`, `.nvmrc`, linter or type-checker configuration anywhere in the tree.
- Git history and refs at `c82e433` — branch `QA-14-dec-win-vm-branch` (checked out), `main`, and remotes `origin/QA-14-dec-win-vm-branch`, `origin/main`, `origin/Win-QA-Branch-19-dec`, `origin/QA-26-aug-branch` (`b4f550d`) and `origin/blitzy-f2018e61-…` (`01402a1`). A per-ref search found zero test-tooling matches on all eight refs, and the Express variant on `origin/QA-26-aug-branch` was confirmed to carry the same failing placeholder `scripts.test` with no `devDependencies`, establishing that no branch contains a suite.
- `/proc/net/tcp`, `/proc/<pid>/status` and `/proc/<pid>/fd` (verification host) — a single `LISTEN` row on `0100007F:0BB8`; RSS 58,808 kB, 7 threads and 22 descriptors after a burst; a refused connection to the host's routable address. Supplied gate QG-07, the off-loopback security test and thresholds PT-04 and PT-05.
- Runtime measurements on the checked-out baseline (Node.js v22.23.5, npm 11.21.3; neither `java` nor `javac` installed) — the 41-byte readiness line with 0 bytes on stderr; `200`, `text/plain`, `Content-Length: 14`, 14-byte body; identical replies for `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS` and `TRACE` on `/nope/deep?x=1`, and a bodyless `HEAD`; a zero-byte close on `CONNECT`; `400 Bad Request` for a malformed request line; exit code `1` with a 626-byte `EADDRINUSE` trace from a second instance; immediate termination on `SIGTERM` with the port released; `npm test` exiting `1`; `npm ls --all` returning `(empty)`; and `node --test` reporting `# pass 0 # fail 0` with exit `0` when no test file exists. These supplied every expected result, threshold and failure signature in §6.6.2 to §6.6.6.
- Verification harness executed outside the checkout — a two-test suite using `node:test`, `node:assert/strict`, `node:child_process`, `node:events` and global `fetch`, spawning `node server.js` from the repository root. Produced `# tests 2`, `# pass 2`, `# fail 0` in 140.5 ms, identically on three consecutive runs; `node --test --test-reporter=junit` emitted JUnit XML with one `<testcase>` per test and exit `0`; `NODE_V8_COVERAGE` on a graceful exit recorded the three `server.js` regions at count `1`, while a `SIGTERM`-killed child wrote no coverage file. Established the executed example patterns, the coverage mechanics, the reporting capability without dependencies, and the determinism claim.

No external web sources were consulted; every statement derives from the tracked files, the Git refs, or measurements taken against the checked-out baseline. Cross-referenced specification sections: §1.3.1 and §1.3.3 (in-scope workflows and the out-of-scope test-automation entry), §2.2.2 to §2.2.9 (requirement IDs, acceptance criteria and command-level recipes), §2.4.5 and §2.4.6 (per-file digests and the byte ledger), §3.5 and §3.6 (absence of storage, build, containerisation and CI), §4.5 (error classification used by the failure-signature table), §5.4.5 (performance measurements), §6.1 to §6.5 (service, data, integration, security and observability determinations, policies SP-01 to SP-13, requirements SR-01 to SR-08, metrics MO-01 to MO-12 and alerts MN-01 to MN-08).


# 7. User Interface Design

## 7.1 No User Interface Required

**No user interface required.**

The repository defines no user interface of any kind: no markup, no stylesheet, no client-side script, no template, no component library and no screen. Its only executable code, `server.js`, answers every HTTP request with a literal plain-text body. Accordingly the remaining sub-sections of §7 record that absence with the evidence that establishes it, so no reader mistakes the repository's binaries for wireframes and no downstream design work is planned against a UI that does not exist.

### 7.1.1 Verification Scope

The conclusion covers the whole tracked tree, not one file read in isolation.

| Check | Method | Result |
|---|---|---|
| UI-bearing source files | Text search across the checkout for `<html`, `<!DOCTYPE`, `react`, `vue`, `angular`, `.css`, `stylesheet`, `jsx`, `tsx` | Matches occur only inside the binary payloads of `100Pages.pdf` and `demo.jpg` (embedded font and image data). No HTML, CSS, JSX or TSX file exists. |
| UI files on other branches | `git ls-tree -r --name-only` on `main`, `QA-14-dec-win-vm-branch`, `origin/QA-26-aug-branch`, `origin/Win-QA-Branch-19-dec`, `origin/blitzy-f2018e61-ebb8-445a-9415-5216556b30c9` | The same ten files on every branch, plus `blitzy/documentation/*.md` and `.gitignore` on two branches. No UI asset on any branch. |
| Client dependency | `package.json`, `package-lock.json` | No `dependencies` or `devDependencies` key; lockfile holds one root entry only. Nothing that could render a view is installed. |
| Installed packages | Checkout listing | No `node_modules` directory exists; there is no install step to run. |
| Rendered output | Live `GET /`, `POST /nope`, `GET /index.html` with `Accept: text/html` against `127.0.0.1:3000` | All three return `200`, `Content-Type: text/plain`, `Content-Length: 14`, body `Hello, World!`. No content negotiation, no HTML, no static-file resolution. |
| Documentation intent | `README.md` | Two lines: the project name and `test project for backprop integration. Do not touch!`. No usage, screen or workflow description. |

### 7.1.2 Every Tracked File, Classified

| File | Type / size | Relation to a user interface | Evidence |
|---|---|---|---|
| `server.js` | Node.js CommonJS module, 342 B | The only code that produces user-facing output; emits plain text, not a view | Lines 6-10: one handler, three response statements |
| `package.json` | npm manifest, 251 B | Declares no UI framework, bundler or script; `main` names `index.js`, which does not exist | Lines 5-11 |
| `package-lock.json` | Lockfile v3, 247 B | Empty dependency graph, so no client library can be present | Lines 6-12 |
| `README.md` | Markdown, 73 B | States purpose and the do-not-modify rule; describes no interface | Lines 1-2 |
| `industry.csv` | CSV, 44 lines | An industry taxonomy that no code reads; data only, never presented | Header `Industry` plus 43 rows, `Accounting/Finance` … `Other` |
| `LoginTest.java` | Java source, 128 B | Class name hints at a login test, but the body is the bare identifier `Web` with no imports; cannot compile, and no Java build file exists | Lines 3-11 |
| `demo.jpg` | JPEG, 2.1 MB, 3,840 × 2,160 | Not a mockup or screenshot: a photograph of a scarlet macaw, referenced by no code | Viewed directly; no EXIF metadata |
| `sample.doc` | OLE2 Word document, 96 KB | IEEE conference-paper template by Frank Anderson, Sam B. Niles, Jr. and Theodore C. Donald; a document, not a screen | Extracted text of the WordDocument stream |
| `100Pages.pdf` | PDF 1.7, 9.4 MB, 1,080 pages | Rendered technical specification for a different project identifier (`existing_project_2810_lakshya_ADO_1`); its opening pages propose HTTPS, `helmet.js` and CORS hardening, not a UI | Pages 1-2 |
| `test.py.txt`, `test.txt.txt` | Text, 0 B each | Placeholders contributing nothing to build, runtime or analysis | Empty files |

### 7.1.3 Why the Absence Is the Correct State

The repository is a fixture, not a product. `README.md` names it `hao-backprop-test` and instructs `Do not touch!`, and the npm metadata (`hello_world@1.0.0`, MIT, no `repository`, `homepage` or `keywords` field) is generic tutorial material that claims no shipped surface. A user interface would add rendered state, client dependencies and build output — three sources of variance the fixture exists to exclude. The platform's standard UI prompts (Flask/Express templates, React, TailwindCSS, React Native, Electron, Swift/UIKit, Kotlin/Android, Objective-C/Cocoa components) therefore have no counterpart here, a finding §3.2.2 reaches independently for the frameworks layer.


## 7.2 Core UI Technologies

There are no UI technologies in this repository. The nearest thing to a presentation layer is the Node.js core `http` module writing a `text/plain` body; the reader's own user agent supplies all rendering.

### 7.2.1 Technology Categories: All Absent

| UI technology category | Would normally be | Observed state | Evidence |
|---|---|---|---|
| Markup / templating | HTML5, EJS, Pug, Handlebars, JSX | Absent. No markup file and no template engine; the body is a literal string | `server.js` line 9 |
| Styling | CSS, Sass, TailwindCSS, CSS-in-JS | Absent. No stylesheet, no style token, no class name anywhere | Trees search for `.css` / `stylesheet` |
| Client framework | React, Vue, Angular, Svelte | Absent. No front-end framework, no hydration entry point | `package.json` (no dependencies) |
| Component library | Material UI, Ant Design, Bootstrap | Absent | `package-lock.json` (single root entry) |
| Build / bundle tooling | webpack, Vite, esbuild, Babel, TypeScript | Absent. No configuration file for any of them | Checkout listing |
| Static asset serving | `express.static`, `serve-static`, a CDN or ingress tier | Absent. The handler never inspects `req`, so no path can resolve to a file | `server.js` lines 6-10 |
| Client state management | Redux, Zustand, React Context | Absent | `package.json` |
| Accessibility layer | ARIA, a design-system primitives library | Absent. No markup exists to annotate | Trees search |
| Browser test harness | Selenium/WebDriver, Playwright, Cypress, Jest DOM | Absent. `LoginTest.java` names no browser API and imports nothing; `npm test` runs the npm-init placeholder and exits `1` | `LoginTest.java` lines 1-11; `package.json` lines 6-8 |

### 7.2.2 The Only Output Mechanism

The complete rendering logic of the system is three statements, and it is the entirety of what any user agent will ever receive:

```javascript
res.statusCode = 200;                                 // server.js line 7
res.setHeader('Content-Type', 'text/plain');          // server.js line 8
res.end('Hello, World!\n');                           // server.js line 9
```

`req` is never read, so method, path, query string, cookies, `Accept` and `User-Agent` cannot influence the result. The transport is HTTP/1.1 over a loopback TCP socket bound by `server.listen(port, hostname, ...)` with the module constants `127.0.0.1` and `3000` (`server.js` lines 3-4, 12). Node adds `Date`, `Connection`, `Keep-Alive` and `Content-Length`; the project sets no other header, so there is no CSP, no `X-Frame-Options`, no CORS header and no caching directive.

### 7.2.3 Runtime Prerequisites for a Reader

Any HTTP client suffices. The observed consumer paths are a terminal (`curl -i http://127.0.0.1:3000/`) and a browser address bar, which displays the greeting as an unstyled plain-text document using its own default monospace font. No JavaScript execution, cookie jar, download or plugin is involved, so the interface is available even in a text-only client — the one incidental property that a "UI" made of plain text preserves.


## 7.3 UI Use Cases

No end-user use case exists in the sense a UI section normally records — no user goal is pursued through screens, forms, navigation or data entry. The repository supports exactly two actor-visible situations, both technical.

### 7.3.1 The Only Two Actor-Visible Situations

| Situation | Actor | Trigger | What the actor experiences | Evidence |
|---|---|---|---|---|
| Verify the fixture is serving | Operator, QA run, integration process | `node server.js` from the repository root | One stdout line, `Server running at http://127.0.0.1:3000/`, and nothing further for the life of the process | `server.js` lines 12-14 |
| Retrieve the greeting | Any HTTP client on the same host | Any request to `127.0.0.1:3000`, any method, any path | `200 OK`, `Content-Type: text/plain`, body `Hello, World!` (14 bytes) | `server.js` lines 6-10; verified with `GET /`, `POST /nope` and `GET /index.html` |

These are health-check and smoke-test interactions, not user journeys: there is no start state, no decision, no branching and no completion state to model.

### 7.3.2 Use Cases Considered and Ruled Out

| Candidate use case | Verdict | Basis |
|---|---|---|
| Read a greeting page in a browser | Not a designed use case | A browser shows the greeting, but only as the user agent's default rendering of `text/plain`; the project supplies no page, title, favicon or layout |
| Navigate between views | Impossible | The handler ignores the path, so `/`, `/index.html` and `/nope` are indistinguishable responses |
| Submit a form or a search | Impossible | `req` is never read, so no method, body, query string or field reaches the process |
| Log in or manage a session | Impossible | `LoginTest.java` names a login test but contains only the identifier `Web` (line 7) with no imports and no build file; the server issues no cookie, token or credential challenge |
| Browse industry categories | Not implemented | `industry.csv` holds an `Industry` header plus 43 taxonomy rows, from `Accounting/Finance` to `Other`, but no code opens the file and nothing serves it |
| See an error or "not found" state | Impossible | There is no error path; every request returns `200` |

The `LoginTest.java` stub is the only trace of an intended interactive flow anywhere in the tree, and it is inert: an empty `main` body with an unqualified `Web` token cannot compile, and there is no `pom.xml` or `build.gradle` to attempt a build.


## 7.4 UI / Backend Interaction Boundaries

There is no UI tier, so there is no boundary between one and a backend — the HTTP response *is* the presentation layer. The interaction boundary is therefore a single, unconditional request/response contract.

```mermaid
flowchart LR
    subgraph Clients["Consumer side"]
        Curl["Terminal client<br/>curl"]
        Browser["Browser address bar"]
    end
    subgraph Proc["Node.js process: server.js"]
        Handler["Single request handler<br/>req never read"]
        Resp["statusCode 200<br/>Content-Type: text/plain<br/>body Hello, World! 14 bytes"]
    end
    subgraph Absent["Tiers with no implementation"]
        Router["Routing layer"]
        Static["Static asset tier"]
        Contract["JSON / API contract"]
        Session["Session and auth"]
    end
    Curl -->|"HTTP/1.1 on 127.0.0.1:3000"| Handler
    Browser -->|"HTTP/1.1 on 127.0.0.1:3000"| Handler
    Handler --> Resp
    Resp -->|"plain-text document"| Render["User agent default rendering<br/>unstyled, monospace"]
```

### 7.4.1 The Complete Request Contract

| Element | Value | Evidence |
|---|---|---|
| Bind address | `127.0.0.1:3000`, fixed by module constants; unreachable from another host | `server.js` lines 3-4, 12 |
| Methods honoured | All identically (`GET`, `POST`, `HEAD` observed) | `server.js` lines 6-10; verified |
| Paths honoured | All identically; `/`, `/index.html`, `/nope` are indistinguishable | verified |
| Request headers consulted | None; `Accept: text/html` does not change the response | verified |
| Request body read | Never | `req` is unused |

### 7.4.2 The Complete Response Contract

| Element | Value |
|---|---|
| Status | `200` on every request, including unknown paths and unsupported methods |
| Project-set headers | `Content-Type: text/plain` only |
| Runtime-set headers | `Date`, `Connection: keep-alive`, `Keep-Alive: timeout=5`, `Content-Length: 14` |
| Body | `Hello, World!` followed by one newline (14 bytes) |
| Caching | No `Cache-Control`, `ETag` or `Last-Modified` |
| Framing / embedding policy | No `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options` or `Referrer-Policy` |
| Cross-origin policy | No `Access-Control-Allow-*` header; no CORS handling in code |
| Compression | None; no `Content-Encoding` |

### 7.4.3 Boundary Concerns With No Implementation

| Concern a UI/backend split normally defines | Observed state | Consequence for any consumer |
|---|---|---|
| Routing or client-side navigation | No routing; path ignored | Every navigation target collapses to one response, so deep links are meaningless |
| Static asset delivery | No static handler; no asset path can resolve | HTML, JS, CSS and images in the tree are never served by the process |
| Machine-readable API contract | None; the payload is a prose greeting, not JSON or XML | No typed data contract, no version negotiation, no error envelope |
| Error and status semantics | No non-`200` path exists | A client cannot distinguish success from a bad request by status code |
| Authentication, session, cookies | None; no `Set-Cookie`, no token | No identity or personalization is possible |
| CORS preflight | No `OPTIONS` handling and no CORS headers | Requests from a page on another origin would be blocked by the browser, not by the server |
| Request validation | None | Unvalidated input is not a risk here only because no input is read |

Because the process binds `127.0.0.1` only, even this boundary is host-local: there is no proxy, ingress, TLS terminator or gateway between client and handler.


## 7.5 UI Schemas

There is no UI schema: no view model, no props or component contract, no form or validation schema, no client store shape, no route table, and no API description such as OpenAPI, JSON Schema or GraphQL SDL. The entire payload a client receives is a literal string, and it is worth stating as a schema precisely because it is the only interface artefact that exists.

### 7.5.1 The Complete Payload

| Field | Type | Constraint observed | Source |
|---|---|---|---|
| Response status | integer | Always `200` | `server.js` line 7 |
| `Content-Type` | header string | Literal `text/plain`; no charset, no boundary | `server.js` line 8 |
| Body | byte string | Literal `Hello, World!\n`, 14 bytes, identical on every request | `server.js` line 9 |

```text
payload  := "Hello, World!\n"        // exactly 14 bytes, UTF-8/ASCII safe
envelope := 200 OK, Content-Type: text/plain
invariant: payload(any method, any path, any headers) == payload
```

No field is optional, nullable, enumerable or parameterized, so no schema versioning, compatibility rule or migration path applies. Nothing in the tree defines a consumer of this payload either: no client code parses it, and no test asserts on it (`npm test` runs the npm-init placeholder and exits `1`).

### 7.5.2 Structured Data Present but Not an Interface Model

`industry.csv` is the only structured dataset in the repository — 44 lines, an `Industry` header and 43 rows from `Accounting/Finance` through `Other` — and `LoginTest.java` is the only file that names an interaction (`LoginTest`) whose body is the bare identifier `Web`. Neither is a UI schema:

| Artefact | Shape | Why it is not a UI schema |
|---|---|---|
| `industry.csv` | Single-column CSV, 43 enumerated values | No code opens the file, no endpoint serves it, and no field, label, control or ordering is defined for presenting it |
| `LoginTest.java` | Declares `class LoginTest` in package `com.blitzyTest` with one empty `main` method | Declares no field, credential model, validation rule or view; it cannot compile and has no build file |


## 7.6 Screens Required

Zero screens are required and zero exist. There is no page, view, panel, modal, dialog or route to render.

### 7.6.1 Screen Inventory

| Candidate screen | Required? | Exists? | Basis |
|---|---|---|---|
| Landing / greeting page | No | No | The greeting is a `text/plain` body, not a page: no `<html>`, title, head, favicon or layout anywhere |
| Login | No | No | `LoginTest.java` names a login test but provides no form, field, credential model or server-side auth; the class cannot compile |
| Registration / profile | No | No | No user model, storage or form |
| Error / not-found | No | No | Every request, including `/nope`, returns `200`; no error template exists |
| Data table or dashboard | No | No | `industry.csv` is never read or served |
| Settings / admin | No | No | No configuration surface; host and port are code constants |

### 7.6.2 Binary Assets That Are Not Screens

Three of the eleven tracked files are large binaries, and none of them is a UI screen, mockup or screenshot. A reader who assumes filenames like `demo.jpg` document an interface would be misled, so each is recorded here with what it actually is.

| Asset | Actual content | Why it is not a screen |
|---|---|---|
| `demo.jpg` (2.1 MB, JPEG, 3,840 × 2,160, RGB, no EXIF) | Wildlife photograph of a scarlet macaw against foliage | Not a wireframe, mockup or capture of the running system; no code or document references it, and the server never serves it |
| `sample.doc` (96 KB, OLE2 Word 97) | IEEE conference-paper template by Frank Anderson, Sam B. Niles, Jr. and Theodore C. Donald, with section headings such as `Abstract`, `INTRODUCTION` and `Procedure for Paper Submission` | A word-processing document template, unconnected to any screen |
| `100Pages.pdf` (9.4 MB, 1,080 pages, built 2025-10-29) | Cover reads `Technical Specifications` for project identifier `existing_project_2810_lakshya_ADO_1`; page 2 opens an `0. Agent Action Plan` proposing HTTPS, `helmet.js` security headers, CORS and input validation | A rendered specification document that describes a target state this checkout does not contain. It documents a server-hardening plan, not a user interface, and its claims about existing headers conflict with `server.js`, which sets only `Content-Type` |

The two `0`-byte files, `test.py.txt` and `test.txt.txt`, complete the inventory; neither holds content of any kind.


## 7.7 User Interactions

Exactly one interaction cycle is defined: an operator starts the process, a client issues any request, and the client receives the greeting. Everything else a UI section normally enumerates — clicks, navigation, typing, submission, validation, feedback — has no counterpart.

```mermaid
sequenceDiagram
    actor Op as Operator
    participant Proc as Node.js process (server.js)
    participant Client as HTTP client or browser
    Op->>Proc: node server.js
    Proc->>Op: stdout line: Server running at http://127.0.0.1:3000/
    Op->>Client: request the URL (curl or address bar)
    Client->>Proc: HTTP/1.1 request, method, path and headers ignored
    Proc->>Client: 200 OK, Content-Type text/plain, 14-byte greeting
    Client->>Op: renders Hello, World! as an unstyled plain-text document
    Note over Proc,Client: Every subsequent request repeats this exchange unchanged
```

### 7.7.1 Defined Interactions

| Interaction | Trigger | System response | Evidence |
|---|---|---|---|
| Start the service | `node server.js` from the repository root | Binds `127.0.0.1:3000`; prints one readiness line; no further output | `server.js` lines 12-14 |
| Request the greeting | Any HTTP request from the same host | `200`, `text/plain`, `Hello, World!` (14 bytes) | `server.js` lines 6-10; verified for `GET /`, `POST /nope`, `GET /index.html` |
| Read the rendered result | Client displays the response | In a browser: the greeting as a plain-text document whose tab title falls back to the URL, since no HTML `<title>` exists; in a terminal: the body printed verbatim | Response inspection |
| Stop the service | Interrupt the process (for example `Ctrl-C`) | Process exits by default signal handling; no shutdown hook, drain or cleanup handler is registered | `server.js` (no `process.on`, no `server.close`) |
| Start a second instance | Launch again on the same port | Unhandled `'error'` event: `EADDRINUSE` stack trace on stderr, exit code `1`; the trace exposes local filesystem paths | `server.js` (no `'error'` listener) |

### 7.7.2 Interaction Affordances With No Implementation

| Affordance | Observed state |
|---|---|
| Clickable links or client-side navigation | None; the body contains no markup, and paths are ignored |
| Form entry, submission, field-level validation | None; the request body is never read |
| Loading, disabled, empty and error states | None; every response is the same instant `200` |
| Keyboard navigation, focus order, skip links | None; only the user agent's own text-selection behaviour applies |
| Feedback messages, confirmation dialogs, notifications | None |
| Search, filtering, sorting, pagination | None; `industry.csv` is never opened |
| File upload or download | None |
| Undo, cancel or rollback | None; the process holds no mutable state |
| Multi-user or concurrent-session behaviour | Not modelled; the handler is stateless, so concurrent requests are indistinguishable |

The behavioural consequence to record is not merely that the interface is small but that it is **non-addressable and non-idempotent-by-irrelevance**: because no input is read, the result of any interaction is known in advance, and there is no user action that can produce a different outcome or an error.

## 7.8 Visual Design Considerations

No visual design decisions exist to record, and none can be inferred: there is no design system, no colour or typography token, no spacing scale, no grid, no breakpoint, no icon set, no logo asset used by code, and no theme. Nothing in the repository styles anything, and no file declares a viewport or a preferred character encoding.

### 7.8.1 What a Viewer Actually Sees

| Aspect | Value | Determined by |
|---|---|---|
| Font | The user agent's default monospace face | The browser, for `text/plain` documents |
| Colour | The user agent's default text and canvas colours; no light/dark theme control | The browser |
| Layout | No margins, padding or column structure beyond the user agent's plain-text defaults | The browser |
| Wrapping | The user agent's own plain-text wrapping of a 14-byte single line | The browser |
| Tab title | The request URL, since no HTML `<title>` is returned | The browser |
| Favicon | None served; the request for `/favicon.ico` receives the same greeting | `server.js` lines 6-10 |
| Responsive behaviour | None defined; no viewport declaration, so mobile user agents apply their default text scaling | No markup exists |
| Accessibility | Plain text is read by assistive technology without a document structure or landmark to describe; no ARIA role, label or live region exists | No markup exists |

### 7.8.2 Styling-Relevant Absences With Runtime Effect

| Absence | Effect worth noting |
|---|---|
| No `Content-Security-Policy` | Nothing constrains where a future page could load script, style or frames from. `100Pages.pdf` (page 2) proposes adding `helmet.js` and a CSP; that plan is not implemented at HEAD, where `server.js` sets only `Content-Type` |
| No `X-Frame-Options` or `frame-ancestors` | The response is embeddable in a frame by any origin |
| No CORS headers | A page on another origin could not read this response; the block would come from the browser, not the server |
| No `X-Content-Type-Options: nosniff` | Absent, though the explicit `text/plain` type leaves little room for mis-typed sniffing to matter |
| No `Cache-Control` or `ETag` | Re-rendering the same 14 bytes is not cached by policy, and no conditional request is honoured |
| No `Content-Encoding` | The 14-byte payload is sent uncompressed, which is appropriate at that size |
| No branding asset | The tree's only image is `demo.jpg`, a scarlet-macaw photograph that no page references and the server never serves; there is no logo, icon or wordmark available to a page even if one were added |

Should a UI ever be introduced, these are the governance facts it would inherit: the media type is plain text on a loopback-only socket with no CSP, no anti-framing header, no CORS policy and no cache policy — so the visual layer, the security posture and the failure to expose a static-asset route would all have to be designed together rather than layered on top of the current handler.


## 7.9 References

- `README.md` — project name `hao-backprop-test` and the `Do not touch!` rule; establishes fixture intent and the absence of any documented interface
- `server.js` — the sole executable code: `http` require (line 1), `127.0.0.1` and `3000` constants (lines 3-4), single handler with `statusCode = 200`, `Content-Type: text/plain` and the 14-byte `Hello, World!\n` body (lines 6-10), startup log (lines 12-14); no reads of `req`, no `'error'` listener, no `process.on`
- `package.json` — `hello_world@1.0.0`, MIT, no `dependencies`, placeholder `test` script that exits `1`, `main: "index.js"` unresolved
- `package-lock.json` — `lockfileVersion` 3 with a single root entry, proving an empty dependency graph and therefore no installable client library
- `LoginTest.java` — package `com.blitzyTest`, class `LoginTest`, one `main` body containing the bare identifier `Web`; the only trace of an intended login interaction, non-compiling
- `industry.csv` — `Industry` header plus 43 taxonomy rows (`Accounting/Finance` … `Other`); structured data never opened by code
- `demo.jpg` — 3,840 × 2,160 JPEG photograph of a scarlet macaw; inspected directly to confirm it is not a UI screenshot or mockup
- `sample.doc` — OLE2 Word document holding the IEEE conference-paper template text; a document template, not a screen
- `100Pages.pdf` — 1,080-page rendered specification (pages 1-2 read) for project `existing_project_2810_lakshya_ADO_1`, proposing HTTPS, `helmet.js` security headers, CORS and input validation; supplies the forward-looking governance note in §7.8.2
- Repository root (`/`) — flat layout of eleven tracked files, no source, asset or view directories and no `node_modules`
- Git branch trees `main`, `origin/QA-26-aug-branch`, `origin/Win-QA-Branch-19-dec`, `origin/blitzy-f2018e61-ebb8-445a-9415-5216556b30c9` — enumerated with `git ls-tree -r` to confirm no UI file exists on any branch
- This specification, §1.2 System Overview and §3.2 Frameworks & Libraries — independently corroborate that the only capability is the static greeting and that no front-end framework or library is present


# 8. Infrastructure

## 8.1 Applicability Determination

**Detailed Infrastructure Architecture is not applicable for this system.**

The repository is a standalone Node.js fixture, not a deployed service. Its entire executable content is one 14-line CommonJS module, `server.js` (342 bytes), which binds a loopback socket on `127.0.0.1:3000` and answers every request with a constant 14-byte plain-text body. It has no build step, no configuration input, no dependency, no data store, no outbound call and no environment tier. The four properties below are what make deployment infrastructure inapplicable rather than merely absent.

| Property making infrastructure inapplicable | Observed at `c82e433` | Evidence |
|---|---|---|
| No deployable artefact to promote | The committed source is what runs; there is no compilation, bundling or image build, and therefore no versioned artefact to move between tiers | `server.js` executed directly; `package.json` has no `build` script; `node --check server.js` passes |
| No environment tier to distinguish | No environment variable, configuration file, CLI argument or secret is read; host, port and payload are literals compiled into the module | `server.js` lines 3-4, 9; no `process.env` reference anywhere in the tree |
| No remote surface to expose | The listener binds `127.0.0.1`, so only a same-host client can reach it; a request to the host's own routable address (`100.64.48.14`) is refused | single `LISTEN` row `0100007F:0BB8` in `/proc/net/tcp`; measured refusal off loopback |
| No infrastructure descriptor of any kind | No container, orchestration, IaC, CI, supervisor or environment file exists now, and none has ever existed on any ref | whole-tree and whole-history sweep (§8.1.2) |

**Why the verdict is "not applicable" and not "not yet built".** A deployment infrastructure exists to place an artefact onto a target, to differentiate environments by configuration, and to keep many instances of a service healthy. None of those jobs has a subject here. The service is stateless (it writes nothing — §3.5.2), singular by construction (a second instance on the same port exits `1` with `EADDRINUSE` — §6.1.3.1), and configuration-free by design (constants over configuration, principle P3 in §5.1.1). The repository's own governance rule forecloses building toward one: `README.md` reads `test project for backprop integration. Do not touch!`, and every infrastructure addition — a bind-address change, a port parameter, a dependency, a health endpoint — would alter the byte-exact contract the fixture exists to hold constant. The determination matches the not-applicable findings already recorded for log runbooks (§5.4), microservice topology (§6.1.1), authentication (§6.4.1), observability (§6.5.1) and user interface (§7.1).

### 8.1.1 How Each Mandated Infrastructure Area Is Addressed

The prompt's areas are all answered, but most are answered as documented absences so a reader can distinguish "not needed" from "not implemented". Each row names where the area is covered.

| Mandated area | Verdict for this system | Covered in |
|---|---|---|
| Deployment environment assessment | Single host, loopback only; no on-premises, cloud or hybrid tier to assess | §8.2.1-§8.2.4 |
| Environment management (IaC, configuration, promotion, DR) | No IaC or configuration management; Git refs are the only promotion unit; the commit is the recovery point | §8.3.1-§8.3.4 |
| Cloud services | None used, and none could be used without changing the code | §8.4 |
| Containerisation | None; a container would break the loopback contract | §8.5 |
| Orchestration | None; port exclusivity and the absent health endpoint preclude it | §8.6 |
| CI/CD pipeline | No pipeline exists; requirements derived from the fixture's contract | §8.7.1-§8.7.2 |
| Infrastructure monitoring | Host-level only; application telemetry covered by §6.5 | §8.8 |
| Required diagrams | Four diagrams: infrastructure architecture (§8.2.1), network architecture (§8.2.2), environment promotion flow (§8.3.3), deployment workflow (§8.7.2) | §8.2, §8.3, §8.7 |
| Minimal build and distribution requirements | The only genuinely applicable infrastructure content: runtime prerequisites, run procedure, distribution method, sizing, external dependencies and cost | §8.9 |

### 8.1.2 Evidence Basis for the Absence

The determination rests on a whole-tree search rather than on inspection of individual files. Every tracked file was searched, including text embedded in the binary assets, and the complete history of every ref was inspected.

| Check | Method | Result |
|---|---|---|
| Infrastructure file names and tokens | Case-insensitive search of all tracked files for `Dockerfile`, `docker-compose`, `kubernetes`, `k8s`, `helm`, `terraform`, `cloudformation`, `pulumi`, `ansible`, `systemd`, `pm2`, `supervisor`, `nginx`, `travis`, `circleci`, `jenkins`, `gitlab`, `github/workflows`, `Procfile`, `aws`, `azure`, `gcp`, `gcloud`, `engines`, `healthcheck` | Zero matching files for every token |
| Infrastructure file types | Sweep for `*.yml`, `*.yaml`, `*.toml`, `*.tf`, `*.sh`, `Dockerfile*`, `*.service`, and any dotfile outside `.git` | Zero files of every pattern |
| Binary assets | `strings` over `100Pages.pdf` (9.4 MB), `demo.jpg` (2.1 MB) and `sample.doc` (96 KB) for `Dockerfile`, `kubernetes`, `terraform`, `github/workflows`, `systemd`, `pm2`, `nginx` | Zero hits in all three |
| Whole-history file inventory | Union of every path ever added on any ref (`git log --all --diff-filter=A`) | 14 distinct paths — the 11 tracked files plus `.gitignore` and two `blitzy/documentation/*.md` files on off-baseline refs; no infrastructure file has ever been committed |
| Branch inventory | 8 refs spelling 5 branch names: `QA-14-dec-win-vm-branch` and `main` at `c82e433`, `origin/QA-26-aug-branch` at `b4f550d`, `origin/blitzy-f2018e61-…` at `01402a1` | No branch adds containerisation, IaC, cloud or pipeline configuration |

One divergence must be recorded, because the tree contains a document that describes infrastructure the baseline does not have. `100Pages.pdf` is a 1,080-page rendered specification for a different project identifier (`existing_project_2810_lakshya_ADO_1`); its decompressed text contains no `Dockerfile`, `Kubernetes`, `Terraform`, `GitHub Actions`, `CI/CD`, cloud-provider or cost material, and its only infrastructure references are hyperlink annotations to vendor documentation for Docker `HEALTHCHECK`, PM2, `prometheus-community/json_exporter` and the nginx reverse-proxy guide. Nothing in this section derives from that document, consistent with the divergence notes in §1.2.4, §3.4.5 and §5.1.1.

### 8.1.3 Conditions That Would Make Infrastructure Applicable

The verdict is proportionate only while the invariants below hold. Each would create a genuine infrastructure requirement, and each is presently excluded by the code or by the governance rule.

| Change | Infrastructure requirement it would create |
|---|---|
| Binding a routable interface instead of `127.0.0.1` | Ingress control, TLS termination, authentication and network segmentation (§5.4.4, §6.4.1) |
| Introducing a runtime dependency, as `origin/QA-26-aug-branch` does with `express@5.2.1` | A package install step, registry availability and dependency pinning as part of deployment (§8.7.1) |
| Needing more than one serving instance | A reverse proxy or load balancer, because the fixed port admits exactly one instance per host |
| Introducing persistence or configuration per environment | Managed storage, secret distribution and environment-specific configuration management (§3.5) |
| Serving a remote consumer | Availability objectives, capacity planning and a monitoring tier (§6.5.1) |


## 8.2 Target Environment Assessment

### 8.2.1 Target Environment: Type and Topology

The system has exactly one deployment model: a single OS process, started by an operator, bound to the loopback interface of one host. It is neither on-premises, cloud, hybrid nor multi-cloud, because those classifications describe where a hosted tier runs relative to a network — and this system has no hosted tier. The verification host is a Linux x86_64 machine (kernel `6.12.105`) running Node.js `v22.23.5`, but nothing in the code depends on that choice: `server.js` calls no platform-specific API, and the repository's own branch names (`QA-…`, `Win-QA-Branch-19-dec`) show Windows hosts are exercised as an equivalence target.

| Environment dimension | State at `c82e433` | Evidence |
|---|---|---|
| Hosting model | One host, one process, no hosting provider | `node server.js` is the entire deployment procedure (§3.6.4) |
| Environment classification | None of on-premises / cloud / hybrid / multi-cloud — no provider resource exists | zero matches for `aws`, `azure`, `gcp`, `gcloud`, `terraform` in the tree |
| Environment count | One. No dev, staging or production tier exists, and none could differ | no configuration input of any kind; identical bytes on every host |
| Runtime prerequisite | Any Node.js release providing `http`; no version range is declared or enforced | `package.json` has no `engines` field; verified on `v22.23.5` |
| Operating-system prerequisite | Any OS that runs Node.js; no path, signal or filesystem API is used by the service | `server.js` contains no `fs`, `path`, `os` or `process` reference |
| Host identity recorded in the repository | None — no hostname, IP of record, DNS name or inventory entry | bind literal `127.0.0.1`; no manifest, no inventory file |

**Infrastructure architecture diagram.** The diagram shows the complete infrastructure scope: two operator-supplied layers (the runtime and the shell that spawns it), one application process, and passive storage that the process never opens. Everything a conventional infrastructure diagram would show beneath the process — image, scheduler, network fabric, managed services — is stated once as absent rather than drawn.

```mermaid
flowchart LR
    subgraph HostScope["One host — the entire infrastructure scope"]
        subgraph OperatorLayer["Operator-supplied layers"]
            ShellSess["Interactive shell or QA runner<br/>runs node server.js"]
            NodeRuntime["Node.js runtime<br/>v22.23.5 verified, no engines range declared"]
        end
        subgraph ProcessScope["Application process — server.js, 342 bytes"]
            ListenerSock["Listener 127.0.0.1:3000<br/>single LISTEN row 0100007F:0BB8"]
            GreetingHandler["Uniform handler<br/>200, text/plain, 14 bytes"]
        end
        subgraph PassiveStore["Passive storage, never opened by the process"]
            WorkTree["Working tree<br/>11 files, 11,680,037 bytes"]
            GitObjects[".git objects<br/>11,006,367 bytes, one commit"]
        end
    end

    subgraph ExternalActors["Outside the host"]
        OriginRemote["Git remote origin<br/>HTTPS clone or fetch only"]
        LocalClient["Same-host HTTP client<br/>curl or test harness"]
    end

    ShellSess -->|"spawns"| NodeRuntime
    NodeRuntime -->|"loads and executes"| ListenerSock
    ListenerSock --> GreetingHandler
    LocalClient -->|"HTTP/1.1 on loopback"| ListenerSock
    GreetingHandler -->|"14 bytes"| LocalClient
    OriginRemote -->|"git checkout c82e433"| WorkTree
    WorkTree -.->|"corpus read by external tooling"| GitObjects
    AbsentLayer["Absent at every layer: container image, scheduler, orchestrator,<br/>cloud resource, load balancer, reverse proxy, managed service, secret store"]
    AbsentLayer -.->|"nothing to place or configure"| ListenerSock
```

### 8.2.2 Geographic Distribution and Network Architecture

There is no geographic distribution and no network topology beyond one interface. The bind literal `127.0.0.1` (`server.js` line 3) confines the listener to the loopback interface, so the service has no address reachable from another machine and no region, zone, availability domain or failover site to place. This was verified in both directions: while the process was running, `/proc/net/tcp` held a single `LISTEN` row on `0100007F:0BB8` and no entry on any routable address, and a request to the host's own routable interface (`100.64.48.14:3000`) returned no HTTP status at all (client code `000`, connection refused).

| Network element | State | Consequence |
|---|---|---|
| Listening interface and port | `lo` only, `127.0.0.1:3000`, fixed in source | Reachable from the same host only; the port cannot be changed without editing code |
| DNS | None — an IP literal is used; no name is resolved inbound or outbound | No record to manage, no resolution step that can fail |
| TLS termination | None — `require('http')`, no certificate, no proxy tier | Plaintext on loopback; no certificate lifecycle to operate |
| Ingress / egress | Ingress: loopback only. Egress: none — no client socket is ever opened | No firewall rule, NAT, load balancer, ingress controller or egress gateway is meaningful |
| Cross-host traffic | Zero by construction | No bandwidth, transit or data-transfer cost exists |

**Network architecture diagram.** The diagram records what the host's network namespace actually contains while the service runs, and the single path a request can take.

```mermaid
flowchart TB
    subgraph OtherHosts["Any other host"]
        RemotePeer["Remote client<br/>no route to the service exists"]
    end

    subgraph HostNamespace["Host network namespace"]
        RoutableIface["Routable interface<br/>measured 100.64.48.14"]
        LoopbackIface["Loopback interface lo<br/>127.0.0.1/8"]
        ListenSocket["TCP socket 127.0.0.1:3000<br/>state 0A on 0100007F:0BB8"]
        AcceptQueue["Runtime accept queue<br/>Node default backlog, never configured"]
        SameHostClient["Same-host client<br/>curl, harness or probe"]
    end

    SameHostClient -->|"GET http://127.0.0.1:3000/"| ListenSocket
    ListenSocket --> AcceptQueue
    AcceptQueue -->|"one synchronous handler turn"| ReplyBytes["200, text/plain, 14 bytes"]
    ReplyBytes --> SameHostClient
    RemotePeer -->|"attempt to reach the routable address"| RoutableIface
    RoutableIface -.->|"no listener bound here"| Refused["Connection refused<br/>no HTTP status returned"]
    NoStack["Absent: DNS record, TLS terminator, reverse proxy,<br/>load balancer, ingress controller, egress path"]
    NoStack -.-> ListenSocket
```

### 8.2.3 Resource Requirements

Requirements are small and entirely measurable, because the process does no I/O on the request path. The figures below are from the baseline: idle and burst readings for the process, and the byte ledger for the tree.

| Resource | Requirement at the baseline | Measured evidence |
|---|---|---|
| Compute | 1 vCPU; one JavaScript execution thread inside a 7-thread process | 7 OS threads constant across idle and burst readings |
| Memory | 64 MB is sufficient; RSS 47.8-49.0 MB idle, ~87 MB immediately after a 3,000-request burst before collection settles | RSS 47,756 kB idle, 48,992 kB and 49,040 kB on later launches, 87,160 kB peak |
| Disk | ~12 MB for the tree plus the Node.js installation; no write directory required | working tree 11,680,037 B; `.git` 11,006,367 B; total 22.7 MB on disk |
| Network | Loopback only; no external bandwidth, no inbound port to publish | single loopback `LISTEN` row; off-loopback request refused |
| File descriptors | 22 at rest, one of which is the listener | 22 idle and 22 after 50 sequential requests; host limit `ulimit -n` 1024 |

Two sizing notes matter more than the absolutes. First, throughput is never the binding constraint in practice: 200 concurrent requests completed in 88.0 ms (~2.3k responses/s) and a 1,000-request burst in 82.4 ms, all `200`, with the client sharing the same host (§6.1.3.5). Second, storage is dominated by the fixture corpus rather than by code: three binary assets (`100Pages.pdf`, `demo.jpg`, `sample.doc`) account for 11,678,247 of the 11,680,037 bytes — 99.98 percent — while all code and manifests together occupy 2,674 bytes.

### 8.2.4 Compliance and Regulatory Requirements

No regulatory regime attaches to this system, because it processes no regulated data and reaches no network. There is no personal data, no financial record, no health record, no credential and no user identity anywhere in the tree; §1.3.2 and §3.5.4 reach the same finding. The corpus is public technical content: a greeting string, a 43-row industry taxonomy, a specification PDF, an OLE2 document template, a photograph and a non-compiling Java stub.

| Compliance concern | State | Basis |
|---|---|---|
| Regulated data classes (PII, PCI, PHI) | None present, none processed | no request parsing, no store, no credential (§3.4.2, §3.5.2) |
| Data residency and cross-border transfer | Not applicable — no data leaves the host; there is no egress path | `server.js` opens no client socket |
| Secret management | Not applicable — the system holds no secret and reads no configuration | no `process.env`, no `.env`, no key file |
| Audit trail | Not producible — one startup line and no per-request record; retention would be entirely host-owned | §6.5.2.2, §6.5.6.5 |
| Content licensing | The npm package declares MIT; the three binary assets carry no licence or attribution metadata in the repository | `package.json`; asset metadata inspection (§7.1.2) |

The practical compliance consequence is a single obligation rather than a control set: if the checkout is redistributed, the terms of the three committed binary assets must be established outside the repository, because the repository records none. Conversely, no infrastructure control — encryption at rest, key rotation, network segmentation, audit logging, residency pinning — has an object to protect here, which is why §8.4 through §8.6 record those tiers as inapplicable rather than deferred.


## 8.3 Environment Management

### 8.3.1 Infrastructure as Code

No infrastructure-as-code tool, template or provisioning script exists. A whole-tree and whole-history sweep found no Terraform, CloudFormation, ARM, Pulumi, Ansible, Chef, Puppet or shell provisioning file — and because the system provisions no resource, there is nothing for one to declare. The entire provisioning procedure is two idempotent steps: `git clone` of a ref, then `node server.js` from the repository root.

| IaC concern | State at `c82e433` | Evidence |
|---|---|---|
| Declarative infrastructure definition | None | zero `*.tf`, `*.tf.json`, CloudFormation or ARM templates |
| Configuration-management playbook | None | zero Ansible/Chef/Puppet files; no provisioning script of any kind |
| Imperative provisioning automation | None — no `Makefile`, no task runner, no install script | root holds no executable other than `server.js` |
| Idempotency of provisioning | `git clone`/`git fetch` is idempotent; process start is not — a second start on the same port exits `1` with `EADDRINUSE` | measured: exit `1`, 626-byte stderr trace |
| Drift detection | Digest comparison of the checkout against the recorded `sha256` values (§2.4.5) | `git status --porcelain` empty at `c82e433` |

Because there is no declarative layer, drift can only be code drift. That is detectable without tooling: `sha256sum` against the recorded ledger, or `git status --porcelain`, both of which return a binary answer — the checkout either is `c82e433` or it is not.

### 8.3.2 Configuration Management

No configuration exists to manage. The three values that a conventional service would externalise are module-level constants, so a configuration change is a source change, a new commit and a re-validation of the fixture contract.

| Setting | Where defined | How it is changed | Blast radius of a change |
|---|---|---|---|
| Bind address `127.0.0.1` | `server.js` line 3 | Edit the source and commit | Exposes the service off-host; invalidates the loopback-bound assertions in §6.4 |
| Port `3000` | `server.js` line 4 | Edit the source and commit | Every client that hardcodes `127.0.0.1:3000` breaks; a second instance could then coexist |
| Response body `Hello, World!\n` | `server.js` line 9 | Edit the source and commit | Breaks the 14-byte contract that all downstream assertions rest on |
| Everything else | Nowhere — no variable, no file, no secret, no flag | Not possible | None |

Three consequences deserve statement. There is no secrets-management requirement, because no credential exists (§3.4.2). There is no per-environment matrix to maintain, because the code reads no environment (§8.2.1). And there is no configuration-drift failure mode — a host cannot diverge from another host's settings, since neither host can set anything.

### 8.3.3 Environment Promotion Strategy

No environment tier exists, so promotion here means moving a commit between Git refs and checking it out on a host. That is the repository's actual promotion mechanism, and the refs show it in use.

| Ref | Commit | Relationship to the baseline |
|---|---|---|
| `QA-14-dec-win-vm-branch` (checked out), `main`, `origin/main`, `origin/QA-14-dec-win-vm-branch`, `origin/Win-QA-Branch-19-dec` | `c82e433` | Identical to the baseline; the fixture under test |
| `origin/QA-26-aug-branch` | `b4f550d` | Off-baseline variant adding `express@5.2.1` and a second route; not promoted (§3.3.4) |
| `origin/blitzy-f2018e61-…` | `01402a1` | Off-baseline documentation commit carrying `blitzy/documentation/*.md` |

The gate between refs is therefore a review of the diff, not a deployment stage. Once a ref is chosen, the promotion gate onto a host is mechanical and identical for every tier that exists (exactly one): check out the ref, compare `sha256` digests against §2.4.5, start the process, then assert `200`, `text/plain` and `Content-Length: 14`. Nothing is rebuilt, migrated or warmed, because the source is the artefact and the process owns no state.

**Environment promotion flow diagram.** The diagram shows the two real promotion units — the commit and the ref — and the single verification gate that precedes a run on any host. The tier ladder a conventional promotion chart would show (dev to staging to production) has no counterpart, because there is nothing that could differ between tiers.

```mermaid
flowchart LR
    subgraph Authoring["Authoring — developer or QA host"]
        WorkTree["Working tree<br/>local run via node server.js"]
    end

    subgraph VersionControl["Version control — the only promotion mechanism"]
        CommitBase["Commit c82e433<br/>11 files, 11,680,037 bytes"]
        BranchParity["QA-14-dec-win-vm-branch, main,<br/>origin/Win-QA-Branch-19-dec — all c82e433"]
        BranchExpress["origin/QA-26-aug-branch b4f550d<br/>adds express 5.2.1 — off-baseline"]
        BranchDocs["origin/blitzy-f2018e61-… 01402a1<br/>adds documentation only"]
    end

    subgraph TargetHost["Target — operator host, the only tier that exists"]
        CheckoutStep["git clone or fetch of the chosen ref"]
        DigestGate{"sha256 matches §2.4.5?"}
        LaunchStep["node server.js"]
        ProbeGate{"200, text/plain, 14 bytes?"}
    end

    WorkTree -->|"git commit and push"| CommitBase
    CommitBase --> BranchParity
    CommitBase --> BranchExpress
    CommitBase --> BranchDocs
    BranchParity -->|"selected for a run"| CheckoutStep
    CheckoutStep --> DigestGate
    DigestGate -->|"no"| ResetTree["git checkout -- . and re-verify"]
    ResetTree --> DigestGate
    DigestGate -->|"yes"| LaunchStep
    LaunchStep --> ProbeGate
    ProbeGate -->|"conforms"| Serving["Serving; promotion complete"]
    ProbeGate -->|"drifts"| RejectRun["Stop, re-acquire the ref, escalate"]
    NoTiers["No dev, staging or production tiers: no configuration,<br/>no target-specific resource, nothing to promote between them"]
    NoTiers -.-> DigestGate
```

### 8.3.4 Backup and Disaster Recovery

There is no backup job, snapshot, replica or restore routine, and none is needed: the process writes nothing, so the only recoverable asset is the Git tree, and the recovery point is a commit. What the system cannot do is recover unattended — no supervisor, no restart policy and no health endpoint exists (§6.1.4), so continuity depends on an operator or on tooling outside the repository.

| Scenario | Procedure | Recovery point / measured recovery time |
|---|---|---|
| Process dies or is killed | Re-run `node server.js` from the repository root | No state lost; readiness 29-35 ms measured across three launches (≤47 ms on a 10 ms polling loop) |
| Port `3000` held by another process | Identify and stop the holder, then start | No state lost; restart blocked until the port is free |
| Host unavailable | Provision a host, check out `c82e433`, start the process | The commit is the recovery point; RTO is host provisioning plus one command |
| Local working tree modified | `git checkout -- .` at `c82e433`, restart, re-verify digests | Byte-exact corpus restored from Git |
| `origin` remote lost | The remote is the only copy that survives host loss; without it the corpus exists only where it was cloned | No independent backup exists in the repository |

Two limitations must be stated plainly. First, the baseline branch holds a single commit (`c82e433`), so a rollback has no earlier target on that ref; reverting requires selecting a different ref or restoring a prior commit from the remote's other branches. Second, the baseline has no `.gitignore`, so any step that created `node_modules` — for example promoting the Express variant, which declares a dependency — would leave an untracked directory inside the checkout and weaken the "is this `c82e433`?" digest check. The off-baseline commit `fab7224` adds `.gitignore` containing exactly `node_modules/` for that reason, and adopting it would be a prerequisite of any dependency-bearing promotion.


## 8.4 Cloud Services

**The system uses no cloud services.** No cloud provider is selected, no managed service is provisioned or called, no cloud SDK, CLI, credential or endpoint appears anywhere in the tree, and no cloud resource identifier exists in any file. The only network dependency in the repository's whole lifecycle is the Git remote itself — `origin` resolves to `https://github.com/Sandeep01Kumar/19-dec-existing-projects-qa-test.git` — which is contacted by `git clone` or `git fetch` before a run and never by the running process.

| Cloud service category | State | Evidence |
|---|---|---|
| Compute (VM, PaaS, serverless, containers) | None | no deployment descriptor, task definition, `Procfile` or app manifest; run procedure is a local `node server.js` (§3.6.4) |
| Managed data services (database, cache, object storage, queue) | None | no driver, no connection string, no bucket name, no endpoint (§3.5.1) |
| Managed network (load balancer, CDN, DNS, API gateway, TLS cert) | None | bind literal `127.0.0.1`; no hostname, certificate or zone referenced |
| Managed secrets or key service | None | no credential, no `process.env`, no vault reference (§3.4.2) |
| Infrastructure-as-code for a provider | None | zero `*.tf`, CloudFormation, ARM or Pulumi files (§8.3.1) |

**Why no cloud service is used, rather than deferred.** Cloud placement solves three problems this system does not have: exposing a service to remote clients (the bind is loopback-only), scaling beyond one instance (port exclusivity permits exactly one per host — §6.1.3.1), and supplying managed state, secrets or configuration (there is none — §3.5.2, §8.3.2). Adding a provider would require changing `server.js` to read a port from the environment and bind a routable interface, which the `Do not touch!` rule in `README.md` forbids and which would invalidate the byte-exact contract the fixture exists to provide.

**High availability design**, **cost-optimisation strategy** and **cloud security/compliance posture** are consequently not applicable: there is no provider shared-responsibility boundary to model, no zone or region topology to spread across, and no cloud spend to optimise. The system's availability model is a single foreground process with no supervisor (§6.1.4.1), and its cost model is the host the operator already owns (§8.9.4).

The one cloud-adjacent fact worth recording is the direction of travel in the repository's assets, and it is not adoption. `100Pages.pdf` carries hyperlink annotations to Docker `HEALTHCHECK`, PM2, `prometheus-community/json_exporter` and nginx reverse-proxy documentation, describing a target state for a different project identifier; no provider service, region, IaC template or cost material appears even there (§8.1.2, §3.4.5). Nothing in this section depends on that document.


## 8.5 Containerization

**The system is not containerised, and containerising it as written would break it.** No `Dockerfile`, `Containerfile`, `.dockerignore`, Compose file, image reference or registry configuration exists now, and none has ever appeared on any ref — the union of every path ever added across all branches is 14 files, none of them container-related (§8.1.2).

| Container concern | State | Evidence or reason |
|---|---|---|
| Container platform selection | None — no image, no registry, no runtime | zero container files or references in the tree and in history |
| Base image strategy | Not applicable — no base image exists to pin | no image name, tag or digest anywhere in the repository |
| Image versioning approach | Not applicable | the Git commit `c82e433` is the only version identifier the system has |
| Build optimisation and scanning | Not applicable — there is no build and no layer cache | `server.js` is executed as written; `node --check server.js` is the only static check |
| Configuration injection | Not possible — the code reads no environment variable or mounted file | `server.js` lines 3-4 are constants; no `process.env` reference |

The reason is structural rather than a matter of taste. `server.js` binds `127.0.0.1`, so inside a container namespace the listener would exist only on the container's own loopback and would be unreachable from the host or any peer; publishing the port through the platform would not help, because nothing is listening on the container's non-loopback address. Reaching the service would require either host networking or an edit to the bind literal — and the second is precisely the change `README.md` forbids. Containerisation also introduces the supply chain the fixture deliberately lacks: a base image to pin, a registry to trust, a build cache to invalidate and a layer history to audit, against a project whose manifest declares zero dependencies and whose lockfile holds exactly one root entry (principle P2 in §5.1.1, and policy SP-08 in §6.4.7).

Two related facts keep the record honest. First, an orchestrator-side health probe would inherit the same blind spot as any other monitor: because every path returns the same 14-byte greeting, a `HEALTHCHECK` could only assert status, media type and body length against `/` (§6.5.3.1). Second, the Docker `HEALTHCHECK` documentation cited in `100Pages.pdf` is a hyperlink annotation in a document describing a different project's target state; it is not a container definition and nothing in the baseline implements it (§8.1.2).

If containerisation is ever required, the minimum viable form follows from the code rather than from a template: a base image carrying a Node.js runtime, the working tree copied to a directory, an unprivileged user, the bind literal changed to `0.0.0.0` (which is a source change requiring governance approval), a published port, and a health check asserting `200` with `Content-Length: 14`. Every one of those steps is outside the baseline's contract, which is why the section documents none of them as present.


## 8.6 Orchestration

**No orchestration platform is used or required.** There is no Kubernetes manifest, Helm chart, Compose file, Swarm stack, ECS task definition, Nomad job, systemd unit, PM2 ecosystem file or supervisor configuration anywhere in the tree or its history. The process is started in a shell and lives until it is stopped or the host goes away.

| Orchestration concern | State | Constraint that would have to change first |
|---|---|---|
| Platform selection | None | There is one process and one instance; there is nothing to schedule |
| Cluster architecture | None — no node, namespace, service, ingress or replica concept exists | The only endpoint is a loopback socket that no cluster network can route to |
| Service deployment strategy | None; effectively "recreate", performed by hand | Port exclusivity: a second instance on `127.0.0.1:3000` exits `1` with `EADDRINUSE` |
| Auto-scaling configuration | None | No metrics endpoint to scale on; no readiness endpoint to gate on; no artefact to replicate |
| Resource allocation policy | None — no request/limit is expressible | Memory ceiling could only be set at launch (`--max-old-space-size`), outside the repository |

The absence is forced by four properties of the code, each independently sufficient. The **fixed loopback bind** makes a scheduled workload unreachable, since container and pod networks address non-loopback interfaces. The **fixed port with no reuse option** (`Server.listen` passes no `reusePort`) means a rolling update cannot overlap old and new instances — the new pod would fail to bind before the old one released the port, so every orchestrator-managed rollout would produce a failed replica and an outage window rather than a handover. The **absence of a health or readiness endpoint** means an orchestrator could only use `GET /` as its probe, and that probe returns `200` for any path with the same 14-byte body (§6.5.3.1), so a substituted or partially broken process would still report healthy. And the **absence of graceful shutdown** — no `SIGTERM` handler, no connection draining — means a routine pod termination drops in-flight responses (measured: the socket is released at once and the process is gone in ~0.3 s) without the platform having any signal that work was lost.

The practical position is the one §6.1.3 records for scaling: the unit of operation is the host, not the replica. `Win-QA-Branch-19-dec`, `QA-14-dec-win-vm-branch` and the other refs show the intended operational pattern — the same commit checked out on independent hosts and compared — which is replication for verification, not orchestration for capacity.


## 8.7 CI/CD Pipeline

### 8.7.1 Build Pipeline

No build pipeline exists. The repository has never contained a workflow file of any provider, and no automation runs when a commit is pushed: `.git/hooks` holds only the 14 inert `.sample` templates, so the client-side hook mechanism is unconfigured too. The build "step" is the absence of one — the committed source is the runnable artefact.

| Pipeline stage | State at `c82e433` | Requirement derived from the baseline |
|---|---|---|
| Source-control trigger | None — no `.github/workflows`, `.gitlab-ci.yml`, `Jenkinsfile`, `.circleci` or `.travis.yml`; no active hook | Any trigger must be added outside the tree; the repository provides none |
| Build environment | Not defined. Verified locally: Node.js `v22.23.5`, npm `11.21.3`; no JDK, no Python toolchain needed | Provide a Node.js runtime; do not require a package install; if npm reads the lockfile, use npm 7 or later for `lockfileVersion` 3 |
| Dependency management | Zero dependencies to resolve — `npm ls --all` prints `(empty)`; `npm ci --dry-run` reports `up to date in 167ms`; the lockfile holds one root entry with no `resolved` or `integrity` records | No registry access, no cache, no install step; the build must not invent one |
| Artefact generation and storage | None — no compiler, bundler or image; nothing is published (`main` names the absent `index.js`; no `files` or `publishConfig` field) | The artefact is the Git commit; distribution storage is the Git remote (§8.9.2) |
| Quality gates | One declared command, `npm test`, which prints `Error: no test specified` and exits `1` by design; no linter, type check or test framework exists | A gate must not wire `npm test` unchanged; the gates available today are `node --check server.js` (passes) and digest comparison against §2.4.5 |

**Size and cost of a build.** There is nothing to compile and nothing to store. The complete distribution payload is 11,680,037 bytes of working tree — 99.98 percent of it the three binary fixtures — and a full clone of the repository measures 22,684,826 bytes on disk, of which `.git` is 11,006,367 bytes. A depth-1 clone measures 22,518,193 bytes, saving only ~167 KB, because the baseline ref holds a single commit. A pipeline therefore has no artefact cache to warm and no meaningful transfer to optimise.

**Requirements for a gate that would actually verify the fixture.** The only meaningful assertion is behavioural, and it needs no new dependency: start the process, wait for the 41-byte readiness line or for the first successful response (measured at 29-35 ms), request `http://127.0.0.1:3000/`, and assert `200`, `Content-Type: text/plain`, `Content-Length: 14` and the exact body `Hello, World!\n`. A digest comparison against the recorded `sha256` ledger (§2.4.5) covers the corpus, which the behavioural probe cannot. Any richer gate — linting, coverage, vulnerability scanning — would be a gate over code that does not exist here, and adding the tooling would itself introduce the dependencies the fixture excludes.

### 8.7.2 Deployment Pipeline

Deployment is a single manual action with no pipeline around it: acquire the ref, verify digests, start the process, probe it. Because one host admits exactly one instance on port `3000`, the feasible strategy set is a single item.

| Deployment strategy | Feasible? | Reason |
|---|---|---|
| Recreate (stop, then start) | Yes — the only option | No state to drain; recovery is one command; measured readiness 29-35 ms after launch |
| Blue-green | No | Both versions would need to listen on the same fixed `127.0.0.1:3000`; the second bind exits `1` with `EADDRINUSE` |
| Canary / percentage split | No | No routing layer exists to divide traffic, and only one instance can hold the port |
| Rolling | No | Requires overlap of old and new instances on one address |

**Promotion workflow, rollback and post-deployment validation.** Promotion between refs is the Git operation described in §8.3.3; the deploying side adds three verifications and one recovery path. Rollback is `git checkout` of the previously deployed ref followed by a restart — with the caveat that the baseline branch holds a single commit, so no earlier commit exists on that ref to revert to; a rollback today means selecting another ref or restoring a discarded commit. Post-deployment validation is the four-part contract assertion plus the digest comparison, and it is the only signal available, since the process exposes no health endpoint, no metric and no per-request log (§6.5).

**Release management.** There is none in the conventional sense. Both manifests declare version `1.0.0` and neither has changed; `git tag` lists no tags; there is no changelog, release note, version bump or publish path. The release unit is the commit — `c82e433` — and the release record is Git history plus the digest ledger.

**Deployment workflow diagram.** The flow below is the complete deployment procedure, including the two failure branches that the code makes reachable: a checkout that does not match the digest ledger, and a port that is already held.

```mermaid
flowchart TD
    ChangeEvent["Change event: a commit on the ref under test<br/>no automated trigger exists in the repository"] --> Acquire["Acquire the tree<br/>git clone or fetch of the selected ref"]
    Acquire --> DigestGate{"sha256 of every tracked file<br/>matches the §2.4.5 ledger?"}
    DigestGate -->|"no"| RestoreTree["git checkout -- . at c82e433<br/>then re-verify"]
    RestoreTree --> DigestGate
    DigestGate -->|"yes"| PortGate{"Port 127.0.0.1:3000 free?"}
    PortGate -->|"no"| FreeHolder["Stop the holding process<br/>otherwise exit 1 with a 626-byte EADDRINUSE trace"]
    FreeHolder --> PortGate
    PortGate -->|"yes"| Launch["node server.js<br/>recreate strategy, single instance"]
    Launch --> ReadyGate{"Readiness line on stdout<br/>41 bytes within the startup window?"}
    ReadyGate -->|"no"| Diagnose["Read stderr trace and exit status<br/>no rollback target on a single-commit ref"]
    ReadyGate -->|"yes"| Validate["Post-deployment probe<br/>200, text/plain, Content-Length 14, exact body"]
    Validate -->|"conforms"| Live["Serving; deployment complete, no further stage exists"]
    Validate -->|"drifts"| StopAndRetry["Stop the process and re-acquire the ref"]
    StopAndRetry --> Acquire
    Diagnose --> Escalate["Escalate to the repository owner<br/>a source change would be required"]
    NoPipeline["Absent: no blue-green, canary or rolling option, no pipeline service,<br/>no deployment record beyond Git history and the digest ledger"]
    NoPipeline -.-> Launch
```


## 8.8 Infrastructure Monitoring

### 8.8.1 Monitoring Posture at the Infrastructure Layer

No infrastructure monitoring agent, exporter, collector or dashboard exists. The repository configures none — no `node_exporter` service, no APM agent, no log shipper, no syslog target, no heartbeat and no probe definition — and the process exposes nothing to scrape (§6.5.1). What remains is the operator's own view of the host: process status, standard streams and procfs. This sub-section records the infrastructure half of that arrangement; application-level metrics, alert thresholds and dashboards are defined in §6.5.2 through §6.5.6 and are not repeated here.

| Monitoring concern | State | Substitute available on the host |
|---|---|---|
| Resource monitoring (CPU, memory, disk, descriptors) | No agent; the process reports nothing | `/proc/<pid>/status` for RSS and threads, `/proc/<pid>/fd` for descriptors, `/proc/net/tcp` for the listener |
| Performance metrics | None emitted; no timer, counter or exporter | Timed client probe against `/` (time to first byte), 0.5 ms mean sequential |
| Cost monitoring and optimisation | No billing or usage integration; no metered cloud resource exists | Fixed-cost reasoning only — see §8.9.5 |
| Security monitoring | No WAF, IDS, audit daemon configuration or log forwarding | Contract assertion on the probe detects a substituted process on port 3000; crash trace retained host-side only (§6.4.7, SP-11) |
| Compliance auditing | No audit record of any kind is produced or stored | Git history plus the `sha256` digest ledger (§2.4.5) is the only attributable record |

### 8.8.2 Infrastructure Signals and Their Cadence

Every signal below is read from the host rather than published by the system, which means the observer's clock and correctness govern the measurement.

| Signal | Source | Cadence that fits the cost | Purpose |
|---|---|---|---|
| Liveness and contract conformance | Timed `GET http://127.0.0.1:3000/` expecting `200`, `text/plain`, `Content-Length: 14` | Interval matching the MN-01 window (10 s default) | Detects process death, a non-listening port, a port squatter or contract drift |
| Readiness line | First stdout line, exactly 41 bytes, written once after a successful bind | Per launch | Distinguishes "started but never bound" from "bound and failed later" |
| Resident memory and threads | `/proc/<pid>/status` — 47.8-49.0 MB RSS and 7 threads at rest | Minutes, not seconds | Detects a trend, not a burst: RSS legitimately rises ~11 MB during a 200-request burst |
| Descriptor count | `/proc/<pid>/fd` — 22 at rest, one of them the listener | Minutes | Detects sockets held open by half-open header blocks |
| Exit status and stderr | Parent process wait; 626-byte `EADDRINUSE` trace, exit `1`; `143` on `SIGTERM` | Per termination | Explains why the service stopped |
| Checkout integrity | `sha256` comparison against §2.4.5 | Per deployment | Confirms the running code is the reviewed code |

Three properties of this arrangement should shape any monitoring decision. **Alerting is binary**: there is no gradation between "serving the 14 bytes" and "not serving", so threshold design reduces to consecutive-failure counting. **Resource alarms must track rate of change**, because a healthy burst moves RSS by about 11 MB and p95 latency into the low single-digit milliseconds (§6.5.3.5). And **host facilities are the only escalation channel** — no paging integration, ticket connector or notification channel exists in the repository, so the first observer is whoever launched the process.

### 8.8.3 Security Monitoring of the Infrastructure

There is no security-monitoring tier: no host firewall rule set, no intrusion detection, no file-integrity monitor and no audit trail are configured in the repository. What exists is a set of properties that make the exposure small and the compensating checks cheap.

| Exposure | Control at the baseline | Residual risk |
|---|---|---|
| Network reachability | Bind is loopback-only; off-loopback requests are refused | Any local process or user on the host can reach the port |
| Transport confidentiality | None applied (plaintext on loopback); TLS would require a proxy tier that does not exist | Intra-host inspection only |
| Substituted process on port 3000 | Contract assertion catches a `200` with a body length other than 14 bytes | A substitute that reproduces the exact bytes is undetectable from the outside |
| Information leakage in failure output | Crash trace stays on the host and is never forwarded (policy SP-11) | Local paths remain visible to a local reader of stderr |
| Checkout tampering | Digest comparison against the recorded ledger; `git status --porcelain` empty at `c82e433` | Detection, not prevention; no file-integrity daemon |

### 8.8.4 Compliance Auditing

No audit record exists to collect, because the system writes nothing and logs nothing per request (§6.5.2.2). Compliance for this system therefore reduces to provenance rather than to evidence-gathering: the commit under test, the digest ledger and the operator's own deployment notes. Where an audit trail is required by a consuming process, it must be produced by that process — the fixture can only supply byte-stable behaviour to compare against.


## 8.9 Minimal Build and Distribution Requirements

### 8.9.1 Runtime Prerequisites

Two things are required to run the system: a Node.js binary and the checkout. Everything a conventional deployment prerequisites — a package install, a build toolchain, a database, a secret, an environment file — is absent.

| Prerequisite | Requirement | Evidence |
|---|---|---|
| Node.js runtime | Any release providing the core `http` module; no version range is declared or enforced | `package.json` has no `engines` field; verified on `v22.23.5` |
| npm CLI (optional) | Needed only for the `npm start` / `npm test` convenience paths; npm 7 or later to read `lockfileVersion` 3 | verified with npm `11.21.3`; `npm ci --dry-run` reports `up to date in 167ms` |
| Package installation | None — `npm ls --all` prints `(empty)` and no `node_modules` exists or is needed | `package.json`, `package-lock.json` |
| Privilege level | None elevated — port `3000` is above 1024, so an unprivileged account can bind it | `server.js` lines 4, 12 |
| Filesystem access | Read access to the checkout; no runtime write access is used | `server.js` performs no file I/O |
| Java, Python or other toolchain | Not required — `LoginTest.java` cannot compile and has no build file; `test.py.txt` is empty | whole-tree sweep (§3.6.1) |

Three run invocations exist, and only the first is durable.

| Invocation | Result | Note |
|---|---|---|
| `node server.js` | Prints `Server running at http://127.0.0.1:3000/` and serves the contract | The primary and recommended procedure |
| `npm start` | Runs `node server.js` through npm's implicit `server.js` fallback, since no `start` script is declared | Fallback exists on npm 7-11 and was removed in npm 12; do not depend on it |
| `node .` | Fails on module resolution because `main` names the absent `index.js` | Use the explicit file path instead |
| `npm test` | Prints `Error: no test specified` and exits `1` | A placeholder, not a verification step |

### 8.9.2 Distribution Methods and Footprint

Distribution is Git. There is no published package, no container image and no installer, and the byte cost of a checkout is dominated by the fixture corpus rather than by code.

| Distribution method | Footprint | Notes |
|---|---|---|
| `git clone` of a ref | 22,684,826 bytes on disk (working tree 11,680,037 + `.git` 11,006,367) | The normal method; carries history and the digest-checkable tree |
| `git clone --depth 1` | 22,518,193 bytes measured | Saves only ~167 KB, because the baseline ref holds a single commit |
| Working-tree archive without `.git` | 11,680,037 bytes | Sufficient for a run; loses the digest provenance that Git supplies |
| npm registry publish | Not available | `main` names the absent `index.js`; no `files`, `publishConfig` or `prepublishOnly` entry exists |
| Container image | Not available | No `Dockerfile` or registry reference exists (§8.5) |

Within the tree, code and manifests are negligible: `server.js` 342 B, `package.json` 251 B, `package-lock.json` 247 B, `README.md` 73 B, `LoginTest.java` 128 B and two 0-byte placeholders total 1,041 bytes; `industry.csv` adds 749 B. The three binary assets account for 11,678,247 bytes — 99.98 percent of the payload — so any distribution optimisation should target the corpus, not the application.

### 8.9.3 Resource Sizing Guidelines

The measured requirements are far below any offered instance size, so sizing is driven by grouping (how many other things share the host) rather than by the service.

| Target | Compute and memory | Storage | Notes |
|---|---|---|---|
| Single developer or QA run | 1 vCPU, 64 MB RAM (measured RSS 47.8-49.0 MB; ~87 MB immediately after a 3,000-request burst) | ~23 MB checkout plus the Node.js installation | No swap needed; no write directory required |
| Shared CI runner | 1 vCPU, 128 MB to leave headroom for bursts | Checkout only; no artefact cache | Descriptor limit matters more than memory: host default measured at 1024, one listener and ~22 descriptors used at rest |
| Smallest dedicated VM (if hosting were required) | Any entry-level size, typically 0.5-1 GB RAM | 8-25 GB volume typical of the smallest plan; the checkout needs ~23 MB | Network exposure still requires a bind-address change, which is out of contract (§8.1.3) |

Two scaling facts bound these figures. One host admits exactly one instance, so capacity is never multiplied by adding replicas on that host — a second bind exits `1` with `EADDRINUSE`. And request handling uses one JavaScript execution thread inside a 7-thread process, so additional cores improve only runtime background work; measured throughput (2.3k responses/s for a 200-request burst, 12.1k responses/s for a 1,000-request burst, client on the same host) is a property of the client and the event loop, not of provisioned CPU (§6.1.3.5).

### 8.9.4 External Dependencies

The complete list of things outside the repository that a build or a run depends on is short, and each entry can be removed without touching the application.

| Dependency | Needed for | Version observed | Failure mode if absent |
|---|---|---|---|
| Node.js runtime | Running `server.js` | `v22.23.5` verified; no range declared | Process cannot start |
| npm CLI | `npm start` / `npm test` paths only | `11.21.3` | `node server.js` still works |
| Git client | Acquiring and verifying the ref | any current Git | Distribution requires an archive instead |
| Git remote `origin` | Source distribution; the only copy that survives host loss | `https://github.com/Sandeep01Kumar/19-dec-existing-projects-qa-test.git` | Recovery limited to existing local clones |
| HTTP client (`curl`, harness) | Verification probe | any | No way to observe the contract |
| Procfs and loopback TCP stack | Host-level monitoring on Linux | kernel `6.12.105` on the verification host | Monitoring degrades to stdout and exit status |

Nothing else is contacted at build or run time. There is no npm registry dependency (zero packages), no DNS resolution, no TLS trust store, no database driver, no cache client, no message broker, no CDN, no certificate authority and no time service used by the code.

### 8.9.5 Cost Estimates

The baseline has no incremental infrastructure cost, because it consumes resources the operator already has: a host, a Git remote and a loopback port.

| Cost line | Basis | Monthly estimate | Note |
|---|---|---|---|
| Compute | Operator's existing workstation or QA host | $0 incremental | The process uses 1 vCPU and ~48 MB RSS at rest |
| Source hosting | One public GitHub repository (`origin`) | $0 | Public repositories are not metered for standard operations |
| Package registry and bandwidth | Zero dependencies | $0 | No install step exists |
| Storage | 22.7 MB on disk (11.7 MB tree + 11.0 MB `.git`) | $0 | Well inside any free allowance |
| Container registry | None | $0 | No image is built or stored |
| CI compute | No pipeline exists | $0 | If one were added: standard GitHub-hosted runners are free for public repositories; private repositories include 2,000 minutes/month on the Free plan, then $0.006/minute for Linux 2-core |

For completeness, the table below prices the smallest credible *hosted* option, should the bind address ever be changed to make the service reachable. These are list prices for the instance alone; none of them is a cost the system incurs today, and every one of them would be preceded by a source change the repository's governance rule forbids.

| Illustrative hosting option | Specification | Monthly list price | Note |
|---|---|---|---|
| AWS Lightsail | 512 MB RAM, 2 vCPU, 20 GB SSD, 1 TB transfer | $5 (1 GB plan $7) | Includes a public IPv4 address |
| AWS EC2 `t4g.nano` | 0.5 GiB RAM, 2 vCPU, EBS only | ~$6.72 ($3.07 compute at $0.0042/h + ~$3.65 public IPv4) | 730-hour arithmetic; excludes EBS and snapshots |
| Hetzner Cloud CX23 | 2 vCPU, 4 GB RAM, 40 GB NVMe, 20 TB transfer | €5.49 excluding IPv4, €5.99 with it (~$6.49) | Listed as unavailable at the time of writing |

All figures are vendor list prices before tax, support and any egress beyond the included allowance, and they change; they are quoted to bound the decision, not to serve as a commitment. The honest summary is a range of roughly **$5-8 per month** for the smallest hosted instance, versus **$0** for the baseline as it stands — and the baseline is the configuration the fixture's purpose requires (§8.1).

### 8.9.6 Maintenance Procedures and Scalability Limits

Maintenance is small because there is nothing to patch, rotate, compact or back up inside the repository.

| Task | Frequency | Procedure | Note |
|---|---|---|---|
| Liveness and contract probe | Continuous, operator-chosen interval | Timed `GET /`, assert `200`, `text/plain`, `Content-Length: 14`, exact body | Thresholds and runbooks are in §6.5.6.3 and §6.5.4.3 |
| Restart | After a change, a failure or a host reboot | `node server.js` from the repository root | Readiness follows within 29-47 ms of launch |
| Checkout verification | Before each run | `sha256sum` against §2.4.5, or `git status --porcelain` | Detects local modification or substitution |
| Dependency updates | None scheduled | Zero dependencies; the lockfile pins nothing | Only the Node.js runtime is updated, at the operator's discretion |
| Log rotation, certificate renewal, compaction | Not applicable | Nothing is written to disk; no TLS material exists | Retention is entirely the capturer's concern (§6.5.6.5) |
| Backup and restore | Not applicable | The commit is the record; `origin` is the surviving copy | See §8.3.4 |

**Scalability requirements.** The system's scalability requirement is a single instance per host, and that is also its limit. It cannot be scaled horizontally within a host (fixed port, no `reusePort`), gains nothing from additional cores (one JavaScript thread), and cannot be scaled behind a balancer unless the bind address and port handling change — a source change that breaks the documented contract. Capacity planning therefore reduces to ensuring the one instance stays alive: probe it externally, keep the host healthy, and restart it if it stops (§6.1.3.4).


## 8.10 References

- `server.js` — 14 lines, 342 bytes, the repository's only executable file: `require('http')` on line 1, the constants `hostname = '127.0.0.1'` (line 3) and `port = 3000` (line 4), the three-statement handler on lines 6-10, and the `listen` call with its single readiness line on lines 12-14. Established the loopback-only bind, the fixed port, the constant 14-byte payload, the absence of any environment or configuration read, and the absence of error, health, timeout and signal handling — the evidence for §8.1, §8.2, §8.5, §8.6 and §8.9.
- `package.json` — `hello_world@1.0.0`, description `Hello world in Node.js`, `main: "index.js"` (absent from the tree), the placeholder `scripts.test` (`echo "Error: no test specified" && exit 1`), author `hxu`, MIT licence; established the empty dependency graph and the absence of `engines`, `start`, `files`, `publishConfig` and any build script (§8.7.1, §8.9.1, §8.9.2).
- `package-lock.json` — `lockfileVersion` 3, `requires: true`, a single root entry under `""` with no `resolved` or `integrity` records; established that nothing is installed or pinned, and that npm 7 or later is needed to read the lockfile (§8.7.1, §8.9.1, §8.9.4).
- `README.md` — 2 lines, 73 bytes: `# hao-backprop-test` and `test project for backprop integration. Do not touch!`; established the fixture's purpose and the governance rule that makes every infrastructure change in §8.1.3 an exception rather than a roadmap item.
- `LoginTest.java` — 128 bytes, `package com.blitzyTest`, one `main` method whose body is the bare identifier `Web`; with no Java build file in the tree, this established that no JDK is a runtime or build prerequisite (§8.9.1).
- `industry.csv` — 44 lines: header `Industry` plus 43 rows from `Accounting/Finance` to `Other`; part of the byte ledger in §8.9.2 and evidence that the corpus is inert reference data with no storage service behind it.
- `100Pages.pdf` — 9,456,545 bytes, 1,080 pages, rendered for a different project identifier (`existing_project_2810_lakshya_ADO_1`); its decompressed text (258,665 characters) contains only hyperlink annotations to Docker `HEALTHCHECK`, PM2, `prometheus-community/json_exporter` and nginx reverse-proxy documentation, and zero occurrences of `Dockerfile`, `Kubernetes`, `Terraform`, `GitHub Actions`, `CI/CD`, `AWS`, `Azure`, `GCP`, `container`, `infrastructure`, `deploy` or `cost`. This established the divergence recorded in §8.1.2, §8.4 and §8.5.
- `demo.jpg` (2,123,398 bytes) and `sample.doc` (98,304 bytes) — binary fixtures scanned with `strings` for `Dockerfile`, `kubernetes`, `terraform`, `github/workflows`, `systemd`, `pm2` and `nginx` with zero hits; supplied the byte accounting in §8.2.3 and §8.9.2 and confirmed that no infrastructure configuration is embedded in the binary assets.
- `test.py.txt` and `test.txt.txt` — zero-byte placeholders, included in every whole-tree sweep; confirmed there is no additional executable, configuration or provisioning content in the corpus.
- Repository root (path `""`) — the folder itself: 11 tracked files, 11,680,037 bytes, zero sub-directories, no `.blitzyignore`, no dotfiles outside `.git`, and zero files matching `*.yml`, `*.yaml`, `*.toml`, `*.tf`, `*.sh`, `Dockerfile*` or `*.service`. This is the primary evidence for the not-applicable determination in §8.1.2.
- `.git/hooks` — 14 inert `.sample` templates and no active hook, establishing that no client-side automation runs on commit or push (§8.7.1).
- `.git/config` — remote `origin` = `https://github.com/Sandeep01Kumar/19-dec-existing-projects-qa-test.git`; the only network dependency in the repository's lifecycle, cited in §8.4 and §8.9.4.
- Git refs and history — 8 refs spelling 5 branch names: `QA-14-dec-win-vm-branch`, `main`, `origin/main`, `origin/QA-14-dec-win-vm-branch` and `origin/Win-QA-Branch-19-dec` all at `c82e433`; `origin/QA-26-aug-branch` at `b4f550d`; `origin/blitzy-f2018e61-…` at `01402a1`. The union of every path ever added on any ref is 14 files, none container-, IaC- or pipeline-related; `fab7224` adds a `.gitignore` containing exactly `node_modules/` alongside an `express@5.2.1` pin; and `origin/QA-26-aug-branch`'s `server.js` keeps `127.0.0.1:3000` while adding an install-time dependency. These established §8.1.2, §8.3.3, §8.3.4 and §8.7.1.
- `/proc/net/tcp` (verification host) — one `LISTEN` row on `0100007F:0BB8` and no listener on any routable address; established the loopback-only network architecture in §8.2.2.
- `/proc/<pid>/status` and `/proc/<pid>/fd` (verification host) — RSS 47,756 kB idle, 48,992 kB and 49,040 kB on later launches, 87,160 kB immediately after a 3,000-request burst; `Threads: 7` in every reading; 22 descriptors at rest with one listener; host `ulimit -n` 1024. These supplied the resource requirements and sizing guidelines in §8.2.3 and §8.9.3.
- Runtime measurements on the checked-out baseline (Node.js `v22.23.5`, npm `11.21.3`, kernel `6.12.105` x86_64) — 41-byte stdout readiness line; 29, 30 and 35 ms launch-to-first-response across three trials and ≤47 ms on a 10 ms polling loop; `200`, `text/plain`, `Content-Length: 14`; a 626-byte `EADDRINUSE` trace with exit `1` for a second instance; exit `143` on `SIGTERM`; connection refused (`curl` code `000`) against the host's routable address `100.64.48.14:3000`; `node --check server.js` passing; `node .` failing on module resolution; `npm ci --dry-run` reporting `up to date in 167ms`; `npm ls --all` printing `(empty)`. These supplied every timing, refusal and toolchain claim in §8.2, §8.6, §8.7 and §8.9.
- Distribution measurements — full clone 22,684,826 bytes, `--depth 1` clone 22,518,193 bytes, `git count-objects` reporting 43 loose objects with `size-pack: 0`, and an empty `git tag` list; established the distribution footprint, the absence of shallow-clone savings and the absence of tagged releases in §8.7, §8.9.2 and §8.3.4.
- [web] Amazon Lightsail Pricing — https://aws.amazon.com/lightsail/pricing/ — smallest 512 MB plan at $5/month, 1 GB plan at $7/month, used in the illustrative hosting table (§8.9.5).
- [web] AWS EC2 on-demand pricing data, US East (N. Virginia), Linux — `t4g.nano` at $0.0042/hour — https://b0.p.awsstatic.com/pricing/2.0/meteredUnitMaps/ec2/USD/current/ec2-ondemand-without-sec-sel/US%20East%20(N.%20Virginia)/Linux/index.json — basis for the ~$3.07/month compute figure (§8.9.5).
- [web] Amazon VPC Pricing, public IPv4 address charge of $0.005/hour — https://aws.amazon.com/vpc/pricing/ — added to the EC2 row to give the ~$6.72/month arithmetic (§8.9.5).
- [web] Hetzner deprecated plans and cloud pricing — https://docs.hetzner.com/cloud/servers/deprecated-plans/ and https://www.hetzner.com/cloud/cost-optimized — CX23 at €5.49/month excluding IPv4 and €5.99 with it, flagged unavailable at the time of writing (§8.9.5).
- [web] GitHub Docs, billing for GitHub Actions and Actions runner pricing — https://docs.github.com/en/billing/managing-billing-for-your-products/about-billing-for-github-actions and https://docs.github.com/en/billing/reference/actions-runner-pricing — standard GitHub-hosted runners free for public repositories, 2,000 included minutes/month on the Free plan for private repositories, Linux 2-core at $0.006/minute (§8.9.5).

No repository file other than those listed was consulted. Cross-referenced specification sections: §1.2.4 and §3.4.5 (authoritative-source divergence for `100Pages.pdf`), §1.3.2 and §3.5.4 (no regulated data), §2.4.2 (no declared service level), §2.4.5 (digest ledger used as the deployment verification gate), §2.4.6 (byte ledger), §3.2.4 and §3.3.4 (off-baseline Express variant), §3.4.1-§3.4.4 (no third-party, identity, monitoring or cloud service), §3.5.1-§3.5.4 (no datastore or storage service), §3.6.1-§3.6.5 (toolchain, build, containerisation, run procedure and CI/CD requirements), §4.5 (error classification and recovery), §5.1.1-§5.1.4 (architecture style, principles P1-P8, components C1-C6, boundaries), §5.4 (cross-cutting concerns, performance, continuity), §6.1.1-§6.1.4 (topology, scalability, resilience), §6.4.1 and §6.4.7 (authentication posture and policies SP-02, SP-04, SP-08, SP-11, SP-12), §6.5.1-§6.5.6 (monitoring signals, metrics, thresholds, retention), §7.1 (no user interface).


# 9. Appendices

## 9.1 Additional Technical Information

The material below is reference data that supports, but does not repeat, the sections that establish the system's behaviour. Where a fact already appears in the body of this specification, the sub-section states it once in its consolidated form and names the section that decided it.

### 9.1.1 Corpus Integrity Manifest

The eleven tracked files at `c82e433`, with the exact size and SHA-256 digest of each. Sizes match the ledger in §2.4.6; the digests below are complete, extending the truncated prefixes recorded in §2.4.5 so a reader can compare a checkout without recomputing against a specification excerpt.

| File | Bytes | SHA-256 |
|---|---|---|
| `100Pages.pdf` | 9,456,545 | `9648ff4d5d9d8f1d9ed1a515959ec4df2193df8b1879fc7aadaac2e561b06d11` |
| `demo.jpg` | 2,123,398 | `c4e2cb568ecc402379e078e9403275840e1b4c9b03a0b43b146d7623dc72b8bb` |
| `sample.doc` | 98,304 | `9e5046f28fce4054d8902a99988487926f1760774d1ac6de05bfa7aaebc28365` |
| `industry.csv` | 749 | `2044d457122be4b28c373554860f1f5e74ccd9ca512c58c044821de57ceb244f` |
| `server.js` | 342 | `332fc2d04eb5b8f3cb230855457af80d0dfc246f958d6e49615610d656acc2e0` |
| `package.json` | 251 | `799709b94f9f9bacef7aef7ec364e1a82a9cd1becdcbfdfffe4dd6856b7875f0` |
| `package-lock.json` | 247 | `46f7913cb1848efd80561b7957eb6dcb9a182c190a31d3c81108fb2ca1454612` |
| `LoginTest.java` | 128 | `42b6762565c4e9d9a1b5dc6e1b415c5d11edaa66f20069fc5aba6a5b2d44d1f1` |
| `README.md` | 73 | `01d06517896c3daac71340634381b86bb51840352dcf63b3dcd3a49780567b43` |
| `test.py.txt` | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `test.txt.txt` | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |

The Git object identity of the same files, as `git ls-tree -r -l HEAD` reports it, is a second, independent fingerprint: `100Pages.pdf` `8430e99…`, `LoginTest.java` `a35b317…`, `README.md` `e0ab551…`, `demo.jpg` `d94b501…`, `industry.csv` `a65b334…`, `package-lock.json` `3c71221…`, `package.json` `5a6d9ed…`, `sample.doc` `b3a82c0…`, `server.js` `320a75a…`, and `e69de29…` shared by both zero-byte files — the well-known empty-blob identifier, which is itself proof that they hold no content. Every entry is mode `100644`.

```bash
cd <checkout> && sha256sum -c <<'EOF'
332fc2d04eb5b8f3cb230855457af80d0dfc246f958d6e49615610d656acc2e0  server.js
2044d457122be4b28c373554860f1f5e74ccd9ca512c58c044821de57ceb244f  industry.csv
EOF
git status --porcelain   # expect no output
```

Digest equality is the gate QG-02 of §6.6.4.4 and the integrity control recorded in §3.5.4; the two empty files carry the same digest by definition, so comparing them proves only that they are still empty.

### 9.1.2 Byte Ledger Reconciliation

Two totals for the corpus circulate in this specification, and the appendix records which one the files support. Summing the eleven sizes above gives **11,680,037 bytes**, which is the ledger of §2.4.6, restated in §5.2.6 and used by §6.6.6. The figure **11,765,296 bytes** in §2.4.2 does not reconcile with any combination of the tracked files and is superseded, as §2.4.6 already notes.

| File | Bytes | Share of 11,680,037 |
|---|---|---|
| `100Pages.pdf` | 9,456,545 | 80.9633% |
| `demo.jpg` | 2,123,398 | 18.1797% |
| `sample.doc` | 98,304 | 0.8416% |
| `industry.csv` | 749 | 0.0064% |
| `server.js` | 342 | 0.0029% |
| `package.json` | 251 | 0.0021% |
| `package-lock.json` | 247 | 0.0021% |
| `LoginTest.java` | 128 | 0.0011% |
| `README.md` | 73 | 0.0006% |
| `test.py.txt`, `test.txt.txt` | 0 | 0% |

Three groupings follow from the shares and explain why the corpus, not the code, drives every footprint figure in §8.9.2.

| Grouping | Files | Bytes | Share |
|---|---|---|---|
| All three binary assets | `100Pages.pdf`, `demo.jpg`, `sample.doc` | 11,678,247 | 99.9847% |
| The two large assets only | `100Pages.pdf`, `demo.jpg` | 11,579,943 | 99.1430% |
| Everything else | manifests, source, data, two empty files | 1,790 | 0.0153% |

Sizes on disk are larger than the payload by directory overhead: `du -sb` reports 11,680,037 bytes for the working tree, 11,006,367 bytes for `.git`, and 22,686,404 bytes for the checkout including both. The 22,684,826-byte figure in §8.9.2 differs from the measured total by 1,578 bytes and should be read as a rounded clone measurement rather than a byte count.

### 9.1.3 Document Assets: PDF and Word Container Anatomy

The two document fixtures are described by their format in §1.2.2 and §7.1.2; the container-level detail below is what a parser or ingestion process actually encounters.

**`100Pages.pdf` — PDF 1.7 document.** The file name asserts 100 pages; the document renders 1,080, exactly as §1.2.1 records.

| Property | Observed value |
|---|---|
| Header and version | `%PDF-1.7`; not encrypted |
| Pages and geometry | 1,080 pages, US Letter, 612 × 792 pt |
| Producer and creator | `pdf-lib` producer, `Chromium` creator; created and modified 2025-10-29 |
| Tagging and language | `/MarkInfo /Marked true`, `/StructTreeRoot` present, `/Lang en-US` |
| Annotations | 1,166 `/Link` annotations across the document; no other annotation subtype |
| Embedded files | None — `/Names` carries no `/EmbeddedFiles` entry |
| Text extractability | Text on all 1,080 pages (60 to 2,092 characters per page), so the document is searchable rather than scanned |

Its content is a rendered technical specification for the project identifier `existing_project_2810_lakshya_ADO_1`, running from `0. Agent Action Plan` (page 2) through `9. Appendices` (page 1,054) and ending with the footer `Built by Blitzy System 2 AI, 2025 / Page 1079 of 1079`. Its last section cross-references its own §1.2, §2.3, §3.8, §5.2, §5.6, §6.5 and §8.12 — numbering that belongs to that document, not to this one (§1.2.1 records the divergence).

**`sample.doc` — OLE2 compound document.** A Word 97-2003 binary (`D0CF11E0A1B11AE1`), 512-byte sectors, 64-byte mini-sectors, two FAT sectors, and a component-object stream declaring `Word.Document.8` / `MSWordDoc`.

| Stream | Bytes | Content |
|---|---|---|
| `WordDocument` | 46,646 | Main document text and formatting state |
| `1Table` | 27,375 | Table stream holding the document's structure records |
| `Data` | 15,266 | Auxiliary data referenced by the document |
| `SummaryInformation` | 464 | Document property set (table below) |
| `DocumentSummaryInformation` | 1,788 | Secondary property set; company recorded as `IEEE` |
| `ObjectPool` with `Equation Native` | 44 and 524 | Two embedded equation objects, each with `Ole`, `CompObj` and `ObjInfo` streams |

The property set identifies the file precisely, and it disagrees with the generic file name:

| Property | Value |
|---|---|
| Subject | `IEEE Transactions on Magnetics` |
| Template | `Sample doc paper` |
| Author and last author | `yanqing` |
| Created / last saved / last printed | 2007-10-10T22:44 / 2007-10-10T22:59 / 2003-06-06T18:50 |
| Page count / word count / character count | 1 / 4,361 / 24,863 |
| Creating application | `Microsoft Word 9.0` |

The text is the IEEE conference-paper template (`ieeeconf`) — submission procedure, figure preparation, units and reference-style instructions — which matches the description in §1.2.2 and §7.1.2. Its 98,304 bytes are an exact multiple of the 512-byte sector size, so the container is sector-aligned with no slack.

### 9.1.4 Image Asset: JPEG Marker Anatomy

`demo.jpg` is a 3,840 × 2,160 (4K UHD, 16:9) three-component image whose visible content is a portrait photograph of a scarlet macaw, as §1.2.2 and §7.1.2 state.

| Marker segment | Bytes | Content |
|---|---|---|
| `APP1` Exif | 24 | TIFF header with an empty IFD — no camera, date, GPS or orientation tag is present |
| `APP2` ICC profile | 3,160 | Embedded `ICC_PROFILE` colour profile |
| `APP12` Ducky / `APP14` Adobe | 17 / 14 | Legacy application segments marking the encode pipeline |
| `DQT` / `DHT` / `SOF0` / `SOS` | 132 / 187 / 17 / 12 | Quantisation, Huffman tables, baseline frame header, scan header |

The absence of tags is a property of the file, not an extraction failure: the Exif segment is 24 bytes and contains a zero-entry directory, and no XMP packet (`http://ns.adobe.com/xap`) or Photoshop resource block exists. A consumer that expects orientation or capture metadata from a photograph will find none, which is why §5.2.6 treats the file purely as a binary-parsing fixture.

### 9.1.5 Reference Dataset: Complete Industry Taxonomy

`industry.csv` is 749 bytes of pure ASCII with `LF` line terminators and a trailing newline. It holds 44 records: a header cell `Industry` and 43 distinct values, with no quoting, no delimiter other than the line break, and no schema or type declaration (§2.4.1, F-006). No code in the repository opens it — `server.js` reads no file — so the taxonomy is reference data for external consumers only.

| Row | Value | Row | Value |
|---|---|---|---|
| 1 | Accounting/Finance | 23 | Insurance |
| 2 | Advertising/Public Relations | 24 | Internet |
| 3 | Aerospace/Aviation | 25 | Job Search Aids |
| 4 | Arts/Entertainment/Publishing | 26 | Law Enforcement/Security |
| 5 | Automotive | 27 | Legal |
| 6 | Banking/Mortgage | 28 | Management/Executive |
| 7 | Business Development | 29 | Manufacturing/Operations |
| 8 | Business Opportunity | 30 | Marketing |
| 9 | Clerical/Administrative | 31 | Non-Profit/Volunteer |
| 10 | Construction/Facilities | 32 | Pharmaceutical/Biotech |
| 11 | Consumer Goods | 33 | Professional Services |
| 12 | Customer Service | 34 | QA/Quality Control |
| 13 | Education/Training | 35 | Real Estate |
| 14 | Energy/Utilities | 36 | Restaurant/Food Service |
| 15 | Engineering | 37 | Retail |
| 16 | Government/Military | 38 | Sales |
| 17 | Green | 39 | Science/Research |
| 18 | Healthcare | 40 | Skilled Labor |
| 19 | Hospitality/Travel | 41 | Technology |
| 20 | Human Resources | 42 | Telecommunications |
| 21 | Installation/Maintenance | 43 | Transportation/Logistics |
| 22 | — (row 22 is `Insurance`) | 44 | Other |

Read the table as a single ordered list: rows 1-22 occupy the left column and 23-44 the right, the ordering is the file's own, and the longest label is 29 characters (`Arts/Entertainment/Publishing`). `Other` is the final and therefore the catch-all value.

### 9.1.6 Metadata Discrepancy Register

Five names and counts in the repository disagree with their own content. Each is recorded because a reader or an ingestion process that trusts the label instead of the bytes will draw a wrong conclusion; the behavioural consequences are in §1.2.1 and §5.2.5.

| Label or field | What it declares | What the bytes show |
|---|---|---|
| `README.md` H1 | Project name `hao-backprop-test` | npm package name `hello_world` in both manifest and lockfile |
| `package.json` `main` | Module entry `index.js` | No such file exists in the tree; `node .` fails |
| File name `100Pages.pdf` | 100 pages | 1,080 pages |
| File name `sample.doc` + its Subject | A generic sample document | IEEE Transactions on Magnetics template, authored 2007 |
| `demo.jpg` byte 6 signature | `Exif` in the APP1 identifier | Zero EXIF tags; the segment holds an empty directory |

Two files carry names that misstate their kind rather than their content: `test.py.txt` and `test.txt.txt` end in `.txt` and are 0 bytes, so the embedded `.py` fragment names no interpreter and no Python file exists anywhere in the tree (§3.1.2). `LoginTest.java` similarly names a login test while containing a `main` method whose body is the bare identifier `Web` at line 7 with no import statements, so it cannot compile (§6.6.2.1).

### 9.1.7 Specification Identifier Index

Requirement, policy and metric identifiers are used throughout this document to let one section cite another's decision. The index below is the navigation aid for those identifiers.

| Family | Pattern | Subject | Defined or cited in |
|---|---|---|---|
| Features | `F-001` … `F-007` | The seven catalogued features, from the static HTTP response to the manifest | §2.1, §2.2, §2.4 |
| Requirement IDs | `F-00n-RQ-00m` | Individual acceptance criteria per feature | §2.2; traced to commands in §6.6.1.4 |
| Components | `C1` … `C6` | Request handler, bootstrap, runtime substrate, manifests, corpus, governance contract | §5.2.2 to §5.2.7 |
| Sequence diagrams | `SQ-1` … `SQ-3` | Cold start with request, port conflict, corpus ingestion | §5.2.9 |
| Security policies and requirements | `SP-01` … `SP-13`, `SR-01` … `SR-08` | Security posture rules and the requirements they protect | §6.4, §6.4.7 |
| Metrics and alerts | `MO-01` … `MO-12`, `MN-01` … `MN-08` | Observability measures and their alert rules | §6.5 |
| Runbooks | `RB-01` … `RB-05` | Operator remedies for the measured failure signatures | §6.5, cited in §6.6.3.5 |
| Severity classes | `S1` … `S4` | Urgency bands applied to threshold breaches | §6.5.4, cited in §6.6.4.3 |
| Quality gates and thresholds | `QG-01` … `QG-10`, `PT-01` … `PT-06` | Pre-trust checks and performance bands | §6.6.4.3 to §6.6.4.4 |
| Workflow scenarios | `E2E-1` … `E2E-4` | The four operator workflows of the fixture | §6.6.2.3 |

The identifier space is closed: no feature above `F-007`, no component above `C6` and no gate above `QG-10` exists in any retrieved section, and the repository contains no code that would define another.

### 9.1.8 Verification Environment Snapshot

Every measurement quoted in this specification was taken on one environment, recorded here once so a reproducing reader can compare like with like.

| Dimension | Value | Source |
|---|---|---|
| Runtime | Node.js `v22.23.5`, npm `11.21.3` | §3.1.4, §6.6.6 |
| Java toolchain | None — neither `java` nor `javac` installed | §3.1.4, §6.6.2.1 |
| Host kernel and interface | Linux kernel `6.12.105`, loopback plus a routable address on which the port is refused | §8.9.4, §6.6.2.2 |
| Source of record | `origin` = `https://github.com/Sandeep01Kumar/19-dec-existing-projects-qa-test.git`, branch `QA-14-dec-win-vm-branch` at `c82e433` | commit metadata; §1.1.3 |

No value in this appendix depends on that environment except the timings and footprint figures, which §8.9.2 and §6.6.4.3 already present as measured rather than promised.


### 9.1.9 Industry Taxonomy Row Index (Authoritative Ordering)

The two-column layout of the table in §9.1.5 misaligned its right-hand numbering: the values are all present, but the row numbers attached to the second column run one too high, and its final row is not a value. The authoritative row-to-value mapping is below, and any assertion on the file's ordering should be taken from this table.

| Row | Value | Row | Value |
|---|---|---|---|
| 1 | Accounting/Finance | 23 | Internet |
| 2 | Advertising/Public Relations | 24 | Job Search Aids |
| 3 | Aerospace/Aviation | 25 | Law Enforcement/Security |
| 4 | Arts/Entertainment/Publishing | 26 | Legal |
| 5 | Automotive | 27 | Management/Executive |
| 6 | Banking/Mortgage | 28 | Manufacturing/Operations |
| 7 | Business Development | 29 | Marketing |
| 8 | Business Opportunity | 30 | Non-Profit/Volunteer |
| 9 | Clerical/Administrative | 31 | Pharmaceutical/Biotech |
| 10 | Construction/Facilities | 32 | Professional Services |
| 11 | Consumer Goods | 33 | QA/Quality Control |
| 12 | Customer Service | 34 | Real Estate |
| 13 | Education/Training | 35 | Restaurant/Food Service |
| 14 | Energy/Utilities | 36 | Retail |
| 15 | Engineering | 37 | Sales |
| 16 | Government/Military | 38 | Science/Research |
| 17 | Green | 39 | Skilled Labor |
| 18 | Healthcare | 40 | Technology |
| 19 | Hospitality/Travel | 41 | Telecommunications |
| 20 | Human Resources | 42 | Transportation/Logistics |
| 21 | Installation/Maintenance | 43 | Other |
| 22 | Insurance | — | 43 values, last is `Other` |

Confirmation against the file is three commands, and they are the fixture assertions of gate QG-09: `head -1 industry.csv` prints `Industry`, `wc -l industry.csv` prints `44` (header plus 43 values), and `sort -u industry.csv | wc -l` prints `44` as well, which proves no value repeats.


## 9.2 Glossary

Definitions below are the sense each term carries in this specification, and each is anchored to the artifact or section that settles it. Terms whose everyday meaning is broader are narrowed here to what the repository actually exhibits.

| Term | Meaning in this specification | Anchor |
|---|---|---|
| Backprop integration | The external integration process that `README.md` names as the project's entire purpose; no client, protocol or schema for it exists in the tree, so the fixture is a target rather than a participant | `README.md`; §1.1.2 |
| Baseline | Commit `c82e433` on branch `QA-14-dec-win-vm-branch`, the single state this document describes; every other ref is history | §1.3.1; §8.9.4 |
| Binary asset | A tracked file whose content is not text in any encoding: `100Pages.pdf`, `demo.jpg`, `sample.doc` | §5.2.6; §9.1.2 |
| Bind | The kernel operation that reserves `127.0.0.1` and port `3000` for the process; it either succeeds once or fails with `EADDRINUSE` | `server.js` lines 3-4, 12; §5.2.3 |
| Byte-exact contract | The practice of comparing literal bytes — the 14-byte body and the 41-byte readiness line — instead of patterns or normalised values | §1.2.3; §6.6.2.4 |
| CommonJS | The Node.js module convention built on `require` and `module.exports`; the only form `server.js` can take, since `package.json` declares no `"type"` field | §3.1.4 |
| Contract | The four observable facts a consumer may rely on: `200`, `text/plain`, `Content-Length: 14`, body `Hello, World!\n` | §1.2.2; §6.6.4.4 |
| Corpus | The eleven tracked files considered as one mixed-format dataset for external ingestion | §1.3.1; §5.2.6 |
| Digest | The SHA-256 hash of a file's bytes, used as the integrity control that no test in the tree provides | §2.4.5; §9.1.1 |
| EADDRINUSE | The `errno` value `E`-46 raised when an address and port are already bound; the only startup failure this system can produce, surfacing as an unhandled `'error'` event and exit code `1` | `server.js` lines 12-14; §6.6.3.5 |
| Fixture | A deliberately fixed project with no dependencies, no build and no state, whose output therefore cannot vary between runs | §1.1.2 |
| Governance rule | The `Do not touch!` instruction in `README.md`, which converts byte stability from a preference into the deliverable and places harnesses and tests outside the checkout | `README.md`; §5.2.7 |
| Handler | The inline `(req, res)` callback passed to `http.createServer`; it sets a status, sets one header and ends the response, and never dereferences `req` | `server.js` lines 6-10; §5.2.2 |
| HEAD | The Git reference naming the commit whose tree is checked out; used throughout as a synonym for the baseline | §2.4.6 |
| Keep-alive | Node's reuse of a TCP connection across requests, observable as the `Connection` and `Keep-Alive` response headers the runtime adds | §5.2.4 |
| Liveness probe | An external check that requests the endpoint and asserts the full contract; the system's primary operational verification (metric `MO-01`) | §6.5.3.1; §6.6.2.2 |
| Listener | The `http.Server` instance bound to the loopback endpoint; the only network surface the system owns | `server.js` line 12; §5.2.3 |
| Lockfile | `package-lock.json` at `lockfileVersion` 3, whose single root entry asserts that nothing is installed or pinned | §3.5; §5.2.5 |
| Loopback | The `127.0.0.1` interface, which restricts every request to the local host and is the only access control in the system | `server.js` line 3; §6.4.1.1 |
| Manifest | `package.json`, declaring `hello_world@1.0.0`, MIT, the unresolved `main` and the placeholder `test` script | §5.2.5 |
| Media type | The `Content-Type` value `text/plain`; the only header the application code sets | `server.js` line 8 |
| Off-baseline ref | A branch carrying work absent from the baseline, notably the Express 5.2.1 variant on `origin/QA-26-aug-branch`; treated as history, never as current behaviour | §1.3.3; §6.6.7 |
| OLE2 compound document | The structured binary container used by `sample.doc`, holding named streams inside a single file; its Word 97-2003 variant declares `Word.Document.8` | §9.1.3 |
| Payload | The response body `Hello, World!\n`, 14 bytes including the trailing newline | `server.js` line 9; §1.2.3 |
| Placeholder | A path occupied but not used: the two zero-byte `.txt` files, and the `test` script that fails by design | §2.4.1; §6.6.1 |
| Quality gate | A check that must pass before a checkout is trusted or a run is reported as passing (`QG-01` to `QG-10`) | §6.6.4.4 |
| Readiness line | The single stdout line `Server running at http://127.0.0.1:3000/`, 41 bytes, written once per process; the only positive evidence that the bind succeeded | `server.js` line 13; §6.6.2.1 |
| Reference data | `industry.csv`, read only by external consumers; no code in the tree opens it | §3.5.2; §9.1.5 |
| Runbook | A numbered operator remedy keyed to a measured failure signature (`RB-01` to `RB-05`) | §6.5; §6.6.3.5 |
| Severity class | The urgency bands `S1` to `S4` applied to threshold breaches and failure signatures | §6.5.4; §6.6.4.3 |
| Source stub | A file that is syntactically source but semantically complete-nothing: `LoginTest.java`, whose `main` body is the bare identifier `Web` | §6.6.2.1; §9.1.6 |
| Stream (OLE) | A named byte sequence inside an OLE2 compound file, such as `WordDocument`, `1Table` or `SummaryInformation` | §9.1.3 |
| Tagged PDF | A PDF carrying a structure tree and a declared language, as `100Pages.pdf` does (`/StructTreeRoot`, `/Lang en-US`) | §9.1.3 |
| Taxonomy | The ordered list of 43 industry labels in `industry.csv` beneath the header `Industry` | §9.1.5; §9.1.9 |
| Working tree | The files as checked out, whose cleanliness is asserted by `git status --porcelain` | §6.6.4.4 |
| Zero-dependency | The posture that the repository declares no runtime or development package and its lockfile pins nothing | §3.1.4; §2.4.1 |


## 9.3 Acronyms

Each acronym appears in this specification in the sense given here. Where the expansion is a standard one, the entry states only what the document needs; where the term is used as an absence, the column says so.

**Web protocols and headers**

| Acronym | Expansion | Use in this document |
|---|---|---|
| HTTP | Hypertext Transfer Protocol | The only protocol served; plain HTTP/1.1 on loopback |
| HTTPS | HTTP over TLS | Recorded as an absent capability (§1.3.3) |
| TLS | Transport Layer Security | Absent; no certificate or key exists in the tree |
| TCP | Transmission Control Protocol | The transport beneath the single listener |
| URL | Uniform Resource Locator | The readiness line and every probe target |
| CORS | Cross-Origin Resource Sharing | Absent; no `Access-Control-Allow-Origin` is ever emitted |
| CSP | Content Security Policy | Absent; the response sets one header only |
| HSTS | HTTP Strict Transport Security | Absent, together with every other hardening header |
| MIME | Multipurpose Internet Mail Extensions | Context for the `Content-Type: text/plain` media type |
| DNS | Domain Name System | Not used; the module resolves no name |
| CDN | Content Delivery Network | Absent; no cache or edge tier exists |
| DoS | Denial of Service | Named only as an absent protection class |
| API | Application Programming Interface | The externally observable contract of one endpoint |

**File formats, containers and encoding**

| Acronym | Expansion | Use in this document |
|---|---|---|
| PDF | Portable Document Format | `100Pages.pdf`, version 1.7, 1,080 pages |
| JPEG | Joint Photographic Experts Group (format name) | `demo.jpg`, baseline 4:2:0 three-component image |
| EXIF | Exchangeable Image File Format | The APP1 segment of `demo.jpg`, which holds a zero-entry directory |
| IFD | Image File Directory | The tag directory inside that EXIF segment |
| ICC | International Color Consortium | The 3,160-byte colour profile in `demo.jpg` |
| XMP | Extensible Metadata Platform | Absent from `demo.jpg`; no metadata packet is embedded |
| OLE2 | Object Linking and Embedding, version 2 | The compound-document container of `sample.doc` |
| FAT | File Allocation Table | The sector-allocation table inside that container |
| CSV | Comma-Separated Values | `industry.csv`; a single column with no delimiter characters |
| JSON | JavaScript Object Notation | Both npm manifests |
| ASCII | American Standard Code for Information Interchange | The character set of `industry.csv` |
| UTF-8 | 8-bit Unicode Transformation Format | Named for the absent byte-order mark in `industry.csv` |
| LF | Line Feed | The line terminator of every text file in the corpus |
| SHA-256 | Secure Hash Algorithm, 256-bit | The digest algorithm behind the integrity manifest (§9.1.1) |
| SHA-1 | Secure Hash Algorithm, 160-bit | The function behind Git object identifiers (§9.1.1) |
| UHD | Ultra High Definition | The 3,840 × 2,160 geometry of `demo.jpg` |

**Languages, runtimes and tooling**

| Acronym | Expansion | Use in this document |
|---|---|---|
| npm | Node.js package manager (the `npm` CLI) | Reads the manifest and lockfile; runs the placeholder `test` script |
| CLI | Command Line Interface | The `npm` and `node` invocations of §8.9.1 |
| JVM | Java Virtual Machine | The platform `LoginTest.java` names but cannot target |
| JDK | Java Development Kit | Absent; neither `java` nor `javac` is installed |
| SQL | Structured Query Language | Absent; no schema, migration or driver exists |
| CI | Continuous Integration | Absent; no workflow file on any ref |
| OS | Operating System | Host parity across the QA branch set |
| VM | Virtual Machine | The Windows-VM QA branches the fixture is exercised on |
| E2E | End-to-End | The four operator workflows of §6.6.2.3 |
| KPI | Key Performance Indicator | The measured values of §1.2.3; no target is promised |
| QA | Quality Assurance | The `QA-…` and `Win-…` refs that record cross-platform verification |
| MIT | Massachusetts Institute of Technology (licence identifier) | The `license` value in both npm files |


## 9.4 References

Every entry below was read in full or measured directly on the checkout; no external web source was consulted, and every figure in this appendix derives from one of these artifacts.

- `README.md` — 73 bytes, two lines: `# hao-backprop-test` and `test project for backprop integration. Do not touch!`. Established the project name, the governance rule and the meaning of "backprop integration" recorded in the glossary.
- `package.json` — 251 bytes: `hello_world@1.0.0`, `main: "index.js"` (absent), the failing `test` placeholder, author `hxu`, MIT licence, no dependencies and no `engines` field. Established the manifest term, the MIT licence and the naming discrepancy against `README.md`.
- `package-lock.json` — 247 bytes: `lockfileVersion` 3 with a single root entry and no resolved dependency. Established the lockfile definition and the zero-dependency posture.
- `server.js` — 342 bytes, 14 lines: `require('http')`, the `127.0.0.1` and `3000` constants, the three-statement handler and the single readiness line. Established the handler, listener, media type, payload and `EADDRINUSE` definitions, and was executed to confirm `200`, `text/plain`, `Content-Length: 14` and the 14-byte body.
- `LoginTest.java` — 128 bytes, package `com.blitzyTest`, no imports, `main` body the bare identifier `Web` at line 7. Established the source-stub definition and the JDK absence noted in the acronym list.
- `industry.csv` — 749 bytes: pure ASCII, `LF` terminators, trailing newline, header `Industry` plus 43 distinct values; `wc -l` 44, `sort -u` 44. Established the taxonomy tables of §9.1.5 and §9.1.9 and the related glossary entries.
- `100Pages.pdf` — 9,456,545 bytes, PDF 1.7: 1,080 US Letter pages, tagged with `/Lang en-US`, 1,166 `/Link` annotations, no embedded files, text on every page, producer `pdf-lib`, creator `Chromium`, created 2025-10-29. Established the container anatomy of §9.1.3 and the page-count discrepancy in §9.1.6.
- `sample.doc` — 98,304 bytes, OLE2 compound file: `WordDocument` 46,646 B, `1Table` 27,375 B, `Data` 15,266 B, two `Equation Native` objects (44 B and 524 B), `SummaryInformation` 464 B, `DocumentSummaryInformation` 1,788 B, `CompObj` declaring `Word.Document.8`. Established the stream table, the property set (IEEE Transactions on Magnetics, author `yanqing`, 4,361 words, created 2007-10-10) and the metadata discrepancy register.
- `demo.jpg` — 2,123,398 bytes: 3,840 × 2,160 RGB, baseline `SOF0`, a 24-byte Exif segment with a zero-entry IFD, a 3,160-byte ICC profile, no XMP; viewed directly and confirmed as a scarlet macaw portrait. Established the marker anatomy of §9.1.4 and the EXIF discrepancy in §9.1.6.
- `test.py.txt`, `test.txt.txt` — both 0 bytes, sharing Git blob `e69de29…` and SHA-256 `e3b0c442…b855`. Established the placeholder definition and the empty-file rows of the manifest and byte ledger.
- Repository root (path `""`) — eleven tracked files, no sub-directories, no `.blitzyignore` and no `.gitignore`. Established the corpus scope, the absence of any manifest directory and the two empty files as genuine zero-byte edge cases.
- `.git/` and the Git metadata at HEAD — branch `QA-14-dec-win-vm-branch`, commit `c82e433` (`Add files via upload`, Sandeep01Kumar, 2025-12-19), remote `https://github.com/Sandeep01Kumar/19-dec-existing-projects-qa-test.git`, blob identifiers from `git ls-tree -r -l HEAD`, and a clean `git status`. Established the baseline, the object fingerprints of §9.1.1 and the footprint measurement of §9.1.2 (working tree 11,680,037 B, `.git` 11,006,367 B).
- Verification environment — Node.js `v22.23.5`, npm `11.21.3`, no `java` or `javac`, `du -sb` footprint measurements, and one live `curl` exchange against `127.0.0.1:3000`. Established the share arithmetic of §9.1.2, the proportions of §9.1.4 and the snapshot of §9.1.8.

Cross-referenced specification sections, whose conclusions this appendix restates rather than re-derives: §1.2 (system overview and the PDF divergence), §1.3 (scope), §2.4.5-§2.4.6 (digest prefixes and byte ledger), §3.1.4 (runtime versions), §3.5 (integrity mechanism), §5.2 (components `C1`-`C6` and sequences `SQ-1`-`SQ-3`), §6.4 (policies `SP-01`-`SP-13`, requirements `SR-01`-`SR-08`), §6.5 (metrics `MO-01`-`MO-12`, alerts `MN-01`-`MN-08`, runbooks `RB-01`-`RB-05`), §6.6 (testing, gates `QG-01`-`QG-10`, thresholds `PT-01`-`PT-06`, scenarios `E2E-1`-`E2E-4`), §7.1 (per-file classification) and §8.9 (build, footprint, external dependencies).


### 9.1.10 Locator Correction for the Embedded Specification

One page reference in §9.1.3 needs correcting. The heading `9. Appendices` of `100Pages.pdf` sits on **page 1,053**, not 1,054; its first child heading, `9.1 Configuration Reference`, begins on the same page, and `9.1.1 Server Configuration Parameters` follows on page 1,054. A reader locating that document's appendix should turn to page 1,053. Every other figure in §9.1.3 — 1,080 pages, US Letter geometry, the producer and creator strings, the 1,166 link annotations, the absence of embedded files, and the closing footer `Page 1079 of 1079` on page 1,080 — was verified against the file and stands.


