# GreenBasket Integration Test Report

API and database tests, sample data, MongoDB and Node.js backend.

**Result: 35 of 35 passed**

| # | Test | Expected status | Actual status | Message shown | Result |
|---|---|---|---|---|---|
| 1 | Register user | 201 | 201 |  | Pass |
| 2 | Register same email again | 409 | 409 | This already exists (email or review) | Pass |
| 3 | Register with empty form | 400 | 400 | Password needs at least 6 characters | Pass |
| 4 | Invalid email format | 400 | 400 | User validation failed: email: Path `email` is invalid (bad). | Pass |
| 5 | Wrong password | 401 | 401 | Invalid email or password | Pass |
| 6 | Admin login | 200 | 200 |  | Pass |
| 7 | API call without login | 401 | 401 | Please log in | Pass |
| 8 | User opens admin API | 403 | 403 | Admin access only | Pass |
| 9 | Add product | 201 | 201 |  | Pass |
| 10 | Add product with missing fields | 400 | 400 | Product validation failed: category: Path `category` is required., price: Path `price` is required., stock: Path `stock` is required. | Pass |
| 11 | Update product | 200 | 200 |  | Pass |
| 12 | Search catalogue | 200 | 200 |  | Pass |
| 13 | Product details | 200 | 200 |  | Pass |
| 14 | Invalid product ID | 400 | 400 | Cast to ObjectId failed for value "abc" (type string) at path "_id" for model "Product" | Pass |
| 15 | Order with empty cart | 400 | 400 | Your cart is empty | Pass |
| 16 | Add to cart | 200 | 200 |  | Pass |
| 17 | Quantity above stock | 400 | 400 | Insufficient stock: only 10 available | Pass |
| 18 | Negative quantity | 400 | 400 | Quantity must be a whole number, 1 or more | Pass |
| 19 | Remove from cart | 200 | 200 |  | Pass |
| 20 | Place COD order | 201 | 201 |  | Pass |
| 21 | Order history | 200 | 200 |  | Pass |
| 22 | Cancel order | 200 | 200 |  | Pass |
| 23 | Cancel same order again | 400 | 400 | This order cannot be cancelled | Pass |
| 24 | Update profile | 200 | 200 |  | Pass |
| 25 | Review before delivery | 400 | 400 | You can review a product after it is delivered | Pass |
| 26 | Skip order status | 400 | 400 | That status change is not allowed | Pass |
| 27 | Admin marks Confirmed | 200 | 200 |  | Pass |
| 28 | Admin marks Shipped | 200 | 200 |  | Pass |
| 29 | Admin marks Delivered | 200 | 200 |  | Pass |
| 30 | Review delivered product | 201 | 201 |  | Pass |
| 31 | Request return | 200 | 200 |  | Pass |
| 32 | Admin approves return | 200 | 200 |  | Pass |
| 33 | View inventory | 200 | 200 |  | Pass |
| 34 | Remove product | 200 | 200 |  | Pass |
| 35 | Removed product hidden from user | 404 | 404 | Product not found | Pass |
