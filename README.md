# chrispacheco.co

Your website. Everything here is plain text, and pushing a change to GitHub publishes it automatically.

## Writing an essay

1. Copy `essay-template.md` into the `essays` folder.
2. Rename it with a short name and dashes, like `my-new-essay.md`. That name becomes the address: chrispacheco.co/essays/my-new-essay/
3. Change the title, date, and description at the top, then write below the dashes.
4. In GitHub Desktop, write a short summary, click **Commit to main**, then **Push origin**. The site updates in a minute or two.

Delete the three sample essays whenever you like.

## Editing pages

- Homepage: `index.njk`
- About: `about.md`
- Work: `work.md`
- Now: `now.md` (change the `updated` date when you edit it)
- Newsletter: `newsletter.njk`
- Your email address: `_data/site.json`
- The newsletter signup form: `_includes/newsletter-form.html`

## Connecting the newsletter

1. In EmailOctopus, open your list, choose **Forms**, and create an embedded form.
2. Copy the embed code it gives you.
3. Open `_includes/newsletter-form.html`, delete everything in it, paste the code, and save.
4. Commit and push.

## Previewing on your computer (optional)

Install Node.js from nodejs.org. In this folder, run `npm install` once, then `npm start` whenever you want a preview, and open http://localhost:8080.
