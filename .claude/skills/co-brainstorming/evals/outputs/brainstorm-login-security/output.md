Level: simple

# Login Page Approaches — Secure & User-Friendly

## Scenarios

### 1. Classic Username/Password + Security Hardening
Traditional email + password form, done correctly: bcrypt/Argon2 hashing, rate limiting, CSRF protection, secure session cookies (HttpOnly, SameSite=Strict), and account lockout after N failed attempts.

**Fits when:** You need full control over the auth flow, users are comfortable with passwords, and you don't want an external dependency.

**Trade-off:** You own all the security burden — password reset flows, breach monitoring, MFA setup. More code to write and audit. Users still forget passwords.

```js
// Key: never store raw passwords — hash server-side
const hash = await argon2.hash(password); // or bcrypt.hash(password, 12)
// Store hash, never plaintext
```

### 2. OAuth / Social Login (Google, GitHub, Apple)
Delegate authentication to a trusted identity provider. User clicks "Sign in with Google", no password stored on your side.

**Fits when:** Your users already have Google/GitHub accounts (B2C apps, developer tools, SaaS). You want to eliminate password storage risk entirely.

**Trade-off:** Depends on third-party uptime. Users without a supported social account need a fallback. Some users distrust social login for privacy reasons.

### 3. Auth-as-a-Service (Auth0, Clerk, Supabase Auth, Firebase Auth)
Plug in a managed auth service — handles login UI, sessions, MFA, social providers, password reset, rate limiting, and more out of the box.

**Fits when:** You want to ship fast, have a small team, and don't want to own auth infrastructure. Pricing is usually free up to N users (depends on provider — verify directly).

**Trade-off:** Vendor dependency. Monthly cost scales with users (confirm pricing tiers with provider). Customizing the UI/flow can hit limits on some plans.

```js
// Clerk example — login UI + session management in ~5 lines
import { SignIn } from "@clerk/nextjs";
export default () => <SignIn />;
```

### 4. Passwordless / Magic Link + OTP
User enters their email, receives a one-time link or 6-digit code. No password ever created or stored.

**Fits when:** Reducing friction is a priority (mobile-first apps, infrequent logins), or your users are non-technical. Also reduces phishing risk substantially.

**Trade-off:** Requires reliable email/SMS delivery (depends on your transactional email provider — verify deliverability and cost). Slightly more friction on each login than a saved password in a password manager.

### 5. Passkeys (WebAuthn)
Modern standard: user authenticates with biometrics or device PIN (Face ID, Touch ID, Windows Hello). No password, no phishing risk, works offline for credential storage.

**Fits when:** You want cutting-edge security and UX, targeting modern browsers (passkey support: Chrome 108+, Safari 16+, Firefox 122+). Forward-looking apps with tech-savvy users.

**Trade-off:** Still relatively new — recovery flows when device is lost need careful design. Browser/device support is generally good now but verify for your target audience.

## Recommended Approach

For most web apps starting today: **Auth-as-a-Service (option 3) with social login + email/password fallback** is the highest-leverage starting point. You eliminate the password storage risk, get MFA and rate limiting for free, and can ship in hours rather than days. Clerk and Supabase Auth both have generous free tiers — confirm current pricing directly.

If you're building something privacy-sensitive or need full data control: go with classic username/password (option 1) using Argon2id, pair it with magic link (option 4) as the passwordless path, and add passkeys (option 5) as an upgrade path — all without external auth dependencies.

What type of users will this app serve — consumers (B2C), internal team, or developers? That would sharpen which providers and flows fit best.
