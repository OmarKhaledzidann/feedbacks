# The Feedback Wall · حيطة الآراء

Two plain HTML pages hosted on GitHub Pages, with no build step:

- `index.html`: the feedback wall, with one tab per program (Playwright course, mentorship sessions).
- `feedback.html`: the feedback form.

Notes are saved in a Google Sheet through a small Apps Script. When you tick **approved** in the Sheet, the note shows up on the wall the next time someone opens it.

```
feedback.html ──▶ Apps Script ──▶ Google Sheet ──▶ email to you
                                     │ you tick "approved"
index.html    ◀── Apps Script ◀──────┘
```

## Files

```
index.html          the wall
feedback.html       the form
assets/common.js    settings (APPS_SCRIPT_URL), programs, English + Egyptian Arabic text
assets/wall.js      loads and shows the notes
assets/form.js      form validation and sending
assets/style.css    styles (light + dark)
assets/boot.js      sets language/theme before the page paints
apps-script/Code.gs paste this into Google Apps Script
```

## Setup

### 1. Google Sheet + Apps Script

1. Create a new Google Sheet.
2. **Extensions → Apps Script**, replace the code with [`apps-script/Code.gs`](apps-script/Code.gs), and save.
3. Pick the `setup` function, click **Run**, and accept the permissions. This creates the `Responses` tab.
4. **Deploy → New deployment → Web app**, with *Execute as*: **Me** and *Who has access*: **Anyone**. Copy the URL.
5. Paste the URL into `APPS_SCRIPT_URL` at the top of [`assets/common.js`](assets/common.js).

When you change the script later, use **Deploy → Manage deployments → Edit → New version**. That keeps the URL the same.

### 2. GitHub Pages

1. Create a repo named `feedbacks` and push these files to `main`.
2. **Settings → Pages → Build and deployment**: *Source* **Deploy from a branch**, *Branch* **main**, folder **/ (root)**.

The pages will be at:

- Wall: `https://omarkhaledzidann.github.io/feedbacks/`
- Form: `https://omarkhaledzidann.github.io/feedbacks/feedback.html`

## Moderating

Each submission is a new row in `Responses`:

- Tick **approved** to show it on the wall.
- Tick **featured** to pin it to the top (bigger, with a red pin).
- **private** notes never show up, even if approved. **anonymous** notes show without name, role, or LinkedIn.
- `likedMost` and `improve` are private answers, and the wall never receives them.
- You can fix typos in the `text` cell before approving.

## Sharing the form

Links can preselect the program, the cohort, and the language:

```
feedback.html?program=playwright&edition=cohort-3
feedback.html?program=mentorship&edition=mock-interview&lang=ar
```

## Editing programs or text

Everything is in [`assets/common.js`](assets/common.js): `PROGRAMS` holds the tabs, cohorts, and private questions, and `STRINGS` holds the English and Egyptian Arabic text. If you set `ALLOWED_PROGRAMS` in Apps Script, add new program ids there too.

## Trying it locally

Open `index.html` in a browser, or run `python3 -m http.server` and go to `http://localhost:8000`. While `APPS_SCRIPT_URL` is empty, the wall shows sample notes and the form doesn't send anything.
