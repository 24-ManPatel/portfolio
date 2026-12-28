# Man Patel's portfolio

A walkable pixel town, live at https://24-manpatel.github.io/portfolio/

## Change the words

Your facts are in [`data.js`](data.js): roles, projects, skills, certifications, hobbies, dialogue and battle text. Edit it, commit, done. "Used in" lists and counts update themselves.

- **Hobbies:** edit the `hobbies` list. The first one is the playable court.
- **Projects:** `steps` and `facts` are what the cards show. `tools` and `bullets` also print on the résumé page.
- **Avatar:** put a square image in this folder and set `avatar: "avatar.png"`.
- **Project link:** set `repo` on a project to show its "View the code" button.
- **New job title or company:** also update the title, description and fallback text in `index.html`, which search engines and link previews read.
- **Résumé PDF:** replace `Man_Patel_Resume.pdf` and keep the file name.

## Change the design or behaviour

Source is in `src/`. The browser loads the bundled files in `assets/`, so build before you commit.

```sh
npm install
npm run dev      # http://127.0.0.1:5173, rebuilds on refresh
npm run build    # writes assets/ and refreshes the cache stamps in index.html
```

| Folder | What is in it |
| --- | --- |
| `src/sections/` | One file per section of the page |
| `src/shell/` | Navigation, colour themes, résumé page |
| `src/ui/` | Shared pieces: pixel icons, logos, the character, sounds |
| `src/styles/` | `base.css` has the colours and fonts, then one file per section |

GitHub Pages serves the `main` branch as it is. There is no build on the server.
