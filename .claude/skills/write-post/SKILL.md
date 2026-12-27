---
name: write-post
description: Draft, edit, preview, or publish a blog post Dylan writes himself, in content/writing/ on dylanwgroves.com. Use when he wants to write a post or essay, gives a topic, notes, a voice memo, or an argument to turn into one, asks what drafts he has going, or says to publish a draft. Do not use for sharing someone else's link, quotation, poem, song, or image; that is the blogpost skill.
---

# Write a post

Posts Dylan writes live at `content/writing/<slug>.md`. The running list of links in
`content/blog/` is separate and has its own skill, `blogpost`. The goal here is speed:
rough notes in, a readable draft back in the same turn.

## Where things live

| | Path | In git? |
|---|---|---|
| Drafts | `content/writing/drafts/<slug>.md` | No, gitignored. The GitHub repo is public. |
| Published posts | `content/writing/<slug>.md` | Yes |
| Images | `static/writing/<slug>/` | Only once the post is published |

Drafts exist only on this computer. Never commit one or force-add it.

## Draft

1. Start the file with `hugo new content writing/drafts/<slug>.md`. Slugs are short
   kebab-case with no date.
2. If he gave notes or an argument, write the full draft now. Don't interview him first.
   If he gave only a topic, ask one question: what does he want to say about it?
3. Load the `dylan-voice` skill and follow it. A post is looser than a paper: first person,
   claims first, short paragraphs, headings only if the post is long enough to need them.
4. Use his claims and his wording where he gave it. Don't add opinions, anecdotes, or
   findings he didn't supply. Where the post needs something from him, write
   `[TK: what is missing]` and carry on.
5. Look up and link any paper, statistic, or quotation the post relies on. If it can't be
   confirmed, mark it `[TK: check]`.
6. Let the notes set the length. Three good paragraphs is a post.

Reply with a link to the file, the list of TKs, and at most two suggestions about the
argument. Don't paste the whole draft into chat.

## Revise and preview

He may edit the file directly, so read it again before every change and keep his edits.
Change what he asked for and leave the rest alone.

To preview, start `hugo-server` from `.claude/launch.json` and open
`http://localhost:1313/writing/drafts/<slug>/`.

When he asks what he has going, list the files in `content/writing/drafts/` with title,
word count, and open TKs.

## Publish

Publish only when he says so ("post it", "publish"). That covers the commit and the push.

1. Stop if `grep -n '\[TK' <file>` finds anything, and show him what is left.
2. Move the file to `content/writing/<slug>.md`. Check that the name isn't taken.
3. Set `draft: false` and set `date` to the current Eastern time. The `blogpost` skill has
   the command, under `date`. Hugo leaves out posts dated in the future.
4. Add a pointer at `content/blog/<slug>.md`, so the post shows up in the list and the RSS
   feed. The body is one sentence taken from the post, or nothing.

   ```markdown
   ---
   title: "Title of the post"
   date: <same as the post>
   draft: false
   link: "/writing/<slug>/"
   tags: []
   ---
   ```

5. Run `hugo` and confirm that `public/writing/<slug>/index.html` exists and that
   `public/blog/index.html` contains `/writing/<slug>/`.
6. Stage the post, the pointer, and any images by name. Never use `git add -A`. Commit as
   `writing: <title>`, then `git push origin main`.
7. Wait until `https://dylanwgroves.com/writing/<slug>/` returns 200, then send him the link.
