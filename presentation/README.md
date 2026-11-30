# MoneyWise presentation

A standalone, 24-slide React deck with a 13-slide main talk and 11 technical reference slides for the Backend Development Final Project. The presentation runs entirely in the browser. Its font, icons, and diagrams ship with the static build.

## Run locally

Use Node.js 22.12 or later. From the repository root:

```sh
cd presentation
npm ci
npm run dev
```

Open [the presentation](http://localhost:4174).

## Present

- Use the arrow keys to move between slides. Space advances from the slide canvas or activates a focused control. Home and End jump to the first and last slides.
- **Full deck** is the default and visits all 24 slides under the 12 topic headlines. Click the track button to choose the shorter **Main talk** route (11 minutes 45 seconds). Selecting a reference in the overview switches to the full deck. Switching back from a reference returns to its main topic.
- The grid button opens slide selection grouped by section and labeled with topic/subsection numbers. The notebook button opens the current slide’s speaking notes and time estimate. Notes appear on the current display, so close them before sharing the screen. Escape closes either dialog.
- The fullscreen button requests browser fullscreen. Desktop slides scale together in a 16:9 frame. On narrow screens the content scales to fit, with navigation controls outside the scaled canvas. Use landscape orientation for larger reference tables.
- Direct links such as `#slide-11` open a specific slide. Browser Back and Forward follow slide history.

| Main topics | Topic                                                   | Time  |
| ----------- | ------------------------------------------------------- | ----- |
| 1–3         | Problem and capabilities                                | 2:00  |
| 4–8         | Technology, architecture, data, security, API contracts | 4:30  |
| 9–10        | Financial rules                                         | 2:15  |
| 11          | Live web demonstration                               | 2:30  |
| 12          | Conclusion                                              | 0:30  |
|             | Total                                                   | 11:45 |

## Demonstrate the application

Topic 11 shows a single monitor icon. Clicking it opens the actual application in a new tab. The link defaults to the local frontend at port 5173. For a live demonstration, start the application separately using the [backend instructions](../backend/README.md) and [frontend instructions](../frontend/README.md). To point the link at another public frontend URL, set `VITE_APP_URL` when starting or building the deck. Vite embeds this public link at build time.

## Build and deploy

```sh
npm run build
npm run preview
```

Stop the development server before previewing. Both commands serve on port 4174. Deploy the contents of `presentation/dist/` to any static host. For a repository-connected host, use `presentation` as the root, `npm ci && npm run build` as the build command, and `dist` as the output directory. Relative asset paths and hash navigation support subdirectory deployments.

## Content and source

- `src/data/deck.js` defines slide order, section names, notes, and timings.
- `src/slides/` contains slide components grouped by subject. `src/components/` contains shared UI, the cover illustration, and diagrams.
- The request flow follows [server.js](../backend/server.js) and the [feature routers](../backend/src/router/index.js). Relationships follow [schema.sql](../backend/src/database/schema.sql).
- Session behavior follows the [authentication controller](../backend/src/controller/authController.js), [middleware](../backend/src/middleware/authMiddleware.js), and [token helpers](../backend/src/utils/tokens.js). The [income controller](../backend/src/controller/incomeController.js) contains the plural test handler discussed on the security slide.
- Allocation rules and release behavior follow the [savings controller](../backend/src/controller/saving-goalController.js) and [balance query](../backend/src/utils/balance.js).

## Technical reference

Topic 06 includes the ownership overview and a full-attribute ERD. Topic 07 follows identity into ownership checks. Topic 08 documents all 34 explicitly registered API routes and both server GET endpoints. Its access labels account for router mount order. Topic 09 shows the confirmation and release contract for deleting a funded goal.

The attribute diagram uses the SQL-backed data in `src/data/schema.json`. Endpoint definitions live in `src/data/api.js`. Technology marks are bundled from Simple Icons and the SVG Logos collection distributed by Iconify.
