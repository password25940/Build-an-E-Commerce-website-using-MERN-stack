# GreenBasket (MERN e-commerce)
User: register/login, catalogue with search/filter/sort, product details, cart, Cash on Delivery checkout, order history, cancel, return request, profile, reviews.
Admin: dashboard, add/edit/delete products, inventory, order status, return approval.

## Run (Node 18.11+ and MongoDB needed)
Terminal 1:

    cd server
    npm install
    # copy .env.example to .env and edit the values
    npm run seed
    npm run dev

Terminal 2:

    cd client
    npm install
    # copy .env.example to .env
    npm run dev

Open http://localhost:5173. Log in as admin with ADMIN_EMAIL / ADMIN_PASSWORD from server/.env.

## Upload to GitHub
Create an empty repository, then in this folder:

    git init
    git add .
    git commit -m "MERN e-commerce project"
    git branch -M main
    git remote add origin https://github.com/password25940/E-Commerce-MERN.git
    git push -u origin main

## Demo video
Press Windows + Alt + R to record. Show: register, search, add to cart, place order, the order and reduced stock in MongoDB Compass, admin login, add/edit/delete product, mark the order Confirmed > Shipped > Delivered, user review and return, admin approval.
Hide passwords and .env. Share on Google Drive as "Anyone with the link: Viewer".
