# The Lucksmith — Outcast Silver Raiders

Open `index.html` for the public campaign chronicle. **New player guide** leads to `start.html`, and **Blood and Silver rules** opens the full player edition. The published handouts live under `rules/`. The site runs as static files on GitHub Pages.

## Live campaign site

- Player site: https://altls-forge.github.io/osr/
- Repository: https://github.com/altls-forge/osr
- Publishing source: `main` branch, repository root.

A commit to `main` triggers a Pages deployment. Check **Actions** for its result and verify the live page after each update.

GitHub Pages serves static files; the private Referee's Desk remains on your computer. Setup reference: [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## After a session

1. In the private Referee's Desk, open **Player updates**.
2. Add or edit player entries: session chronicles, known places, people, and leads. Write only what the players learned; use **Rumor** for unconfirmed information.
3. Save entries as drafts, read them, then choose **Approve for players**. Save and approve the site details too. Add Ramiro's campaign character URL when available.
4. Choose **Preview player site**. Only approved entries appear. Check the full preview, then **Export index.html**.
5. Replace just the public repository's `index.html` with this export and commit the change. The guide and its assets stay in place across session updates. If your browser adds a number to the download's filename, rename it back to `index.html` first.
6. Verify that deployment succeeded and the live site shows the new snapshot. Exporting alone does not publish anything.

Each export is the complete approved snapshot. An edited entry returns to draft and disappears from the next snapshot until it is approved again. The current live site stays unchanged until a new file is committed and deployed. Git history can restore an earlier published snapshot.

## Keep the two sides separate

- Character sheets and character stables stay with Ramiro's application. This site links to them; it does not store or synchronize them.
- The referee's full campaign backup is private. It preserves drafts and approval state as well as the rest of the campaign. The player page is not a replacement for that backup.
- The public rules folder contains the campaign's player edition and player handouts. Keep the referee edition, original setting books, book-page images, `offline-data.js`, and private campaign saves in the referee workspace.
- Withdrawing an entry removes it from a future deployed page; it cannot undo what players have already read or downloaded. Previous commits may retain earlier public text.
- The public page does not have player editing or shared write storage. The authoritative world state stays in the Desk, and players read the latest published snapshot.
