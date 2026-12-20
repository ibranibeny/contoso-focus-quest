# Data model: Focus Quest

Phase 1 keeps one JSON document in `localStorage` under the key
`focusquest.v1`. The schema is in `contracts/local-state.schema.json`.

## Entities

| Entity | Fields | Rules |
|---|---|---|
| Profile | `nickname` | Letters, spaces, apostrophes and hyphens only; up to 20 characters; may be empty (shown as "friend") |
| Settings | `lang` (en, id), `sound`, `readAloud`, `calmMode`, `checkInMinutes` (0, 3, 5, 10), `brainBreakMinutes` (0, 10, 15, 20), `dailyCapMinutes` (0, 30, 45, 60, 90), `stepsPerStar` (1-3) | `0` means off. Sounds start off |
| Quest (routine) | `id`, `icon`, `key` or `title`/`text`, `color`, `steps[]` | 1-12 steps; name required |
| Step | `id`, `icon`, `key` or `text`, `minutes`, `focus?`, `kind?` (`break`) | Text 1-60 characters; minutes integer 1-60 |
| Reward | `id`, `icon`, `key` or `text`, `cost` | Cost integer 1-200 |
| Wallet | `stars`, `redeemed[] { rewardId, cost, at }` | Stars never go below zero; swaps need the grown-up check |
| Day progress | key `YYYY-MM-DD` -> `routines{ id: { done[], stars, startedAt, completedAt? } }`, `stars`, `completed`, `checkIns { onTask, distracted, help }`, `breaks`, `screenMs` | Kept 30 days, pruned on load |
| Report | `goals[]` | Up to 3 of `routine:<id>`, `onTask`, `break` |

Starter content uses translation keys (`key`) so it follows the language
setting. When a grown-up edits a name, it is stored as literal `text`.

## State transitions

```text
Step:     pending --(child taps Done while it is "now")--> done
Quest:    not started --(first Done)--> in progress --(last Done)--> complete (for today)
Timer:    idle --start--> running --pause--> paused --resume--> running --time up--> done
Session:  child mode --(daily limit reached)--> stopped until tomorrow
Wallet:   stars += 1 every N completed steps; stars -= cost on an approved swap
```

## Forbidden data (checked by tests)

`diagnosis`, `medication`, `medicine`, `condition`, `email`, `phone`,
`birthdate`, `dob`, `age`, `address`, `school`, `photo`, `location`, `gps`,
`deviceId`, `advertisingId` must never appear as keys in stored data.

## Phase 2 cloud model (specified, not built)

| Container (Cosmos DB for NoSQL, serverless) | Partition key | Notes |
|---|---|---|
| `families` | `/familyId` | Parent account link, guardian consent record (timestamp, terms version). No child account |
| `routines` | `/familyId` | Quests and rewards, last-writer-wins with `updatedAt` |
| `days` | `/familyId` | Daily counts only; container default TTL 2,592,000 s (30 days) |

Access uses Microsoft Entra data-plane RBAC from the API's managed identity;
key-based auth is disabled (`disableLocalAuth: true`).
