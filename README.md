# SC-300 Study Command Center

[Open the dashboard](https://m0us3.github.io/sc300-study-dashboard/). The React app uses GitHub Pages and Supabase project `abqvwxgosyjyqustynjh`. The existing checklist uses `study_progress`. Lab attempts, notes, favorites, focus sessions, and self-graded knowledge checks use revision-checked records. A completed lab stays in the Lab Library and can be repeated indefinitely.

## Account setup

On the dashboard, select **Forgot or set password** and use the email of the existing account. Open the recovery link and set a password. If you're already signed in, use **Set password** in the sidebar. Sign out locally and sign in with the new password to verify it. The temporary setup link only signs in an existing account.

In Supabase **Authentication → Configuration**, turn off **Allow new users to sign up** for this personal project. Leave the Email provider and password recovery enabled. In **URL Configuration**, use `https://m0us3.github.io/sc300-study-dashboard/` as the Site URL and allow that exact redirect. Add `http://127.0.0.1:5173/` only when testing locally.

## Studying

The rule-based Study Coach prioritizes an interrupted session or lab, unfinished roadmap activities, reviews and then lab repetition. Each roadmap day includes an original active-recall check. Your self-assessed answers and manually recorded tutoring outcomes drive the one-, three- and seven-day reviews.

Study Prompt creates editable text locally. Copy it into the assistant of your choice, or use the dashboard independently. Assistant links are optional and open separately. Private tutoring notes are saved to your account and excluded from the generated prompt. The project shortcut is saved on the current browser.

## Curriculum and development

The [Microsoft SC-300 guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-300) lists October 28, 2026 as the current objective date. The dashboard uses the official 25–30% authentication summary and displays the 20–25% discrepancy in the detailed heading. The four learning paths, [AI Skills Navigator practice assessment](https://aka.ms/SC300-PA), [Microsoft lab catalog](https://microsoftlearning.github.io/SC-300-Identity-and-Access-Administrator/), and video metadata are maintained as static links. Community exercises are supplemental. Older Savill, Exam Readiness and Channel 9 material can use earlier interfaces or objectives. Udemy mappings use the public syllabus where available. Private lessons and simulations can only be opened through the enrolled account.

Use Node 22+. Copy `.env.example` to `.env.local`, set the public Supabase URL and publishable key, then run:

```bash
npm ci
npm run dev
node --test
npm run build
```

The existing GitHub Pages workflow publishes pushes to `main`. For another confirmed Supabase project, apply the additive migration after its base schema exists.

```bash
npx supabase link --project-ref YOUR_CONFIRMED_PROJECT_REF
npx supabase db push
```
