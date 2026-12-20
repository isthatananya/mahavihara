# Mahavihara

Untie a manuscript, sound the morning watch and explore an interpretation of Nālandā in a walkable 3D library.

![The library courtyard](docs/Nalanda-Preview.jpg)

## Play offline

Download [Nalanda-3D.html](./Nalanda-3D.html) using GitHub’s **Download raw file** button, or open it from your local checkout in a recent desktop version of Edge or Chrome. No installation is needed to play. Use hardware acceleration for the walkable WebGL scene. A still view with interactive archive markers is included for devices without WebGL. External collection links require an internet connection.

## The five seals

[Watch the first task](docs/Opening-a-manuscript.mp4) or start at the book on the table. Press **E** or select the manuscript. Pull down on each cord, then lift the wooden board by dragging up. A tap works too. Lift a lower leaf to turn it over, or pull the upper leaf back down. Turn on the lens to inspect the ink. Use the selector to jump between the included leaves.

![The reverse of 157 and front of 164 from the Nepal selection](docs/Mahavihara-Manuscript.jpg)

| Station | What to do | Historical basis |
| --- | --- | --- |
| The first bundle | Open a book and identify the holes and central painting on 2r | [Cambridge University Library, Add.1464](https://cudl.lib.cam.ac.uk/view/MS-ADD-01464/5) |
| Water clock | Float the copper bowl and mark a watch with a drum and conch | [Yijing, translated by Takakusu, chapter 30](https://www.rarebooksocietyofindia.org/book_archive/196174216674_10154058887746675.pdf#page=215) |
| The excavation plan | Fit four pieces to a drawing of Monastery 1 | [ASI sheet 01, Site 1](https://whc.unesco.org/uploads/nominations/1502.pdf#page=301) |
| The inscribed brick | Examine Brick B and fill a gap in a parallel Chinese text | [Epigraphia Indica XXI, printed plate](https://commons.wikimedia.org/wiki/File:Epigraphia_Indica_Vol_21.pdf?page=262) |
| A portrait of Nālandā | Find a painting on the reverse of leaf 157 | [Cambridge Add.1643](https://cudl.lib.cam.ac.uk/view/MS-ADD-01643/316) and [Jinah Kim, table A1](https://www.mdpi.com/2077-1444/16/7/900) |

Walk with W A S D or tap the paving. Drag to look. Press **M** for a direct choice of tasks. **J** opens the journal and the final verse, **L** opens the illustrated field notes, and **R** opens Scriptures. Optional quizzes offer an alternative way to earn the same seals. Progress and bookmarks stay in this browser when local storage is available. Use the same file path when returning.

![The water clock](docs/Water-clock.jpg)

## Research and scripture study

Open the [research atlas](docs/Mahavihara-Research.html) locally to search 135 records, save sources and explore four case studies. The 40 entries in the game focus on individual findings and recent efforts. Some entries link to different plates or chapters of the same publication. The atlas is a snapshot taken in December 2026. Project proposals, work in progress and published results have distinct labels.

- Compare passages shows 15 sets of excerpts from the Aṣṭasāhasrikā Prajñāpāramitā in Sanskrit, Tibetan and Chinese. Use Read in context to check each excerpt against the source text.
- Read editions covers the three editions above plus Śāntideva’s Bodhicaryāvatāra in Sanskrit and Tibetan. Records are different units depending on the edition, including lines, verses and paragraphs. The reader omits the critical apparatus. Consult the linked sources for editorial details. A GRETIL XML line identifies a digital file location.
- Verse 1.12 uses a surviving Sanskrit reference for a word puzzle. No AI service is involved.
- Glossary searches 9,379 entries from the DDBC digital Mahāvyutpatti. An entry alone cannot determine the sense of a word in any given passage.

![A passage in three editions with links to the surrounding text](docs/Nalanda-Scriptures.jpg)

## Scope and permissions

The game looks east from a west entrance. The plan includes the well, north chambers, staircase and drain associated with Monastery 1. The game compresses their spacing and interprets different phases together. The elevation, lamps, furniture, wooden structures, decorative details and placement of books are design choices. The clock compresses time. The seal prizes and placement puzzles are fictional.

![The site-plan game](docs/Monastery-plan.jpg)

The manuscript table uses 50 photographs across 21 selected palm leaves and four cover boards. The two sets are discontinuous. Adjacent images in a selection can be separated by many leaves in the original. Find the exact catalogue position, URL and crop of each side in [leaf-index.json](leaf-index.json). The image mask removes the dark photographic background. The game simulates binding and handling. Its models are not conservation instructions.

The modeled courtyard is an interpretation. Neither the selection of texts nor the layout establishes what a particular historical building contained. Cambridge MS Add.1464 from Bengal and Add.1643 from Nepal provide comparative evidence. The latter contains an image tied to Nālandā. The viewer distinguishes the opening hymn from the sūtra on folio 2. Checking normalized text locations confirms the presence of the excerpts. Translation equivalence and historical attribution need independent scholarly review.

This copy is intended for private, noncommercial research. Review the individual rights and attributions in Guide & settings, Credits & permissions, the reading cards and the reader before any public distribution or commercial use. Source text and imagery retain their own conditions. The licenses folder covers Three.js and the bundled fonts. Cambridge University Library supplied the photographed leaves and covers under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). The catalogue metadata for Add.1464 uses CC BY-NC 4.0 and Add.1643 uses [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/). The script on the brick, its published reading and the separate Chinese translation have distinct citations in the game. The accompanying research pack contains the file inventory and original source references.

## Build from this directory

Node.js 24 and npm were used for the build. Run the following commands from the root of your checkout. The first command installs dependencies from the npm registry.

    npm ci
    npm run build

Open the resulting Nalanda-3D.html. To run the included automated checks, run npm test after building. These checks use Microsoft Edge on Windows in offline mode with WebGL disabled. Set EDGE_PATH to the browser executable if needed. They verify the fallback, the five object tasks, the reading quizzes, saved progress, dictionary and all 45 excerpt highlights. Inspect the rendered courtyard separately in a WebGL browser.

## Edit

- pothi.js handles opening, tying, turning, magnifying and examining the two books. clock.js, survey.js and brick.js implement the other stations.
- research.json holds the in-game source register. The full atlas is a separate offline document in docs.
- site.js, world.js, tree.js, stupa.js and explore.js control geometry, appearance and movement.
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
