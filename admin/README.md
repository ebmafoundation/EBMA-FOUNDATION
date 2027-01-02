# EBMA Foundation admin

This Vite app uses React Router, Zustand and Tailwind CSS. It supports existing admin accounts, blogs, PDF resources, subscribers and donor records.

## Local development

1. Keep `VITE_API_URL=http://localhost:5000` in `admin/.env`. The API client appends `/api/v1/admin`.
2. From the repository root, start the configured backend with `npm --prefix server run dev`. The server needs MongoDB, a JWT secret and ImageKit credentials for uploads.
3. Run `npm --prefix admin ci` after a fresh checkout. Start the UI with `npm --prefix admin run dev` and open the localhost URL printed by Vite. Keep the hostname consistent between the UI and API for cookies.
4. Sign in with an existing admin account. Registration is outside this UI.

## Routes and data

- `/login` sends credentials to `POST /login`. The server sets an HTTP-only cookie and the app checks `GET /session` before rendering protected pages. Sign-out calls `POST /logout`.
- `/blogs` loads drafts and published blogs from `GET /all-blog`. Uploads use `blogTitel`, `blogContent`, `blogState` and `blogimage`.
- `/resources` calls `GET /resources/all-blog` for `getAllReport`. Uploads use `reportTitel`, `reportText` and `pdf`.
- Files are required on creation. Editing without a replacement keeps the original. The maximum file size is 10 MB.
- `/subscribers` uses `GET /get-all-subscriber` to list subscribers. Search runs locally against names and email addresses.
- `/donors` uses `GET /get-all-doner` to list one row per payment, including uncompleted orders. Search by name, email, phone or payment ID and filter by payment status. PANs are masked until you select Show.

The admin stores cache each list in memory across page changes. Use Refresh to request new records. Signing out clears the caches.

All API paths above are relative to `/api/v1/admin`. The existing public blog and report URLs are unchanged.

## Checks and deployment

From the repository root run `npm --prefix admin test`, `npm --prefix admin run lint` and `npm --prefix admin run build`. The store test uses mocked API responses to check request methods, caching, refresh and logout.

Serve `admin/dist` over HTTPS with browser routes falling back to `index.html`. Set `VITE_API_URL` before building. On the server set `NODE_ENV=production`, `JWT_SECRET` and `ADMIN_ORIGIN` to match the admin UI's exact origin for cross-origin requests (for example `https://admin.example.org`, without a trailing slash). Keep the API and admin UI on the same site where possible so browsers accept the session cookie.
