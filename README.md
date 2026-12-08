# SignTec Image Solutions website

Static site for **https://signtecs.net**. Ninja Jo Artworks is the webmaster.

The public host is the Cloudflare Worker `signtec`. The preview is
`https://signtec.ninjajoartworks.workers.dev/`. A git push does not publish
the site. Deploy does.

## Deploy

- Uploads come from `public/` only (`wrangler.jsonc` → `assets.directory`).
- Do not point assets at the repo root. That uploads `node_modules` and fails the 25 MiB limit.
- `src/index.js` runs first. It sends `http` and `www` to `https://signtecs.net`, and it keeps the `.html` page addresses. Leave `html_handling` unset. Setting it to `none` makes `/` return 404.

From this folder:

```bash
npx wrangler deploy
```

Wrangler on the NJA PC is logged in as ninjajoartworks@gmail.com.

## Edit workflow

Edit the source copy, then copy the changed files into `public/`:

`D:\ninja jo artworks\Clients\SignTec\Website\`

Then commit, push `main`, and run `npx wrangler deploy`.

Ops notes: `DEPLOY.txt` and `GO-LIVE-NOW.txt`.
