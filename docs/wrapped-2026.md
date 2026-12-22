# CSM Wrapped 2026

A year-in-review story for every CSM operator: a sequence of slides, then an **operator identity** and a shareable collectible card.

## Where the data comes from

All numbers are computed **offline, once**, by a separate producer (`csm-wrapped` repo) and saved as a static `utilsApi/wrapped-2026/stats.json` in the widget. The widget doesn't compute anything on-chain, and doesn't derive identity, percentile or best month either: they all come from the file. It reads the operator's entry through `/api/wrapped?module=CSM|CSM_02&id=<operatorId>` (`operator: null` if the id is not in the file).

Sources the producer reads (mainnet):

- **CSM Performance Oracle reports** (IPFS logs): per frame (~28 days) and per validator, they give attestation and proposal duties, the performance score, strikes, and the rewards distributed to the operator. v1 logs have no proposals or strikes
- **Execution layer**: `SigningKeyAdded` and `DepositableSigningKeysCountChanged` events, deposited signing keys, bond shares, operator bond curve, stETH share rate
- **Beacon chain**: validator activation and exit epochs
- **ICS / IDVTC application forms** (survey-api export, network-level aggregates only)

Scope:

- **Year frames**: oracle frames that **end** in 2026
- **Modules**: CSM and CSM_02. Each operator is computed per module, and ranking and luck are pooled across both
- **Who gets a story**: operators that were active (had assigned attestations) in at least one year frame **or** uploaded at least one key in 2026. Everyone else sees the "No 2026 story to tell yet." slide
- **Snapshot**: `generatedAt` in the file (the finalized head at generation time). Nothing after it is counted

### Two different "years"

- **Frame-based** stats (blocks, ETH, performance, top %, strikes, block luck) cover the year frames. The first one starts 2025-12-19 and the last one ends before the snapshot, so they span roughly 2025-12-19 → late November 2026
- **Calendar** stats (days active, keys, queue days) are clipped to 2026-01-01 → snapshot

So an operator can have rewards and performance but 0 days active: e.g. it exited in late December 2025, and the first frame still counts.

## Access

- Page `/wrapped-2026`: mainnet, CSM or CSM_02, connected node operator. Shows the story of the **selected** operator
- Nav item "Wrapped": shown to node operators on mainnet until 2027-03-01, even if the operator has no story
- Dashboard banner: same, but only when the operator has a story
- `/wrapped-2025` redirects to `/wrapped-2026`; old `/wrapped-2025/share?data=` links still render the 2025 card

## Slides

A slide is shown only if its condition holds, so every operator sees their own subset. The order is fixed.

| #   | Slide                                        | Shows                                                                      | Shown when                                            |
| --- | -------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------- |
| 1   | **Cover**: "Your year of validation"         | —                                                                          | always                                                |
| 2   | **Time**: "Time flies when you're staking."  | Days active in CSM                                                         | `activeDays > 0`                                      |
| 3   | **Keys**: "It starts with a key."            | Keys uploaded                                                              | `keysUploaded > 0`                                    |
| 4   | **Blocks**: "Block by block."                | Blocks proposed                                                            | `blocksProposed > 0`                                  |
| 5   | **ETH**: "Your year, in ETH."                | ETH earned, 4 decimals truncated (+ "Outperforming regular stakers by Nx") | `rewardsWei > 0`                                      |
| 6   | **Performance**: "In your prime."            | Annual average performance, monthly ring, best month                       | `avgPerformanceBp` not null                           |
| 7   | **Top**: "You made the top N%"               | Top 5% / 10% / 25%                                                         | percentile ≤ 25                                       |
| 8   | **Journey**: "It's all part of the journey." | Days in the deposit queue, strikes received                                | `queueDays > 0` or `strikes > 0`                      |
| 9   | **Type**: "You're in rare company."          | Number of ICS / IDVTC operators, acceptance rate                           | operator is ICS or IDVTC and the network count is > 0 |
| 10  | **Identity**                                 | Operator identity + tagline                                                | always                                                |
| 11  | **Collectible**: "A year worth collecting."  | Card (download, share on X, copy link, replay)                             | always                                                |

Without a story: Cover, then "No 2026 story to tell yet." / "Your validation journey starts now!", no identity or card.

Slides 2–10 autoplay (4–6 s each); Cover and Collectible wait for the user. Holding the pointer or hiding the tab pauses. Navigation: Next/Back, ←/→, tap left/right half, tap a progress segment.

### How each number is calculated

**Days active** (`activeDays`)
The union of all the operator's deposited validators' beacon-chain active spans (activation → exit) over the 365 days before the snapshot, in days (225 epochs = 1 day, rounded). Overlapping validators don't add up: 10 validators active the whole window is still 365 days, not 3650.

**Keys uploaded** (`keysUploaded`)
The number of `SigningKeyAdded` events in 2026 (by block timestamp). Gross count: keys removed later still count. The card labels it "Keys added".

**Blocks proposed / missed**
Summed over the year frames from the oracle logs: `proposed = included proposals`, `missed = assigned − included`. Only "proposed" is shown, and "missed" feeds the identity.

**ETH earned** (`rewardsWei`)
For each frame: the stETH **shares** the oracle distributed to the operator, converted to ETH at **that frame's** stETH share rate, then summed. These are the operator's CSM rewards, not the bond rebase.

**Outperforming regular stakers by Nx** (`outperformanceX`)
`(rewards + bond rebase) / bond rebase`, truncated to 1 decimal (2.99 → 2.9).

- _Bond rebase_ = what the operator's bond would have earned as plain stETH: per frame, bond shares (at the frame's report block) × (end rate − start rate), counted only in frames where the operator had active validators.
- Meaning: compared with someone who just held stETH equal to your bond, you earned N× as much.
- Hidden if the rebase ≤ 0 or N < 1.3 (not a meaningful brag).

**Annual average performance** (`avgPerformanceBp`)
The oracle's per-validator, per-frame performance score, **weighted by assigned attestations** across all the operator's validators and year frames. Stored in basis points, shown as a percentage with 2 decimals.

**Monthly ring + best month**
The same weighted average per calendar month. A frame belongs to the month of its **midpoint** (frames span ~28 days, so the end month would mislabel them; a midpoint in 2025 counts as January). Empty months are null. The ring art is static (July lit) and does not reflect the data. The best month is the highest one (on a tie, the later month wins), and only if ≥ 2 months have data.

**Top N%** (`performancePercentile`)

- Ranking pool: story operators from **both modules** with **≥ 6 active frames** in the year (filters out newcomers with 1–2 lucky frames). In practice CSM only: CSM_02 has fewer frames
- Percentile = share of the pool with performance **≥ yours, including you** (pessimistic ties), rounded up to 2 decimals. Why: many operators sit at exactly 100%, and with optimistic ties they would all read "top 1%"
- The slide rounds up to the nearest bucket, **5 / 10 / 25**. Above 25%, the slide is skipped

**Days in the deposit queue** (`queueDays`)
From `DepositableSigningKeysCountChanged`: total 2026 time during which the operator had > 0 depositable keys, i.e. keys waiting in the queue, rounded to days. Null if it never queued. Keys already queued on 2026-01-01 count from that date.

**Strikes received** (`strikes`)
The sum of per-validator strikes from the year-frame oracle reports (strikes exist since CSM v2, and older logs contribute 0).

**Type: rare company** (`network.ICS` / `network.IDVTC`)

- Operator type comes from the operator's **bond curve id** in its module at the snapshot (ICS curve / IDVTC curve on CSM; CSM_02 has neither)
- "operators received ICS/IDVTC" = number of **approved** applications from the forms export
- "applicants made the cut" = approved / (approved + rejected), whole percent
- Forms window: applications created 2025-12-21 → 2026-12-31, non-outdated rows only. Only aggregates leave the producer (the forms contain PII)

## Operator identities

Each operator gets **exactly one** identity: the **first rule that matches**, top to bottom. The order goes from the most distinctive achievement to the fallback, so a rarer or more impressive trait always wins over a common one.

| #   | Identity            | Tagline                                       | Rule                                                                | Why this rule                                                                                                                      |
| --- | ------------------- | --------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Proof of Cool**   | Top 10% performance. Pretty cool.             | percentile ≤ 10                                                     | Top performance is the strongest signal of operator quality, so it beats everything                                                |
| 2   | **Block Whisperer** | The blocks kept finding you.                  | ≥ 3 blocks proposed **and** block-luck p ≤ 0.2                      | Got noticeably more blocks than expected for its size (see below). Raw block count would just reward big operators                 |
| 3   | **Key Personality** | One key. A solo debut.                        | exactly 1 key uploaded in 2026 **and** 0 keys before 2026           | New operator who started with a single validator: a debut year                                                                     |
| 4   | **Block Romantic**  | It only took one block to steal your heart.   | exactly 1 block proposed                                            | A single block is a memorable event for a small operator                                                                           |
| 5   | **Key Multiplier**  | You're going to need a bigger keyring.        | ≥ 2 keys uploaded in 2026 **and** uploaded ≥ keys added before 2026 | The operator at least doubled its key set this year. Growth relative to its own size, so a small operator adding 3 keys counts too |
| 6   | **Slot Spotter**    | Every time your slot came up, you were there. | ≥ 2 blocks proposed **and** 0 missed                                | Perfect proposal record                                                                                                            |
| 7   | **Epoch Optimist**  | There's always another epoch.                 | everyone else                                                       | Friendly fallback: nobody gets a "bad" identity                                                                                    |

Key counts on both sides are gross `SigningKeyAdded` events (removed keys still count).

### Block luck (for Block Whisperer)

Proposals are random, so a big operator naturally gets more blocks. To measure _luck_ rather than size:

1. **Pooled rate**: total blocks proposed by all CSM + CSM_02 operators ÷ total validator-years (validator-years = assigned attestation epochs ÷ 225 ÷ 365)
2. **Expected blocks** for the operator: μ = rate × the operator's validator-years
3. **p** = P(X ≥ actual blocks) for X ~ Poisson(μ): the chance of doing at least this well by pure chance
4. p ≤ 0.2 means the operator did better than ~80% of equally sized outcomes, i.e. "the blocks kept finding you". The ≥ 3 blocks floor avoids flagging a 1-validator operator that got 1–2 blocks

### 2026 distribution (snapshot 2026-12-21)

| Identity        | CSM (562) | CSM_02 (34) |
| --------------- | --------- | ----------- |
| Slot Spotter    | 166       | —           |
| Epoch Optimist  | 110       | —           |
| Key Multiplier  | 102       | 15          |
| Block Whisperer | 73        | 1           |
| Proof of Cool   | 42        | —           |
| Key Personality | 36        | 17          |
| Block Romantic  | 33        | 1           |

CSM_02 is new, so most of its operators land on the key-based identities.

## Collectible card and sharing

The card shows the identity art and title, an ICS / IDVTC badge if any, plus only the non-zero stats:

- Summary: days validated, ETH earned
- Metrics: avg. performance, blocks proposed, keys managed

**Share on X** text: `My 2026 @LidoFinance CSM Wrapped: <Identity>.` followed by the first 3 non-zero stats (days validated, ETH earned, avg. performance, blocks proposed, keys uploaded) and the share link. On touch devices that can share files, the same button opens the native share sheet with the card PNG.

**Download** saves the card as `csm-wrapped-2026-<identity>.png` (no operator id).

The share link `/wrapped-2026/share/<token>` is a public, server-rendered page with the card and per-card meta: title `<Identity> · CSM Wrapped 2026` and the top 3 stats as description. `<token>` is an 8-char hash of exactly the card fields: identity, operator type, days validated, ETH earned (truncated to 4 decimals; below 0.0001 ETH kept as "<0.0001"), average performance, blocks proposed, keys uploaded. There is no secret, operator id or module in it. The server only checks that a card with that hash exists in stats.json and never resolves the link to an operator. Tokens from earlier stats versions still resolve via archived card snapshots in `utilsApi/wrapped-2026/archive/` (`{ generatedAt, cards }`, listed in `ARCHIVE` in `utilsApi/wrapped-2026/share-token.ts`); the current stats win on a collision. Before replacing stats.json, add the outgoing file's snapshot to the archive.

- Identical cards share a link
- Unknown or malformed tokens get 404; the old `/share/<module>/<id>` route is gone
- Regenerating stats.json keeps old links working only if the outgoing file was archived first
- The client derives the token from the operator stats (`buildShareToken`); `/api/wrapped` does not return it

The stats themselves can still be matched against public data, so the link is unbound from the operator id but not anonymous.

### OG images

Previews use `{WRAPPED_2026_OG_BASE}/{token}.png` when `WRAPPED_2026_OG_BASE` in `consts/wrapped.ts` is set, and the per-identity images in `public/wrapped-2026/og` when it is `null`. The renderer must name per-card images `{token}.png`; compute tokens with `buildShareToken` from the operator stats (`/api/wrapped?module=&id=` or stats.json; no secret needed). Operators with identical cards share a token, so one image per distinct token is enough. Render input stays `/test/wrapped-2026?view=og&module=&id=`. Bump `OG_IMAGE_VERSION` when images change (X caches by URL).
