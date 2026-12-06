# Deploying AuroraOS to GitHub Pages

## One-time setup

1. Go to **Settings → Pages** in the repository.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
   Do not pick "Deploy from a branch": the site is built by a workflow, there is
   no `gh-pages` branch and no committed `out/` folder.
3. Merge the branch that contains `.github/workflows/deploy-pages.yml` into `main`.

The first run creates the `github-pages` environment automatically. The site
appears at:

```
https://ezdev0.github.io/AuroraOS/
```

## What the workflow does

```
push to main
  └─ build job
       ├─ checkout
       ├─ setup-node 20 with npm cache
       ├─ actions/configure-pages@v5     -> outputs base_path = /AuroraOS
       ├─ npm install
       ├─ npm run build                  -> ./out, every URL prefixed with /AuroraOS
       ├─ touch out/.nojekyll            -> keeps the _next folder alive
       └─ actions/upload-pages-artifact@v3
  └─ deploy job (needs: build)
       └─ actions/deploy-pages@v4        -> publishes to the github-pages environment
```

Required permissions, set at the top of the workflow:

```yaml
permissions:
  contents: read
  pages: write
  id-token: write
```

## Manual deployment

Actions → **Deploy to GitHub Pages** → **Run workflow**. Useful after changing
the Pages settings without a new commit.

## Reproducing the production build locally

```bash
npm run build:pages   # NEXT_PUBLIC_BASE_PATH=/AuroraOS next build
npm run preview       # serves ./out
```

Note that `preview` serves `out/` at the domain root, so asset URLs beginning
with `/AuroraOS/` will 404 locally. To check them, serve the parent folder:

```bash
mkdir -p .preview && cp -r out .preview/AuroraOS && npx --yes serve@14 .preview
# open http://localhost:3000/AuroraOS/
```

## Custom domain

1. Add the domain under **Settings → Pages → Custom domain**.
2. A custom domain serves from the root, so the base path must be empty. Either
   remove the `NEXT_PUBLIC_BASE_PATH` env line from the build step, or rely on
   `actions/configure-pages`, which already reports an empty base path once a
   custom domain is configured.
3. Commit a `public/CNAME` file containing the domain so it survives each
   deployment.

## Rollback

GitHub Pages keeps previous deployments. Open the **github-pages** environment
under **Settings → Environments**, pick an earlier successful deployment and
re-run its workflow run. Alternatively revert the offending commit on `main`;
the push triggers a fresh deployment.

## Failure reference

| Error | Cause | Resolution |
| --- | --- | --- |
| `Resource not accessible by integration` | Pages source is still "Deploy from a branch" | Switch the source to GitHub Actions. |
| `Error: No artifact named github-pages-artifact` | The build job failed or did not upload | Open the build job log, fix the build. |
| Site loads, all assets 404 | `.nojekyll` missing | The workflow creates it; confirm the step ran. |
| Site 404s completely right after the first deploy | DNS and CDN propagation | Wait a few minutes, then hard reload. |
| `ChunkLoadError` in the browser console | Built without the base path | Build with `NEXT_PUBLIC_BASE_PATH=/AuroraOS`. |
