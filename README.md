# WordPress React app hosting test

A small React application delivered from GitHub as an installable WordPress plugin. WordPress serves the compiled JS and CSS itself. No external app hosting, runtime CDN, SFTP, SSH or manual ZIP upload is required. All example content is generic dummy data.

## Repository layout

```text
main
├── ncx-app-hosting-test.php     WordPress wrapper and [ncx_app_test]
├── src/main.jsx                React app; multiple independent instances
├── src/style.css               Scoped styles and design tokens
├── dist/app.js, app.css         Compiled classic bundle; committed baseline
├── scripts/                    Static preview, versioning and runtime staging
├── tests/                      Release checks and PHP wrapper contract checks
├── .github/workflows/build.yml Validation plus manual deploy branch publishing
├── package.json, package-lock.json
├── LICENSE, THIRD-PARTY-NOTICES.txt
└── README.md

deploy (generated only after a successful manually requested release)
├── ncx-app-hosting-test.php
├── dist/app.js, app.css
├── LICENSE, THIRD-PARTY-NOTICES.txt
└── README.md
```

## Build and preview

Use Node.js 24 or newer. PHP 7.4+ is needed for wrapper checks; WordPress 6.0+ is supported by the wrapper.

```sh
npm ci
npm run lint
npm run build
npm test
npm run package
npm run preview
```

Open http://127.0.0.1:4173. This preview serves the actual compiled files and includes two instances for independence checks. Restart the preview after rebuilding. `npm run dev` is also available for source development.

`npm test` checks the compiled browser runtime and stages a whitelisted runtime directory in `.release/`. PHP syntax and stubbed wrapper checks run when PHP is available; otherwise that test is explicitly skipped. CI requires PHP checks separately. These stubs are not a complete WordPress integration test.

## Publish a deployment branch

Push source changes to `main`. Pushes and pull requests validate the app but never publish a deployment branch. To publish compiled files:

1. Open **Actions → Validate and prepare WordPress plugin → Run workflow**.
2. Select `main`, enable **Publish compiled files to deploy**, and run it.
3. Wait for both `validate` and `publish` to succeed.
4. Inspect `deploy`: the PHP plugin file must be at the root, alongside `dist/app.js` and `dist/app.css`.

The publisher appends a commit to `deploy`, preserving previous runtime history. It does not force-push. Build artifacts are downloaded internally by Actions; nobody uploads a ZIP to WordPress. The `wordpress-test-release` environment groups releases, but its name alone does **not** enforce reviewer approval. Configure required reviewers and protected-branch rules as appropriate before production use. This proof of concept enforces manual workflow dispatch and a separate dashboard deployment action.

## WordPress administrator steps

Do these only when the target instance and installation are approved. A private/draft page on a live site does not isolate executable plugin code.

1. Confirm Deployer for Git is active. Free supports public repositories; private repositories require Pro.
2. Open **Deployer for Git → Install Plugin**. In the observed 1.2.0 interface, select **GitHub** under **Provider Type**, enter the approved **Repository URL**, and set **Branch** to `deploy` (replace the default `master`).
3. Check that no existing plugin uses the slug `ncx-app-hosting-test`. The installer explicitly warns it can overwrite an existing plugin with the same slug.
4. Install this plugin, then activate **NCX App Hosting Test** from Installed Plugins. Do not install the `main` branch as the ongoing deployment source.
5. Create a dedicated page titled **NCX App Hosting Test**. Keep it a draft, or use explicitly approved private visibility; do not publish it publicly. Add `[ncx_app_test]` in a Shortcode block. Use `[ncx_app_test full_width="true"]` to span the viewport. If the site uses the Classic Editor, add the shortcode in its text content instead.
6. Preview as an authorised user. Check **BUILD 1.0.0**, counter plus/minus/reset, theme control, all documentation tabs, keyboard focus and narrow-screen layout. Test two shortcodes on the same page if useful.
7. Confirm both asset URLs return successfully from the WordPress plugin directory and the browser console has no relevant errors. Check an unrelated page does not enqueue the app assets.
8. Check the page in a separate logged-out session. Do not sign out the working administrator session. Confirm the draft/private page and app are unavailable. Check direct JS/CSS URLs separately: static assets are intentionally public-safe, and a successful asset response is expected.

The shortcode renders only for logged-in users; it is not role-restricted beyond that. Page visibility provides additional access control. All app state lives in memory and resets on refresh; no API, analytics, database writes or browser persistence are used by the app. Existing theme/plugins may have their own behaviour. Assets use version plus content-hash query strings to handle updates and rollbacks. Logged-in HTML must not be served to logged-out users by a page cache; verify on the target site before claiming access checks passed.

Credentials belong only in approved secure UIs. Do not put tokens, passwords, webhook deployment URLs or real/internal content in this repository.

## Prove an update and rollback

First install and record the baseline `1.0.0` deployment. Then on `main`:

```sh
npm run version:set -- 1.1.0
npm run lint
npm run build
npm test
npm run package
git add package.json package-lock.json ncx-app-hosting-test.php dist
git commit -m "Test release 1.1.0"
git push origin main
```

The visible build changes to `1.1.0`, and the footer changes to “Delivery loop · updated build”. Manually publish `deploy` through Actions. Use the installed Deployer dashboard's package deployment action (verify its actual label on that installation), then reload the **same** WordPress page and record the observed version and footer. Clear only relevant caches through the approved site controls if needed.

For rollback, `git revert <the-1.1.0-source-commit>` on `main`, then build/test and commit the regenerated `dist/` if necessary. Push and manually publish again. Use the dashboard deployment action and record **BUILD 1.0.0** on the same page. Do not revert unrelated work. Plugin updaters may not offer a semantic-version downgrade automatically; use Deployer's explicit package deployment action and verify the resulting files/version.

Automatic webhook deployment is a separate optional proof, **not enabled by this project**. Only after approval and a successful dashboard pull should you use the installed plugin's **Push-to-Deploy URL** and the vendor's supported GitHub webhook setup. Its URL is a secret and must stay out of source, screenshots and logs. GitHub events for `main` must never deploy unbuilt code. Verify branch filtering for `deploy` and test a source-only push leaves WordPress unchanged; if the installed Deployer cannot filter safely, retain dashboard pull instead. Do not expose an intranet site to enable webhooks.

## Evidence to record on the target site

| Check | Required evidence |
| --- | --- |
| Install and activate | WordPress confirms successful activation with no errors |
| Local asset serving | JS/CSS requests succeed from WordPress, no runtime CDN |
| Interactions | Counter, reset, theme, tabs and independent instances work |
| Responsive/accessibility | Narrow viewport, keyboard controls, visible focus, reduced motion |
| Access | Authorised preview succeeds; separate logged-out session cannot view app |
| Update | Same page shows 1.0.0 → 1.1.0 after a dashboard pull |
| Rollback | Same page shows 1.0.0 again after Git revert and dashboard pull |
| Automation | Record dashboard pull or verified webhook; do not conflate them |
| Transfer | GitHub → Deployer only; no SFTP/SSH/manual ZIP upload |

Local/browser tests alone do not prove WordPress activation, access control, updates, rollback or webhooks. Those remain pending until observed on the target site.

## Uninstall

When cleanup is requested, deactivate and delete only **NCX App Hosting Test** in Installed Plugins, and trash only the dedicated test page. There are no plugin database records or options to clean up. Unlink only its Deployer package if it remains listed. Leave Deployer and all unrelated site content/plugins unchanged.

## Vendor references

- [Plugin usage](https://deployer-for-git.com/knowledge-base/plugin-usage/)
- [GitHub webhook setup](https://deployer-for-git.com/knowledge-base/configure-a-webhook-on-github/)
- [Free/Pro repository support](https://deployer-for-git.com/)
