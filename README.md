# HOME — Birdie's little digital home

## Deploy
1. Push the contents of this folder to a **private GitHub repository**. Keep `public/`, `netlify/`, `netlify.toml`, and `.env.example` at repository root.
2. In Netlify choose **Add new project → Import an existing project**, connect GitHub, and select the repository.
3. Build command: leave blank. Publish directory: `public`.
4. In Netlify Project configuration → Environment variables, set:
   - `HOME_PASSWORD`: the password you choose to use for Birdie.
   - `SESSION_SECRET`: a long random secret (at least 32 random characters).
5. Deploy. Test in a private/incognito browser: the password page should appear; wrong passwords should return to the gate; correct password should reveal the home.
6. If you change environment variables, trigger a new deploy.

## Important
The password is checked by a Netlify Edge Function. The private room content is served in `/app.js` only after a valid signed session cookie. Do not commit real secrets or put them in public files.

## Notes
- No background song is included, as requested.
- This is a static site with a protected content script and client-side room interactions.
