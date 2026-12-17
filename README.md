# Talkspace signup – Playwright + TypeScript

E2E tests for https://app.canary.talkspace.com/signup/autoswitchpt covering registration and
email (OTP) verification.

## Setup
```bash
npm install
npx playwright install chromium
cp .env.example .env   # optional; defaults work
```

## Run
```bash
npm test               # all tests
npm run typecheck      # tsc --noEmit
npm run report         # open the HTML report
```

## Layout
- `pages/` – page objects (`SignupPage`, `OtpPage`)
- `utils/mail.ts` – mail.tm client: one disposable inbox per test, polls by **subject**
- `utils/data.ts` – unique test data
- `tests/signup.spec.ts` – registration + form validation (7 tests)
- `tests/verification.spec.ts` – OTP email, verification, wrong code, duplicate email (4 tests)

## Observed behavior the tests rely on
- Nickname max length is 10 characters. Password minimum is 8.
- Valid signup → `/email-verification/otp` (6-digit code, auto-submits on the 6th digit).
- Correct code → `/room/<id>/onboarding/meet-your-provider`; wrong code → "Error validating OTP".
- Duplicate email shows **no error**; it goes to `/email-verification/sent` and emails "Sign in to your account".
- Mailinator did not receive Talkspace mail; mail.tm does. The inbox also gets unrelated mail, so always filter by subject.

## Assumptions / limitations
- Each run creates real throwaway users on canary (cannot be deleted from the tests).
- mail.tm is a free public service and may rate-limit; workers are capped at 3 (1 on CI).
- OTP expiry (10 min), "Resend code" and the email's fallback link are not covered (not observed).
- Chromium only.
