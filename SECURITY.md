# Security Policy

## Supported versions

This project has no numbered releases. Only the latest code on the `main` branch is supported, along with the sites built from it:

| Version | Supported |
| ------- | --------- |
| `main` (latest), [GitHub Pages site](https://damianbanasiak1990-sys.github.io/Cloude-vda-macro-dax/), [claude.ai version](https://claude.ai/artifact/4s9jCKJQybaZEos49KS3kv) | :white_check_mark: |
| Older commits, forks and copies | :x: |

## Reporting a vulnerability

**Please do not report security problems in public issues or discussions.**

Report them privately instead: go to the **[Security tab → Report a vulnerability](https://github.com/damianbanasiak1990-sys/Cloude-vda-macro-dax/security/advisories/new)**.

Please include:
- what the problem is and where it is (file, feature, or URL);
- steps to reproduce it, or a proof of concept;
- what an attacker could do with it.

Never include real API keys, passwords or company data in a report.

**What happens next.** This is a hobby project maintained by one person, so responses are best effort:
- I aim to confirm I've received the report within **7 days**.
- I'll tell you whether I accept or decline the issue, and why.
- If I accept it, I'll fix it on `main` (which also updates the GitHub Pages site) and credit you in the fix, unless you'd rather stay anonymous.

## Scope

In scope:
- **Cross-site scripting (XSS)**: model output, templates, history or library examples being run as HTML or script.
- **Data stored in the browser** (templates and history in `localStorage`) being readable by another site.

Out of scope:
- The quality or correctness of generated code. AI-generated code must always be reviewed before running it. Please open a normal issue for wrong code.
- Vulnerabilities in claude.ai, the Anthropic API or GitHub themselves. Report those to [Anthropic](https://www.anthropic.com/responsible-disclosure-policy) or [GitHub](https://bounty.github.com/).
- Anything that requires physical access to an unlocked computer.

## API keys

The app does not ask for, store or send any API key. Code generation runs only inside claude.ai, under the visitor's own Claude account.

---

### Po polsku

Problemów z bezpieczeństwem **nie zgłaszaj publicznie** w Issues. Użyj prywatnego zgłoszenia: zakładka **Security → [Report a vulnerability](https://github.com/damianbanasiak1990-sys/Cloude-vda-macro-dax/security/advisories/new)**. Nie dołączaj prawdziwych kluczy API, haseł ani danych firmy. Odpowiedź postaram się dać w ciągu 7 dni.
