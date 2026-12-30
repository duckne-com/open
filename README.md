# open.duckne.com

Links that open a course in the duckne app: `https://open.duckne.com/courses/<miniapp id>/`.

This address has one job, so that no other site opens the app by itself. `www.duckne.com` and
`app.duckne.com` stay in the browser; only their "Open in the app" button leads here. A separate host is
needed for that button: Safari keeps a link to the host you are already on inside the browser.

| Who follows the link | What happens |
| --- | --- |
| iPhone with the app | iOS opens the course in the app, without loading this site |
| iPhone without the app, Android | `site/404.html`: Open the app (`duckne://open/<id>`), Get the app, Read about it on the website |
| Computer | The same page without the Open button |

- `site/.well-known/apple-app-site-association` tells iOS which app and which paths. The app names this
  host in `app.linkHosts` (`mobile-shell/config/config-prod.yaml`).
- GitHub Pages has no file for `/courses/<id>/`, so it serves `404.html` with status 404. People see a
  normal page, and a new course needs no change here. The page for search engines and sharing is
  `https://www.duckne.com/courses/<id>/`.
- Android opens the app from the page's button. To skip the page there too (App Links), add
  `.well-known/assetlinks.json` with the Play signing certificate and an intent filter in the app.

## Development

Node 22 or later, nothing to install.

```bash
npm run dev      # http://localhost:8091/courses/toan-6/
npm run check    # CI runs it before every publish
```

## Hosting on GitHub Pages

1. Create an empty **public** repository on GitHub, for example `duckne-com/open`, and push `develop` to it.
2. **Settings → Pages → Source: GitHub Actions**, then **Custom domain:** `open.duckne.com`. With this
   source, Pages ignores `site/CNAME`. Run the workflow again from the Actions tab if the first run failed.
3. DNS on Cloudflare: CNAME `open` → `duckne-com.github.io`, **DNS only** until GitHub has issued the
   certificate. Then turn on **Enforce HTTPS**.
4. Check it. The first line must be 200 with no redirect, the second is 404 by design:

   ```bash
   for p in /.well-known/apple-app-site-association /courses/toan-6/; do curl -s -o /dev/null -w "%{http_code} %{redirect_url} $p\n" https://open.duckne.com$p; done
   ```

Do this **before** installing an iOS build that names this host. iOS reads the file through Apple's CDN when
the app is installed or updated, so an app installed earlier may keep opening the browser until its next update.

Keep dotfiles in the upload: `actions/upload-pages-artifact` v4 leaves `.well-known` out, so the workflow uses v3.
