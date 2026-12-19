# AULA F75 Console — Sync Rule

**MANDATORY:** Every time files in this web driver project (`index.html`, `styles.css`, `src/*.js`) are modified, ALWAYS synchronize **both** deployment targets before finishing:

1. Local macOS standalone app: `/Applications/AULA F75 控制台.app`
2. GitHub Pages online site: `https://fishknowsss.github.io/aula-f75-console/` (branch `main`, repo `fishknowsss/aula-f75-console`)

Run `./sync_all.sh "<commit summary>"` to run syntax checks, rebuild & sign the local `.app`, and push to GitHub Pages in one command.
