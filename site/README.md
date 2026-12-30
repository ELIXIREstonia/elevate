# ELEVATE-DM website

[Open the public preview](https://elixirestonia.github.io/elevate/) · [Edit content](content/README.md) · [Image credits and sources](docs/imagery.md)

## Preview deployment

[GitHub Actions](../.github/workflows/preview.yml) builds this Astro project when a commit reaches `preview`. It reads the GitHub Pages origin and base path, installs the locked dependencies under `site/` with Node 24, checks the content and uploads only `site/dist/`. The GitHub Pages environment accepts deployments from `preview` only. No job connects to a VM or updates `main`.

Everything on this branch is publicly readable. The preview includes drafts and examples in the pages and search index. The banner identifies the site as a work in progress. Search engines are asked to skip the pages. Keep confidential files, comparison screenshots and the design PDF outside Git.

## Reviewing typography

Select **Style guide** in the work-in-progress banner for live type samples, column widths, spacing and colours. Resize the window to see the measurements change. Select a colour to copy its hex value.

On any preview page, select **Show typography overlay**. Point to text, tap it or focus a link to inspect its typeface, weight, size, line height, letter spacing and colour. Toggle columns and baseline lines independently. The arrow moves the inspector between the top and bottom of the window. Press Escape to close it. The preview remembers the overlay settings in the current tab.

The site and guide share [the same type, colour and spacing rules](src/styles/foundations.css). The guide and inspector are excluded from release pages.

## Local development

Use Node 24 and the checked-in lockfile. The following example sets up a Podman container from this directory. The Playwright image matches the browser test dependencies.

```sh
podman run -d --name elevate-dev \
  --label artefact.project=elevate --label artefact.devcontainer=true \
  --shm-size=1g -p 127.0.0.1:5184:5184 \
  -e ASTRO_TELEMETRY_DISABLED=1 \
  -v "$PWD:/workspace:rw" -v elevate-dependencies:/workspace/node_modules \
  -w /workspace mcr.microsoft.com/playwright:v1.62.1-noble sleep infinity
podman exec elevate-dev npm ci
podman exec elevate-dev npm run build
podman exec -d elevate-dev sh -c 'npm run preview -- --host 0.0.0.0 > /tmp/elevate-preview.log 2>&1'
```

Open [the local preview](http://127.0.0.1:5184/). To refresh the preview after editing, run `podman exec elevate-dev npm run build` and reload the page. For live reloading, stop the preview process and run `podman exec elevate-dev npm run dev -- --host 0.0.0.0`.

## Verification

Run the following inside the container with `podman exec elevate-dev` or in an equivalent isolated CI runner with the browser dependencies.

| Command | What it checks or produces |
| --- | --- |
| `npm run verify` | Astro diagnostics, the static build, navigation, search, filters, keyboard access, images, local fonts, diagram labels, links, network requests, responsive layout and automated accessibility checks |
| `npm run check:preview` | Checks the built preview for the work in progress notice, indexing restrictions, editor links, search and file paths under the chosen base path |
| `npm run check:hosting` | An isolated temporary build at `/research/elevate-dm/`, date rollover, expired registration, the release guard, canonical URLs, author profiles and exclusion of sample content |
| `npm run map` | Regenerates the European partner map and licence from the pinned Natural Earth dataset |
| `npm run build` | A preview in `dist/` containing draft and example content, a visible notice and indexing restrictions |
| `npm run build:release` | A separate static build in `dist-release/` with reviewed content only. This command never uploads anything. |

Browser automation complements a manual check of real text, captions, portraits, contrast and keyboard focus at the target screen sizes. Narrow screens stack the panels and present the diagram as a readable list. The site hosts three variable fonts locally. Montserrat is used for the homepage headline, Figtree for titles on inner pages and Inter for navigation and running text, including an italic face for quotations.

## Future release

The project team will choose the production deployment separately. The preview workflow has no production step.

1. Verify the grant number, dates, mailbox, partner branding, permissions, people, links and policy pages. Mark reviewed entries as described in the [editing guide](content/README.md). Confirm the project mark, work package numbers and leads.
2. Set `SITE_URL` to the final HTTPS origin and `SITE_BASE` to the deployment path, beginning and ending with a slash. The default is `/`.
3. Run `npm run build:release` and review only the resulting `dist-release/` directory. The command checks project approvals and excludes illustrative entries. A static host will need directory indexes and a custom 404 mapped to `404.html`.
4. Dates use Europe/Tallinn time at build time. Rebuild when content changes and when registration deadlines or event dates pass. Set `BUILD_DAY=YYYY-MM-DD` to exercise date-dependent behaviour in tests.

Every file in `public/` is copied into both builds. Store only assets cleared for publication there. The site uses no database, analytics or remote font, map or image service.
