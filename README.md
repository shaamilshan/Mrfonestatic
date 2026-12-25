
  # Corporate Single-Page Website

  This is a code bundle for Corporate Single-Page Website. The original project is available at https://www.figma.com/design/RffVeHAVr5ttsSLaFGF4cM/Corporate-Single-Page-Website.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
  
## Laptop shop (runs on this computer)

Needs MongoDB running locally.

    npm install
    npm run shop

- Shop: http://localhost:5173/#/offers
- Admin: http://localhost:5173/#/admin (password is `ADMIN_PASSWORD` in `.env`)

The first time, copy `.env.example` to `.env` and set `ADMIN_PASSWORD` and `SESSION_SECRET`.
Photos are saved in `server/uploads/`. Add the three Cloudinary values to `.env` and restart to use Cloudinary for new photos.
Going live needs the server hosted and `MONGODB_URI` pointing to an online database.
