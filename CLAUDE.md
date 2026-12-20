# Cafe Demo

A small coffee ordering site. It shows one way of working: PRD → design system → draft → review.

## Sources

| What | Where | Link |
|---|---|---|
| Product overview, PRDs, screen list | Confluence, space `CAFE` | https://star7357.atlassian.net/wiki/spaces/CAFE |
| Colours, spacing, components, screens | Figma, file `Cafe Demo` | https://www.figma.com/design/oJkNhLnTPIqNaJsMd74hgT |
| Working screens | `src/` | - |

- Do not copy PRDs into this repository. Read them from Confluence.
- If a link above is TBD, say so. Do not guess what the PRD or the design says.

## Order of work

1. Read the PRD.
2. List every screen the change affects.
3. Update the design system first if a new component is needed.
4. Change the screens.
5. Run the site and click through the whole flow.

## Rules

- A PRD covers one thing a user wants to do, not one screen.
- Use components and values from `src/design-system/`. Do not write colours or spacing directly in `src/pages/`.
- Use the same names in Figma and code.
- Use fake data only. No real payments or logins. The only server is the Supabase database for orders (see `supabase/schema.sql`).
- Keep interface text in simple English.
- Change Confluence or Figma only when asked.
- Commit only when asked.

- Run the site with `npm run dev`. It always opens at http://localhost:5173.

## Structure

- `src/design-system/`: colours, spacing, shared components
- `src/pages/`: order, staff, payment
- `src/orders.ts`: the only file that reads and saves orders. Uses Supabase when `.env.local` has its settings, otherwise saves in the browser
- `supabase/schema.sql`: database tables. A new order field needs a column here too
- `src/menu.ts`: drinks and prices
- `docs/brief.md`: purpose, decisions and remaining work (Korean)
- `docs/demo-script.md`: demo steps and what to say
