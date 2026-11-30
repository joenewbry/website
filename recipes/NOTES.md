# Recipe notes and made counts

Recipe pages include `_includes/recipe-made-count.html` and `_includes/recipe-notes.html`. GitHub Pages renders both when the site builds, so counts and notes show with JavaScript turned off.

Jekyll reads the data through `_data/made_counts.json` and `_data/recipe_notes`. Those are links to the files below. Edit the `recipes/` files, not the links.

## How many times a recipe was made

Edit the one file `recipes/made-counts.json`. Each recipe slug has a number:

```json
{
  "spoon-cornbread": 1,
  "black-bean-and-corn-soup": 0
}
```

The count is appended to the recipe name, in the same style as the name: `Spoon Cornbread (1)` in the page heading and `Bacon Mac and Cheese (0)` on the index. A slug that is missing from the file counts as 0.

## History and notes

Each recipe has a list at `recipes/notes/<slug>.json`. Entries appear in the order they are listed. No file, or `[]`, shows “No notes yet”.

### Text note

```json
{
  "type": "text",
  "date": "Nov 30, 2026",
  "datetime": "2026-11-30",
  "text": "What changed or how it tasted."
}
```

### Voice note

Put the recording in `recipes/notes/audio/` and set `audio` to the file name. Leave `audio` out when there is no file. The page then shows the label and transcript only, with no audio player.

```json
{
  "type": "voice",
  "date": "Nov 30, 2026, 9:40 AM PT",
  "datetime": "2026-11-30T09:40:00-08:00",
  "label": "Voice note",
  "audio": "example.mp3",
  "transcript": "What was said."
}
```

`date` is what readers see. `datetime` is optional.

## New recipe

Copy an existing recipe folder. Keep `{% include recipe-made-count.html %}` at the end of the heading. Add the slug to `recipes/made-counts.json`, create `recipes/notes/<slug>.json` (`[]` until there is a note), and add an index link with `{% include recipe-made-count.html slug="the-slug" %}` inside the link text.
