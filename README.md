# BTS.id — Product Management App

Frontend recruitment test (BTS.id) built with **React (Vite) + TailwindCSS + React Router v6 + Axios**.

Features: JWT Authentication, Product list (search + pagination), and Add Product. It consumes the
[Platzi Fake Store API](https://api.escuelajs.co/api/v1).

---

## Tech Stack

- **React 18** with **Vite** (not CRA)
- **TailwindCSS** for styling
- **React Router v6** for routing
- **Axios** — centralized instance with request/response interceptors (auth token + auto token refresh)
- **State management**: React Context API + `useReducer` for auth, custom hooks (`useProducts`, `useProductForm`, `useDebounce`) for product state

## Project Structure

```
src/
  api/
    axiosClient.js        # axios instance + interceptors (attach token, 401 refresh + retry, forced logout)
    productService.js     # all /products + /categories calls (server-side filter params)
    authService.js        # login, getProfile, refreshToken
    fileService.js        # multipart image upload -> POST /files/upload
  components/
    common/
      Button.jsx
      Input.jsx
      Modal.jsx
      Notification.jsx    # reusable toast (sukses/error/info)
      Spinner.jsx
      Pagination.jsx
    layout/
      Navbar.jsx          # shared nav, auth-aware Login/Logout
    products/
      ProductCard.jsx
      ProductList.jsx
      ProductFilters.jsx  # search + category + price range + active-filter chips
      ProductForm.jsx
  context/
    AuthContext.jsx            # useReducer auth state (user, tokens, isAuthenticated)
    NotificationContext.jsx    # global toast provider + useNotify()/useToasts()
  hooks/
    useAuth.js
    useProducts.js
    useProductForm.js
    useDebounce.js
  pages/
    LoginPage.jsx
    ProductsPage.jsx
    AddProductPage.jsx
  routes/
    ProtectedRoute.jsx     # client-side guard -> redirect to /login
    AppRoutes.jsx
  utils/
    errorMessage.js        # maps 401/403/400/network to friendly messages
  App.jsx
  main.jsx
```

## Features Implemented

### 1. Authentication (JWT)
- Login form with **username** + **password** fields and inline (non-`alert`) validation.
- On success: stores `access_token` & `refresh_token` in `localStorage`, fetches `GET /auth/profile`
  for the user, and redirects to the products page. State persists across page refresh.
- **Auto token refresh**: the Axios response interceptor catches a `401`, calls `/auth/refresh-token`
  once (queuing concurrent requests), then retries the original request. If refresh fails it forces
  logout and redirects to `/login`.
- Logout clears tokens from `localStorage` and resets the `AuthContext`.
- `ProtectedRoute` wraps `/add-product` and redirects unauthenticated users to `/login`.

### 2. Product List
- Fetches `GET /products?offset=X&limit=Y` and displays a responsive card grid.
- Each `ProductCard` shows `images[0]`, `title`, formatted `price`, and `category.name`, with a hover state.
- **Server-side filtering** (in `ProductFilters`):
  - Title search (partial match) with a ~400ms debounce (`useDebounce`).
  - Category dropdown (from `GET /categories`, sent as `categoryId`).
  - Price range inputs (`price_min` / `price_max`) with `min <= max` validation.
  - Active-filter chips with per-filter "×" and a "Clear all filters" button.
- **Pagination** (prev / next + page numbers) driven by `offset` & `limit`, and it preserves the active
  filters when changing pages.
- Loading (`Spinner`) and empty states included.

### 3. Add Product
- Only accessible when logged in (via `ProtectedRoute`).
- Fields: `title`, `price`, `description`, `categoryId`, `images` with client-side validation.
- **Real image upload**: images are picked via a file input (`accept="image/*"`, multiple) with live
  thumbnails (`URL.createObjectURL`). On submit, each file is uploaded to `POST /files/upload`
  (multipart/form-data) and the returned `location` URLs are sent as the product's `images` array.
  A distinct `isUploading` loading state covers the upload; failed uploads show a specific error and
  abort the product POST. If no image is chosen, the default placeholder is used.
- Sends `POST /products` with body `{ title, price, description, categoryId, images: string[] }`.
- On success: success toast + the new product is **added into the local list state directly from the
  API response** (no full-list re-fetch). On failure: a clear, differentiating error toast.

## Credentials (Test)

| Field | Value |
|-------|-------|
| Username (mapped to `email`) | `john@mail.com` |
| Password | `changeme` |

> The recruitment guide labels the login form field **"username"**, but the Platzi Fake Store API
> `/auth/login` expects the field to be named **`email`**. The UI keeps the label **"username"** and it
> is mapped to `email` on submit — see the comment in `src/pages/LoginPage.jsx` and `src/api/authService.js`.

## Run Locally (npm)

```bash
# 1. install dependencies
npm install

# 2. start dev server
npm run dev
# open http://localhost:5173

# 3. production build
npm run build
npm run preview
```

## Run via Docker

Requires Docker + Docker Compose.

```bash
docker compose up --build
# then open http://localhost:3000
```

The `Dockerfile` is multi-stage: it builds the app with `node:20-alpine`, then serves the static build
with `nginx:alpine`. `nginx.conf` handles client-side routing (`try_files ... /index.html`).

To stop: `docker compose down`.

## Assumptions / Notes

- **Auth endpoint mapping**: the form field shown as "username" is mapped to `email` in the API request
  (see above). No local/mock fallback is used — login hits the real `/auth/login`.
- **Server-side search/filter**: the API provides query params for `title`, `price`, `price_min`,
  `price_max`, `categoryId`, `limit`, `offset`, so all filtering is done on the server; only the title
  input is debounced. `getProducts(params)` skips empty/undefined keys so bad query params are never sent.
- **Image upload**: `POST /files/upload` returns a `location` URL used directly as a product image.
  The API docs don't state a file-size limit, so a client-side guard warns on files larger than 5MB
  (a clear toast, not a crash). Uploads are attempted one file at a time; if any upload fails the whole
  create is aborted with a specific "Gagal mengupload gambar" message.
- **Total count**: `/products` does not return a total count, so the number of pages is estimated from
  whether the last page returned a full set of items.
- **Token validity**: the API docs note `access_token` is valid longer than `refresh_token`; the refresh
  flow is wired into the Axios interceptor regardless, as a best practice.
- **CORS**: the Platzi Fake Store API allows browser requests, so no proxy is needed locally.
