# Akdelon Solutions website

HR consultancy website with an admin panel.

- Frontend: React 18 + Vite (`frontend/`)
- Backend: core PHP 8.2 JSON APIs (`backend/`), MySQL 8

## Run locally

1. Copy `backend/config/config.example.php` to `backend/config/config.php` and fill in the database details, a new `APP_KEY` and the admin password.
2. Create the database, then run once: `php backend/database/setup.php`
3. Start the API from the `backend` folder: `php -S 127.0.0.1:8000`
4. Start the website from the `frontend` folder: `npm install` then `npm run dev` (it proxies `/api` and `/media` to PHP).

Admin panel: `/admin/login`

Uploaded images are stored in `backend/media` (not in git); the database stores only their paths.
