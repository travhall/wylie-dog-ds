# Token Bridge release readiness

Phase 4 of plan 224, for the maintainer. It records what a Figma Community release needs, what is already true, and what the owner still has to decide. Nothing here is shown to plugin users; the user docs are [Setup](SETUP.md), [Sync](SYNC.md) and [Formats](FORMATS.md).

**Status (2026-12-09):** the plugin is delivered as a development plugin (import from manifest). A public Community listing waits for the usability test ([USABILITY_TEST.md](USABILITY_TEST.md)), a support policy the owner confirms (below) and a name decision. The README headline and the make-it-yours guide do not mention Token Bridge as a supported product until then.

## What a Community listing needs

From Figma's publishing documentation (one search, 2026-12-09; read the live pages before submitting, they change):

- Submit from the **Figma desktop app**, not the web.
- Review is for completeness and safety, not a design review. Figma gives 5 to 10 business days as the usual range; a forum report in 2026-11 mentioned about a month. A rejection can be resubmitted after the feedback is addressed, and updates after approval do not go through review again.
- A plugin that sends data to a third party must declare it. `manifest.json` already has `networkAccess.allowedDomains` and a `reasoning` string, which is shown on the plugin's Community page. Figma's Plugin Info panel (Advanced) shows the access level a reviewer will see: it should read "restricted access", not "unknown".
- A listing form asks for a name, description, icon, cover art, tags and a support contact. This list is from general knowledge, not from the search; confirm it in the submit form.

Private route (no review): share through the Figma organisation as a private plugin. Not available on every plan; check before promising it to a tester.

## Network access (verified against the code)

`manifest.json` allows three origins, each in use:

| Origin                                                      | Used for                                                                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `https://api.github.com`                                    | every read and write of token files, the repository list and the token check (`SetupWizard.tsx`, `client.ts`) |
| `https://fonts.googleapis.com`, `https://fonts.gstatic.com` | Manrope and JetBrains Mono in the plugin window (`src/ui/index.html`)                                         |

The earlier note that `raw.githubusercontent.com` might still be needed is out of date: it is not in the manifest and nothing in `src` calls it. No change is needed. If the fonts were bundled instead, two of the three origins could go, which makes the review answer shorter; that is optional.

## Name

One search found no Community plugin named exactly "Token Bridge". The close neighbour is **TokensBrücke** (Figma Community plugin and CLI, by Pavel Laptev): "Brücke" is German for "bridge", so the two names read the same in English. That is a confusion risk for a listing in the same category, even though the spelling differs. The owner decides before a public submission: keep the name and accept the overlap, or rename. The check is not exhaustive; repeat it in the Community search by hand.

## Security note on the access token

Token Bridge uses a personal access token and talks to GitHub directly; there is no server of ours in between.

- The token is stored in Figma's `clientStorage`, **per user on that machine**. It is not written into the Figma file and is not shared with collaborators on the file. (Checked in `src/plugin/storage/user-storage.ts` and `file-storage.ts`; plan 127 verified the same.)
- `clientStorage` is not encrypted by the plugin. Anyone with access to the user's Figma profile on that machine can read it, as for any plugin that stores a token.
- The user docs steer people to a fine-grained token limited to one repository with Contents read and write, which caps what a leaked token can do. A listing should repeat that in its description.
- A token is never sent anywhere but `api.github.com`.

## Support and issue policy (draft, the owner confirms)

Proposed defaults, because a public listing needs a contact and a statement of what to expect:

- **Where:** GitHub issues on this repository, using the existing templates (`bug_report.yml`, `proposal.yml`; blank issues are off). Security problems go through a private GitHub security advisory, not a public issue.
- **What is supported:** the plugin as released, on the current Figma desktop app, against GitHub repositories. Other providers are out of scope ([SOURCE_CONTROL_PROVIDERS.md](SOURCE_CONTROL_PROVIDERS.md)).
- **What to expect:** best effort by one maintainer, no response-time promise, no fixes to a token set the plugin did not write.
- **Versions:** the latest release only.

Open decisions for the owner: the contact address on the listing (a repository issue link, or an email), whether to say "experimental" in the listing, and whether to enable GitHub security advisories on the repository (a settings change, not made here).

## Order of the remaining work

1. Run the usability test with three people (owner-run; the script is [USABILITY_TEST.md](USABILITY_TEST.md)). Fix what two of three hit; run again.
2. Confirm the support policy and the name above.
3. Verify the pre-filled token link in [SETUP.md](SETUP.md) (does GitHub honour the query parameters?).
4. Prepare listing assets, then submit from the desktop app.
5. Only then mention Token Bridge in the README headline and the make-it-yours guide.
