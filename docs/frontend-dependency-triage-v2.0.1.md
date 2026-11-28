# GUI-LOP v2.0.1 frontend dependency triage

On November 28, 2026, an npm lockfile audit of [the release baseline](https://github.com/adventurewave-labs/gui-lop/tree/cefabbf3bbac1dc36117b307edf1f1d5ef30f19e), using npm 11.19.0, reported **19 high, 7 moderate, 9 low, and 0 critical** package findings. The same check on the v2.0.0 tag reported 20 high. The candidate removed the high finding for `follow-redirects` and added no high-rated package or advisory URL on a high-rated package in that comparison. The frontend lockfile is identical in the version-bump PR.

Run from `src/frontend` to refresh the audit:

```sh
npm audit --package-lock-only --ignore-scripts --omit=dev --audit-level=high --json
```

## Exposure

Every lockfile instance reported at high severity traces to `react-scripts@5.0.1` through the frontend dependency, optional dependency, and peer dependency graph. `react-scripts` is listed in frontend `dependencies`, so its tooling appears in the `--omit=dev` audit.

| Area | High-rated packages |
| --- | --- |
| Development server | `webpack-dev-server`, `webpack-dev-middleware`, `body-parser`, `launch-editor`, `node-forge` |
| CSS and SVG transforms | `postcss`, `@svgr/plugin-svgo`, `@svgr/webpack`, `css-select`, `nth-check`, `svgo` |
| Build and service worker tools | `workbox-build`, `workbox-webpack-plugin`, `rollup-plugin-terser`, `serialize-javascript`, `bfj`, `jsonpath`, `underscore` |
| Toolchain entry point | `react-scripts` |

The [frontend Dockerfile](../docker/frontend/Dockerfile) runs the React build under Node and copies the generated static site into nginx. The development server and the Node dependency tree are absent from the final image. Compiler and build-input exposure still matters. This triage covers the lockfile and deployment source. Browser bundle composition still needs validation before frontend distribution.

All nine low findings and six of the seven moderate findings trace only to `react-scripts`. The remaining moderate finding, `fast-uri`, is reachable in the lockfile through the toolchain and through optional AJV peers of `@hookform/resolvers`. The application imports the Yup resolver in its login and registration forms. Verify whether AJV and `fast-uri` appear in the built browser assets before closing this finding.

## Disposition

The version bump and Railway **API** staging smoke can proceed. Keep the frontend findings open for a separate toolchain change. Verify the module inventory against the reported paths, remediate the vulnerable build dependencies, and rerun the audit and production frontend build before signing off on frontend distribution. npm suggests replacing `react-scripts` with `0.0.0` for several findings. That change would break the current build and test scripts.

## Remediation

The unmodified legacy lockfile failed a clean production build at the AJV
peer boundary. A diagnostic build mapped `ajv-keywords` to the AJV 8 copy
already present in the lockfile. Both the diagnostic CRA build and the
replacement Vite build listed the same third-party packages in their source
maps: `js-cookie`, `react`, `react-dom`, `react-router`, and `scheduler`.
None of the original audit findings appeared in that browser module inventory.

The production build now uses Vite. The frontend lockfile contains neither
`react-scripts` nor the `fast-uri` and AJV packages from the original audit.
The frontend production-dependency audit found zero vulnerabilities. The
all-dependency audit found zero high or critical findings and 18 moderate
findings on the Jest test dependency graph. Those paths are absent from the
Vite build graph and the shipped browser bundle. CI audits the frontend's full
dependency tree and builds and smoke-tests the nginx image.
