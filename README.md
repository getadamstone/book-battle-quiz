# Book Battle Quiz

A practice site for Oregon Battle of the Books, 2026-27, grades 3-5 (16 books). It is made for an iPad and runs on GitHub Pages.

Titles and authors come from the [official list](https://www.oregonbattleofthebooks.org/2026-2027-obob-title-list).

## What it does now

- **Learn:** a picture and a wordplay hook for each book, plus space to write your own hook.
- **Quiz:** title to author, and author to title. A missed question comes back a few turns later.
- **Say it:** answer out loud from memory, then check yourself.

Each book earns three stars, one each for knowing the author, knowing the title, and saying it from memory. A star takes two right answers in a row, in separate rounds.

- **Battle questions:** "In Which Book" and story questions, live from [OBOB.dog](https://obob.dog). Needs a one-time setup by a grown-up, described on the screen itself.

Stars and hooks are saved only on the device. Battle answers are sent to OBOB.dog so it can bring back missed questions.

## OBOB.dog questions

OBOB.dog is an independent, free practice site. It does not run or endorse this app, and its questions are not official. Its [developer terms](https://obob.dog/developers/terms) shape how `obobdog.js` works:

- Questions are for non-commercial practice, not republishing. Never commit any to this repository.
- Never commit the API key or reader code. They are typed on the iPad and stored there encrypted.
- Each question shows its source, and only real answers are sent.

## Changing the words

All book facts, hooks and pictures are in `books.js`. The memory hooks are wordplay to help with recall. They are not pronunciation guides.

## Coming next

1. Our own story questions with memory hooks
2. Battle mode
3. Missed-question review and a parent page

Please never add a child's name or school to this repository. It is public.
