# SC-300 Study Command Center

[Open the dashboard](https://m0us3.github.io/sc300-study-dashboard/). The React app uses GitHub Pages and Supabase project `abqvwxgosyjyqustynjh`. The existing checklist uses `study_progress`. Lab attempts, notes, favorites, focus sessions, quiz results and the latest coach turn use revision-checked records. A completed lab stays in the Lab Library and can be repeated indefinitely.

## Account setup

On the dashboard, select **Forgot or set password** and use the email of the existing account. Open the recovery link and set a password. If you're already signed in, use **Set password** in the sidebar. Sign out locally and sign in with the new password to verify it. The temporary setup link only signs in an existing account.

In Supabase **Authentication → Configuration**, turn off **Allow new users to sign up** for this personal project. Leave the Email provider and password recovery enabled. In **URL Configuration**, use `https://m0us3.github.io/sc300-study-dashboard/` as the Site URL and allow that exact redirect. Add `http://127.0.0.1:5173/` only when testing locally.

## Enable the optional coach

Copy the **User UID** of the existing account from Supabase **Authentication → Users**. In a dedicated OpenAI project, create a restricted key that can call Responses. Store it in Supabase Edge Function secrets with `OPENAI_MODEL=gpt-6-luna` and `STUDY_OWNER_USER_ID=<existing user UUID>`. Use the dashboard Secrets editor or run these commands from the repository:

```bash
read -rsp 'OpenAI project key: ' study_openai_key
printf '\n'
read -rp 'Existing Supabase user UUID: ' study_owner_uuid
npx supabase secrets set --project-ref abqvwxgosyjyqustynjh \
  OPENAI_API_KEY="$study_openai_key" OPENAI_MODEL=gpt-6-luna STUDY_OWNER_USER_ID="$study_owner_uuid"
unset study_openai_key study_owner_uuid
```

Defaults are 20 requests per UTC day and $4.50 reserved per UTC month. Set lower limits with `STUDY_COACH_DAILY_LIMIT` and `STUDY_COACH_MONTHLY_MICRODOLLARS` (one dollar = 1,000,000 microdollars). Each request reserves up to 11,000 uncached input tokens and 800 output tokens, including reasoning, before calling Responses. At [GPT-6 Luna’s standard pricing](https://developers.openai.com/api/docs/models/gpt-6-luna), this is $0.0015 reserved per request or $0.93 over a 31-day month at the default daily maximum. The function also accepts GPT-6.1 Terra with its own higher reservation. Other models require a verified rate entry. Set provider rate limits where available and use OpenAI project budget alerts for visibility. OpenAI project budgets are soft alerts. The app enforces its allowance in Supabase.

## Curriculum and development

The [Microsoft SC-300 guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-300) lists October 28, 2026 as the current objective date. The dashboard uses the official 25–30% authentication summary and displays the 20–25% discrepancy in the detailed heading. The four learning paths, [AI Skills Navigator practice assessment](https://aka.ms/SC300-PA), [Microsoft lab catalog](https://microsoftlearning.github.io/SC-300-Identity-and-Access-Administrator/), and video metadata are maintained as static links. Community exercises are supplemental. Older Savill, Exam Readiness and Channel 9 material can use earlier interfaces or objectives. Udemy mappings use the public syllabus where available. Private lessons and simulations can only be opened through the enrolled account.

Use Node 22+. Copy `.env.example` to `.env.local`, set the public Supabase URL and publishable key, then run:

```bash
npm ci
npm run dev
node --test
npm run build
```

The existing GitHub Pages workflow publishes pushes to `main`. For another confirmed Supabase project, apply the additive migration after its base schema exists, then deploy the function. The function performs bearer-token verification internally.

```bash
npx supabase link --project-ref YOUR_CONFIRMED_PROJECT_REF
npx supabase db push
npx supabase functions deploy study-coach --project-ref YOUR_CONFIRMED_PROJECT_REF
```
