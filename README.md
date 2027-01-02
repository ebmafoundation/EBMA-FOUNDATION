# EBMA-Foundation

## Backend

From `server`, run `npm ci` and `npm start`. Set `PORT`, `MONGODB_URI`, `JWT_SECRET`, `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY` and `IMAGEKIT_URL_ENDPOINT` in `server/.env`.

Sign in with `POST /api/v1/admin/login` using `email` and `password`. Protected admin routes require an `authToken` cookie or an `Authorization: Bearer <token>` header.

| Method | Path | Fields |
| --- | --- | --- |
| POST | `/api/v1/admin/add-blog` | `blogTitel`, `blogContent`, `blogimage` (image) |
| PATCH | `/api/v1/admin/update-blog/:id` | Any of the blog fields |
| DELETE | `/api/v1/admin/delete-blog/:id` | None |
| POST | `/api/v1/admin/add-report` | `reportText`, `pdf` (PDF file) |
| PATCH | `/api/v1/admin/update-report/:id` | `reportText`, `pdf` or both |
| DELETE | `/api/v1/admin/delete-report/:id` | None |
| GET | `/api/v1/user/all-blog` | Public |
| GET | `/api/v1/user/all-report` | Public |

Use `multipart/form-data` for file uploads. Each request accepts one file up to 10 MiB. Text-only updates also accept JSON. Omitted fields keep their current values. Use the returned `data._id` for updates and deletes. Annual reports expose the uploaded file as `pdfUrl`.

### API rate limits

Every request under `/api` counts toward a shared limit of 120 requests per minute per client IP. CORS preflight requests are exempt. The following routes also have independent limits per IP over 15 minutes.

| Route | Limit |
| --- | --- |
| `POST /api/v1/admin/login` | 5 failed attempts |
| `GET /api/v1/user/add-subscribe` | 5 requests |
| `POST /api/v1/payment/createorder` | 10 requests |
| `POST /api/v1/payment/varifypayment` | 30 requests |

The middleware returns HTTP 429 with a JSON error and a `Retry-After` header in seconds. Adjust the limits in `server/src/middleware/rateLimit.middleware.js`. Counters are stored in memory per Node process and reset on restart. Use a shared store for consistent limits across multiple processes.

For direct connections, leave `TRUSTED_PROXIES` unset. Behind a reverse proxy, set it in `server/.env` to the comma-separated IP addresses or CIDR ranges of your trusted proxies so Express can identify individual clients. Ensure the proxy sets the forwarding headers correctly.

Run `npm test` from `server`. The rate limit tests run locally without MongoDB or live service credentials.
