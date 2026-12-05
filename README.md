# sagalo.pro

Personal site: Vue 3 + TypeScript + Vite, pre-rendered with `vite-ssg`, served as static assets by Cloudflare Workers.

## Routes

| Route | Content |
| :--- | :--- |
| `/` | Home — positioning, featured case studies, and navigation |
| `/cv` | Web CV from `data/cv.yaml`, PDF at `/cv.pdf` |
| `/knowledge` | Knowledge index — searchable catalog of standards, skills, and `AGENTS.md` |
| `/knowledge/:slug+` | Individual knowledge document rendered from `dev_stack` |
| `/case-studies` | Architecture, agentic workflow, and edge delivery case studies |
| `/404` | Not found fallback page |
| `/llms.txt`, `/llms-full.txt` | Machine-readable corpus (generated) |

## Development

Requires Node 22, [typst](https://typst.app/) and `pre-commit`.

```bash
make install   # npm ci
make dev       # Vite dev server
make cv        # validate CV (zod) and build public/cv.pdf
make build     # typecheck, llms*.txt, vite-ssg build into dist/
npm run preview  # wrangler dev on dist/
```

`make dev` and `make build` use `../dev_stack` if it exists, otherwise clone it into `.dev_stack/` (gitignored). Set `DEV_STACK_DIR` to override. Only `AGENTS.md`, `standards/*.md`, `skills/*/SKILL.md` and `skills/brand-identity/tokens.css` under `roles/dotfiles/files/ai/` are read.

Private CV details (e.g. phone) go into the gitignored `.cv.local.yaml`; it is merged over `data/cv.yaml` for the PDF only.

## Deployment

`.github/workflows/deploy.yaml` checks out this repo and dev_stack (`.dev_stack/`), builds, and runs `wrangler deploy` on push to `main`, manual dispatch, or `ai-updated` repository dispatch. Required secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; optional `DEV_STACK_READ_TOKEN` if dev_stack is private. The domain is bound by `routes` in `wrangler.jsonc`.
