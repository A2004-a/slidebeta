# SlideBeta audit, comparison and improvement list

26 December 2026. Findings marked **measured** were reproduced on this code. The rest come from reading it.

## 1. Area by area

| Area | Before | Problem found | Now |
|---|---|---|---|
| Moving objects | Weak | Dragging the middle of a shape did nothing; only a 10 px border or a small handle moved it (**measured**) | Drag anywhere on the object. Text being edited still selects |
| Lines | Broken | A 6 px line was drawn 40 px thick, 22 px away from its selection frame (**measured**) | Drawn at its real size and place |
| Selecting text | Weak | An invisible strip along the top of each object, and the corner-radius handle, stole clicks from text (**measured**) | Both removed while editing |
| Saving and reopening | Broken | Reopening a project dropped the slide master, sections and custom shows (**measured**); every save made a new copy | Everything comes back; Save writes to the same file |
| Ribbon and layout | Weak | Emoji labels, sideways scrolling, header repeating the ribbon, three stacked bottom bars | Icon ribbon that fits, "More" menus, one bottom bar |
| Search | Weak | 8 picture sources only | 27 sources in 6 categories |
| Video export | Weak | 960×540, 0.6 s per slide | 1080p, MP4 where supported, real slide timings, crossfades |
| Notes and handouts | Broken | Printed blank pages in every browser (**measured**) | Print correctly |
| Export in Safari/WebKit | Broken | Slides were drawn half-size in one corner (**measured**) | Full size |
| Start-up | Fair | Splash screen for 605 ms (**measured**) | 490 ms |
| Editing speed | Strong | Already 60 fps | Still 60 fps with the new interface |
| Mac app | Missing | Browser only | Native app and `.dmg`, with working files, printing and notes pages |
| Charts, tables, equations | Strong | | Unchanged |
| Editable PowerPoint export | Strong | | Unchanged |
| Working together online | Missing | Only syncs between tabs on one computer | Still missing |
| Phone layout | Fair | The slide was small, with half the screen empty (**measured**) | Slide fills the width; toolbars are still the old ones |
| Dialogs | Weak | About 55 dialogs, several always dark; 63 low-contrast texts (**measured**) | One design, light and dark |
| Outline View | Broken | Changing a title flattened nested bullets and added stray text to chart slides (**measured**) | Changes only what you edit |
| Design check | Broken | Reported 1.0:1 contrast on readable text over gradients (**measured**) | Reads gradients; finds real problems only |
| SVG export | Weak | Lost gradients, line wrapping and rotation | Matches the slide, as real shapes and text |
| Agent control (MCP) | Fair | Agents could edit a saved copy but not see or use the window; any sandboxed web page could get an access key (**measured**) | Full control of the window; that hole is closed |
| JSON | Weak | All or nothing: one wrong comma and the file did not open | Outline and project views, exact error lines, patches, schema |

## 2. Compared with other presentation software

"Yes" for SlideBeta means it is in this code. Competitor cells with a number are backed by the source below; the others are general product knowledge and were not re-checked.

| | SlideBeta | PowerPoint | Google Slides | Keynote |
|---|---|---|---|---|
| Works fully offline | Yes | Yes | Must be switched on first [1] | Yes |
| Account or subscription | None | Microsoft 365 or a one-off licence | Google account | Apple devices |
| Real-time online teamwork | **No** | Yes | Yes | Yes [2] |
| Editable `.pptx` export | Yes | Native | Yes | Yes [3] |
| Video export | 1080p or 4K | Up to 4K on Windows 10 or later [4] | Not checked | Yes, with a resolution menu [3] |
| Morph-style transition | Basic | Morph [5] | No | Magic Move |
| AI help | None built in; works with your own agent | Copilot, licensed [6] | Gemini, on paid plans [7] | Slide generation for Creator Studio subscribers [2] |
| Search papers, museums and species from the editor | Yes | No | No | No |
| Scientific charts (error bars, regression, log axis) | Yes | Mostly | Limited | Limited |
| Control from outside agents (MCP) | Yes, 141 tools, on your computer | No official server found; third-party ones exist | Official server, in developer preview [8] | Not checked |
| Deck as readable JSON | Yes, with checks and patches | No | Through its online API | No |

**Where SlideBeta leads:** no account, research and icon search inside the editor, scientific charts, agents that see and control the live window, decks as JSON.
**Where it trails:** online teamwork, Morph quality, 4K video, template range, and fidelity with complex PowerPoint files.

### PowerPoint, tab by tab

Written from knowledge of PowerPoint for Microsoft 365, Microsoft's support pages, a list of every SlideBeta command and real key presses. Not from running the two side by side.

| Tab | Was missing, now added | Still missing or different |
|---|---|---|
| Home | Change shape, font options (underline styles, spacing, offset, small caps), repeat (F4), clipboard with the last 24 items, dictation. Format Shape pane: gradient stops, 10 patterns, picture fill, line, shadow, glow, soft edges, bevel, 3-D rotation, text box and autofit. 42 shape styles, default shape | |
| Insert | About 140 shapes in the gallery, 3D models (`.glb`, `.obj`, `.stl`), screenshot, slide and section zoom, treemap, sunburst, box and whisker and stock charts. 21 picture styles, 22 text shapes (WordArt Transform), camera on the slide, playback options (fades, speed, full screen, across slides, bookmarks, poster, `.vtt`/`.srt` captions), draw table and eraser, log axis, action settings on click and mouse over, screen tips, header and footer, attached files | Map charts, Office add-ins, Forms, Power BI. 3D models have one colour, no textures. The four new charts reach PowerPoint as pictures |
| Draw | The whole tab: pen, highlighter, eraser, lasso, ink to shape, ink replay | Ink to text and ink to maths |
| Design | White default theme, variants, hide background graphics, one button for white slides | |
| Transitions | 35 more, with a gallery and preview; written to `.pptx` as PowerPoint's own transitions | Morph matches fewer changes than PowerPoint's |
| Animations | Text by line, word or letter; colour, dim or hide afterwards; sounds; charts by category or series. All effects, with click/with/after, delay, repeat, exit, emphasis and motion paths, are written to `.pptx` as PowerPoint's own effects | Some SlideBeta effects have no twin in PowerPoint and use the closest one. Sounds are not written |
| Slide Show | Set up show (speaker, window, kiosk, range, without animation or sound), live captions, zoom, keep pen marks, first slide number, and the PowerPoint keys that were missing | Translated captions |
| Record | The whole tab, gathering the recording tools | |
| Review | Thesaurus, translate, compare two decks, AutoCorrect with smart quotes, automatic lists and links | Real-time co-authoring |
| View | Grayscale and black-and-white view, handout and notes master, zoom to selection, hide ribbon tabs | Macros |
| File | Properties, password (AES-256), mark as final, `.ppsx`, `.potx`, animated GIF, 4K video, Word handouts, `.rtf` outline, picture presentation, package for sharing | Rights management. The password protects SlideBeta project files, not `.pptx` |

**Opening PowerPoint files** was the weakest part and has been rewritten. It now keeps layout and master positions, theme colours and fonts, bullets, groups, connectors, freeforms, cropped pictures, SmartArt drawings, table styles and merged cells, chart names and colours, video, text shapes, transitions, animations, notes, sections and hidden slides. All of PowerPoint's preset shapes open with their real outline and handle settings. Limits: charts keep 12 series and 40 points, EMF and WMF pictures are left out, and an object keeps one entrance, emphasis or exit effect plus one motion path.

Copilot is left out on purpose. Thesaurus and translate send text to public services (datamuse.com, mymemory.translated.net) only when used.

## 3. Improvement list

### Done in this round

1. Drag objects by their body, with snapping, undo and locked objects respected
2. Lines, text selection and duplicate handles fixed
3. Projects reopen complete; Save and Save As write real files
4. Modern icon ribbon, simpler header, one bottom bar, light and dark
5. Search hub with 27 sources, sources credited on the slide
6. 1080p video with real timings
7. Exports fixed for Safari and the Mac app
8. Faster start
9. Native Mac app and `.dmg` for Apple Silicon and Intel
10. New automated tests for all of the above
11. AI features removed
12. Agents have full control of the editor from Claude Code, Codex and OpenCode
13. JSON window, outlines, patches and schema
14. One design for every dialog, new start screen and right-click menu
15. PDF with searchable text, and true vector SVG
16. PowerPoint files open with their layout, groups, connectors and animations; animations are saved as real PowerPoint effects
17. Format Shape, picture and text shapes, media playback, AutoCorrect, Word handouts and the other items in the table above
18. Every control operated one by one: 1,286 buttons and 309 fields, each with a shape, a text box and a table selected. What that turned up and is now fixed:
    - Several quick actions were undone together; each is its own step now. Header, footer and show settings can be undone too
    - 72 browser pop-ups replaced by dialogs that match the app
    - The QR slide, print handouts and one-file web page did nothing
    - The layout and template galleries froze for about two seconds; they open at once and fill in within about half a second, without freezing
    - Change layout could not read text boxes made by agents, the outline or PowerPoint. It also dropped tables, charts and text that did not fit; now it keeps them
    - Charts: up to 12 series and 40 points instead of 3 and 12, negative values, 100% stacks, and horizontal bars with several series. Agents can use them too
    - 80 more shapes in the gallery, and its search box, which was squashed to 2 pixels, can be used
    - A chart's only series lost its name when saved to PowerPoint
19. Every agent tool called against a real window, with good and with wrong input. What that turned up and is now fixed:
    - Many tools said they worked but the slide did not change, or changed in a way the editor could not read: groups, sections, locks, themes, fonts, tables, effects, transitions and chart options
    - Undo for agents went back too far or not at all; each tool call, or whole batch, is one step now
    - Running a menu command told the agent nothing when the app answered with a message, a side panel or a download
    - 14 new tools: connectors, icons, diagrams, shape styles, media files, picture adjustments, comments, sections and lists of shapes, icons and effects
20. Found on the way in the app itself:
    - A trendline, log axis or error bars left seven chart types empty and drew three others as plain bars
    - Charts with four or more series ignored the legend, number format, axis titles, data table and most other options
    - Undo could get stuck on a slide the editor had just tidied
    - Cancelling the QR slide added it anyway
21. Checked with the Mac app running, live online searches and Apple's own PowerPoint viewer:
    - PowerPoint files exported by agents were missing their charts, tables, diagrams and shapes; they are now the same file the app saves
    - Photos and art could not be added to slides made of free boxes. They are now movable pictures, each with its credit
    - Ovals became rounded rectangles in PowerPoint, and used a serif font in the app
    - A search no engine answered looked like "no results"; it is tried again and the reason is given
    - Picture descriptions on chart slides contained an internal code
22. Every gallery item on its own, and every kind of object saved to PowerPoint and opened again:
    - Treemap, sunburst, box and stock charts were flattened into the slide background. Stock is now a real PowerPoint chart, the other three separate pictures, and all come back as charts
    - Gauge, funnel, histogram, waterfall, combo and heatmap charts came back as another type
    - Stock charts from other PowerPoint files could not be opened
    - A list became one text box per point, numbers became dots, and a point with sub-points was not editable. It is now one box with levels and live numbering
    - Struck-through words split a paragraph into several boxes
    - Line spacing grew by a fifth on every save and reopen
    - Turning a long list into a diagram threw the extra points away; they now go to the speaker notes
    - Seven gradient themes were hard to read
    - On a slow connection the icon search threw away what had already arrived; it now shows each set as it comes
    - The Mac test waited for someone to answer a question on screen

23. **A real presentation, built only through MCP** (every call had reported success; the faults showed when looking at the slides and files)
    - `create_slide`: a blank slide dropped its title, and two- and three-column layouts had one box
    - A new outline threw away the theme, colours and fonts that had just been set
    - `crop_image` left empty bands inside the frame; PowerPoint, SVG and ODP now keep the crop too
    - Sections appeared twice after editing the slide a section starts on
    - Flowchart names such as "Flow: start" were refused; timelines ignored "Jan: Vote" labels; large numbers wrapped; narrow donuts were unreadable
    - `get_deck_health` gave 100 with empty boxes left; `export_from_editor` saved a zip under a picture's name
    - ODP export lost colours, sizes, shapes and icons, and spelled charts out as text: rewritten, and so is ODP import
    - An opened PowerPoint or ODP file took over the previous deck's footer, logo and theme
    - Google Analytics held up the page an agent opens, for up to 12 seconds on a slow connection

### Next, most useful first

| # | Improvement | Why | Size |
|---|---|---|---|
| 1 | Developer ID signing and notarization | Removes the macOS warning on first launch. Needs a paid Apple Developer account | Small |
| 2 | Decide about Google Analytics on the public website | It came with the original project and reports to its account. It no longer runs on your own computer or in the window an agent opens | Small |
| 3 | Check exports in real PowerPoint and Keynote | So far only checked by SlideBeta's own tests | Small |
| 4 | Real-time teamwork | The biggest gap against all three. Needs a server | Large |
| 5 | Better Morph | Match objects between slides, including text and size | Medium |
| 6 | More, better templates | First impression for new users | Medium |
| 7 | Merge the overlapping modules | Two modules draw resize handles on the same object, which is how several bugs above arose | Large |
| 8 | Bring the new toolbars to phones | Below 700 px the old ones are still used | Medium |

## 4. Search sources

| Category | Sources |
|---|---|
| Photos | Wikimedia Commons, Openverse, Wikipedia images, NASA, Europeana, Internet Archive; with your own key: Pixabay, Pexels, Unsplash, Google |
| Icons | Iconify (200,000+ icons) |
| Art | V&A, Cleveland Museum of Art, The Met, SMK Denmark |
| Nature and science | Wellcome Collection, GBIF, iNaturalist |
| Papers and books | OpenAlex, Crossref, Europe PMC, Open Library, arXiv (Mac app only) |
| Facts and web | Wikipedia, Wikidata, Hacker News, Stack Overflow |

One click also opens the same search in Google, Bing, DuckDuckGo, Brave, Google Scholar, YouTube or Google Images in your browser. Their results cannot be shown inside the app, because these sites offer no free public search for it.

## 5. Speed

Headless Chromium, 1440×900, 30-slide deck. Lower is better; 16.7 ms per frame is 60 fps.

| | Before | After |
|---|---|---|
| Splash screen gone | 605 ms | 490 ms |
| Page ready | 291 ms | 339 ms |
| Change slide (95th percentile) | 17.4 ms | 17.1 ms |
| Typing, frame time (95th percentile) | about 17 ms | 17.2 ms |
| Dragging a shape, frame time (95th percentile) | not possible | 17.4 ms |
| 500-slide deck, first draw | 144.9 ms | 129.2 ms |

The page itself is ready about 50 ms later, because the new interface adds code; the shorter splash more than makes up for it.

## Sources

1. [Work on Google Docs, Sheets and Slides offline](https://support.google.com/docs/answer/6388102)
2. [Apple Creator Studio updates, September 2026](https://www.apple.com/ca/newsroom/2026/09/new-updates-coming-to-apple-creator-studio/)
3. [Keynote User Guide: export to PowerPoint or another format](https://support.apple.com/guide/keynote/tana0d19882a/mac)
4. [PowerPoint: turn your presentation into a video](https://support.microsoft.com/en-us/powerpoint/turn-your-presentation-into-a-video)
5. [What's new in PowerPoint 2019 for Mac](https://support.microsoft.com/en-us/powerpoint/what-s-new-in-powerpoint-2019-for-mac)
6. [Edit with Copilot in PowerPoint](https://support.microsoft.com/en-au/powerpoint/edit-with-copilot-in-powerpoint)
7. [Collaborate with Gemini in Google Slides](https://support.google.com/docs/answer/14355406?hl=en)
8. [Google Slides API release notes](https://developers.google.com/workspace/slides/release-notes.md)
