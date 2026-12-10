# THAI WAH GLOBAL — THIS OR THAT!

Phase-1 interactive prototype: Welcome → 8 questions → Summary → Submit → Thank you.
Plain HTML/CSS/JS — no build step, no login, no personal data.

## Run it
Double-clicking `index.html` works in most browsers. For the most reliable result, serve the folder:

```
python -m http.server 5173 --directory thai-wah-this-or-that
```
then open http://localhost:5173. Add `?reset` to the URL to clear the saved answers for this tab.

## Change the questions
Edit **`js/questions.js`** only. Each question has:
`id`, `category` (big title, e.g. `DRESS CODE`), `question` (line under it, Thai or English), `description` (optional),
`choices` — 2 to 4 choices shown as A, B, C, D, each with `text`, `sub` (optional small line), `illustration` —
`answer` — the correct letter (`'C'`), or several letters (`['A', 'B']`) to make a “pick 2” question: players must pick all of them to score,
and `funFact` (optional, shown with the answer after a pick).
Two choices get the big A **OR** B layout; three show in a row; four show as a 2 × 2 grid.
When you change the questions, also change `gameId` in the config so old saved answers are not reused.

`illustration` is an emoji (`'🥳'`), a built-in icon name
(`sun, moon, coffee, leaf, mountain, wave, plane, home, book, music, city, tree, rocket, heart, globe, star`),
or an image path such as `images/q1-a.png`.

Multilingual later: any text can be `{ en: "...", th: "..." }`; set `THIS_OR_THAT_CONFIG.locale`.

## Put it online with GitHub Pages (free) · เอาขึ้น GitHub Pages
1. github.com → **New repository** → name e.g. `thaiwah-do-you-know` → **Public** → **Create repository**.
   (สร้าง repo ใหม่ ตั้งเป็น Public)
2. On the new repo page click **uploading an existing file**, then drag in everything from this folder
   (`index.html`, `qr-maker.html`, `README.md`, and the folders `assets`, `css`, `js`) → **Commit changes**.
   (ลากไฟล์และโฟลเดอร์ทั้งหมดในโฟลเดอร์นี้ไปวาง แล้วกด Commit)
3. **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main**, folder **/(root)** → **Save**.
   (ไปที่ Settings → Pages เลือก main / root แล้ว Save)
4. Wait 1–2 minutes. The game is at `https://YOUR-NAME.github.io/thaiwah-do-you-know/`
   (รอ 1–2 นาที แล้วเปิดลิงก์นี้)

Anyone with the link can open it — no sign-in. Answers stay on each player's phone.

## Scan-to-play QR code
- The Home page shows a QR code (computers and TVs; hidden on phones). With `playUrl: 'auto'`
  in `js/questions.js` it points to the page's own address, so on GitHub Pages it is right automatically.
  Put a full link there to force another address, or `''` to hide it.
- **QR image for slides / posters:** open `https://YOUR-NAME.github.io/thaiwah-do-you-know/qr-maker.html`
  — the link is filled in — and click **Download PNG** or **Download SVG**.
  (เปิดหน้า qr-maker.html แล้วกดดาวน์โหลดรูป QR)
- Everything is drawn in the page by `js/qr.js` — no library or web service.

## Connect a backend later
Edit **`js/submission.js`** only. Set `config.endpoint` to an API URL (receives a JSON POST), or replace `send()`
with your own call (Google Apps Script, Power Automate, Supabase…). Until then, answers stay in the browser tab
and the Thank-you screen says so.

Payload (anonymous): `{ gameId, version, sessionToken, submittedAt, answers: [{ questionId, choice, choiceText, correct }], score, quizTotal }`

## Files
| File | Purpose |
|---|---|
| `index.html` | Screens markup |
| `css/styles.css` | Visual design, layout, animation, responsive + reduced-motion |
| `js/questions.js` | **Content / configuration** |
| `js/illustrations.js` | SVG globe, characters, icons, medal |
| `js/fx.js` | Confetti & sparkles |
| `js/sound.js` | Small synthesized sound effects (toggle in the game header) |
| `js/submission.js` | **Submit adapter** (local now, backend later) |
| `js/app.js` | Game engine: state, navigation, progress, summary, submit |

## Built in
- One reusable question component for all 8 questions
- Back / Next with remembered answers, Next locked until a pick
- Edit any answer from the summary; Review walks through all questions
- Duplicate-submit guard (button lock + in-flight guard + session flag)
- Keyboard: `A`/`B` or `1`/`2` to pick, arrow keys inside the choice group
- Screen-reader labels, live announcements, `prefers-reduced-motion` support
