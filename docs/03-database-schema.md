# Database Schema (MongoDB Atlas + Mongoose) – proposed

```mermaid
erDiagram
  USER ||--o{ SCAN : owns
  USER ||--o{ DAILY_USAGE : has
  SCAN ||--o| FEEDBACK : receives
```

## users
| Field | Type | Notes |
|---|---|---|
| _id | ObjectId | |
| name | string | required |
| email | string | unique, lowercase, indexed |
| passwordHash | string | bcrypt/argon2; never returned by the API |
| role | "user" \| "admin" | default `user` |
| settings | `{ theme, emailNotices }` | profile/settings page |
| createdAt, updatedAt | Date | |

## scans
| Field | Type | Notes |
|---|---|---|
| _id | ObjectId | |
| userId | ObjectId → users | indexed |
| title | string | optional label |
| imageRef | string | stored image URL/key (storage decided Phase 6) |
| imageMeta | `{ mimeType, sizeBytes, width, height }` | |
| prediction | `{ predictedGrade: 0–4, scores: number[5], topConfidence, isLowConfidence, status: "classified"\|"inconclusive" }` | only real model output |
| modelInfo | `{ name, version, threshold }` | traceability |
| notes | string | user-editable |
| createdAt, updatedAt | Date | index `{userId, createdAt:-1}` |

## feedback
| Field | Type | Notes |
|---|---|---|
| scanId | ObjectId → scans | unique |
| userId | ObjectId → users | |
| helpful | boolean | |
| comment | string | optional, length-limited |
| createdAt | Date | |

## daily_usage
| Field | Type | Notes |
|---|---|---|
| userId | ObjectId | |
| date | string `YYYY-MM-DD` (UTC) | |
| count | number | unique index `{userId, date}`; compared with `DAILY_PREDICTION_LIMIT` |

Privacy: no patient identifiers are collected; users are told to upload only de-identified images.
