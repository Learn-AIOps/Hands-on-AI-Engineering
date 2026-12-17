# Hands-on AI Engineering · Local wiki prototype

The wiki has two ways in. Follow the tutorials in order to build a language model, or search for a topic such as Bedrock and go straight to the relevant explanation. A link to a tutorial opens the same page in either case.

## Run locally

Use Node.js and npm. The prototype was tested on Node 25.2.1. From the repository root run

```sh
cd wiki
npm ci
npm run dev
```

Open the local URL printed by Vite. Use Ctrl+K or Cmd+K to search, the arrow keys to choose a result and Enter to open it. Open the course overview for all 40 tutorial entries and 12 advanced briefs. Tutorial 01 contains a working interactive example. The other entries are outlines, several with additional AWS exercises. The architecture diagram uses illustrative outputs. Python snippets are for the learner's own environment. No model, cloud account or external service is needed to read the wiki.

Bookmarks, reading preferences and completion are stored in this browser for this origin. The progress bar counts the 40 core entries. The GitHub icon links to the course repository. The wiki has no sign-in, shared editing, backend, Python execution or AWS integration.

## Reading and styling

Use the book icon in the header to open **Reading preferences**. Choose Field Guide, Night Shift or the system theme. Switch the article font, change text and code sizes, adjust line height and maximum width, or hide the sidebars with Focus mode. Reset defaults restores the reading settings and keeps your bookmarks and progress.

The [AI Engineering Design skill](../.agents/skills/ai-engineering-design/SKILL.md) guides future wiki changes. Use `$ai-engineering-design` in a Codex request to invoke it explicitly. The shared palette and local font declarations live in [tokens.css](src/tokens.css). Run `npm run contrast` from this folder with Python 3.9+ to check foreground and background pairs. Check focus, hover, charts and small screens manually as well.

## Write a tutorial

The five files in [content](content/) are the editable source for the prototype. They contain a snapshot of the proposed curriculum and can be edited independently of the planning notes. Edit these files to change the web pages. The app loads the Markdown at build time. The menu, search and next/previous links use the same content.

- Each top-level heading starts an entry. Preserve IDs such as `# 09 Your first SLM` so saved links like `#/09` keep working.
- Put one short introduction directly under the title. Use unique plain-text second-level headings for the page contents and third-level headings for subtopics.
- Link to other tutorials with `[Self-attention](#/07)`. Use full HTTPS URLs for references.
- Tutorial 01 demonstrates three interactive blocks. The paragraph markers `::architecture::`, `::mask::` and `::quiz::` load local React components. Keep executable UI in reviewed components.
- Use a blockquote with `> [!TIP]` or `> [!WARNING]` on its own line, followed by the quoted text. These render as an engineering insight or common mistake. Fenced Python examples have syntax highlighting and a copy button.
- Use `npm test` to check IDs, cross-links, Markdown parsing and search. Run `npm run build` to create the static site in `dist/`. Use `npm run preview` to inspect the built version. Only the development server is needed when editing.

## How this can grow into a public wiki

1. **Prove the learning experience.** Complete the first connected set of lessons. Give each a runnable example, expected output, failure case, prerequisite links, figures with text alternatives and a link to a versioned notebook. Ask a reader to finish one lesson and another to find an answer from search.
2. **Make contribution easy.** Move to one Markdown file per lesson as chapters grow, retaining stable IDs. Add explicit fields for draft status, difficulty, duration, local/Colab/AWS support, tested dependency versions and related concepts. Give contributors a template and pull-request previews. Generate a glossary, topic pages and backlinks from that metadata. Keep editorial changes reviewable in Git.
3. **Publish a static edition.** Generate an HTML page for each published tutorial so external search engines and link previews can read it. For a GitHub Pages project site configure the repository base path and test direct links on the deployed subpath. Add automated accessibility, notebook smoke and broken-link checks. Exclude drafts from public navigation and search. Retain a local search index until measured search latency calls for a dedicated service.
4. **Add shared services when readers need them.** Start with GitHub Discussions for questions and corrections. Consider optional accounts for cross-device progress only after demand emerges. A later assistant could answer from published sections and cite their stable URLs. Keep paid cloud execution isolated from the public documentation site.

A good first release lets a reader land on an unfamiliar term, understand it through a working example, and return to the exact lesson where they left off.
