# Mahavihara | Nālandā · The Last Copy

Explore five archives in a walkable 3D courtyard and compare Sanskrit, Tibetan and Chinese texts in the scripture room.

![The library courtyard](docs/Nalanda-Preview.jpg)

## Play offline

Download [Nalanda-3D.html](./Nalanda-3D.html) using GitHub’s **Download raw file** button, or open it from your local checkout in a recent desktop version of Edge or Chrome. No installation is needed to play. Use hardware acceleration for the walkable WebGL scene. A still view with interactive archive markers is included for devices without WebGL. External collection links require an internet connection.

## Play and study

Walk with W A S D or tap the paving. Drag to look, press E to interact, and open the map with M. Click a marker to visit a collection. The five archives contain 15 illustrated readings. Earn a seal at each challenge and solve the final exercise. Use J for the journal and L for the library. Progress and bookmarks are stored in the current browser when local storage is available. Keep the file in the same place.

Press R for Scriptures at any time. The reader is independent of quest progress.

- Compare passages shows 15 sets of excerpts from the Aṣṭasāhasrikā Prajñāpāramitā in Sanskrit, Tibetan and Chinese. Use Read in context to check each excerpt against the source text.
- Read editions covers the three editions above plus Śāntideva’s Bodhicaryāvatāra in Sanskrit and Tibetan. Records are different units depending on the edition, including lines, verses and paragraphs. The reader omits the critical apparatus. Consult the linked sources for editorial details. A GRETIL XML line identifies a digital file location.
- Verse 1.12 uses a surviving Sanskrit reference for a word puzzle. No AI service is involved.
- Glossary searches 9,379 entries from the DDBC digital Mahāvyutpatti. An entry alone cannot determine the sense of a word in any given passage.

![A passage in three editions with links to the surrounding text](docs/Nalanda-Scriptures.jpg)

## Scope and permissions

The modeled courtyard is an interpretation. Neither the selection of texts nor the layout establishes what a particular historical building contained. The Cambridge MS Add.1464 leaf provides comparative evidence. The viewer distinguishes the opening hymn from the sūtra on folio 2. Checking normalized text locations confirms the presence of the excerpts. Translation equivalence and historical attribution need independent scholarly review.

This copy is intended for private, noncommercial research. Review the individual rights and attributions in Guide & settings, Credits & permissions, the reading cards and the reader before any public distribution or commercial use. Source text and imagery retain their own conditions. The licenses folder covers Three.js and the bundled fonts. The accompanying research pack contains the file inventory and original source references.

## Build from this directory

Node.js 24 and npm were used for the build. Run the following commands from the root of your checkout. The first command installs dependencies from the npm registry.

    npm ci
    npm run build

Open the resulting Nalanda-3D.html. To run the included automated checks, run npm test after building. These checks use Microsoft Edge on Windows in offline mode with WebGL disabled. Set EDGE_PATH to the browser executable if needed. They verify the fallback, quest, saved progress, dictionary and 45 excerpt highlights. Inspect the rendered courtyard separately in a WebGL browser.

## Edit

- world.js, tree.js, stupa.js and explore.js control geometry, appearance and movement.
- main.js, sound.js, icons.js, game.css and template.html define the game, journal and controls.
- content.js and assets contain the reading cards, quizzes, attributions and images.
- study.js and study.css provide the multilingual reader. folio.js and folio.css handle the leaf viewer.
- scripture.json and glossary.json contain the text data and credits. The build uses both files as supplied.

### Optional text regeneration

The optional research pack is separate from this repository. With the companion Nalanda research pack extracted, pass the directory containing Data and Texts to both Python 3 scripts. For a folder named Nalanda beside this project, run the following commands.

    python scripture.py "../Nalanda"
    python glossary.py "../Nalanda"
    npm run build

The scripts check source hashes and selected text references. Regeneration replaces the two generated JSON files. Source identifiers and the selected comparison notes depend on this specific research pack.
