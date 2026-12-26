# Integration test sheet

| ID | Test | Expected | Actual | Pass/Fail |
|---|---|---|---|---|
| U01 | Register with valid details | Account in users | | |
| U02 | Register existing email | Error shown | | |
| U03 | Wrong password | Invalid email or password | | |
| U04 | Search, filter, sort | Matching products | | |
| U05 | Add to cart, change, remove | carts updated | | |
| U06 | Place COD order | orders saved, stock reduced | | |
| U07 | Cancel a Placed order | Cancelled, stock restored | | |
| U08 | Update profile | users updated | | |
| U09 | Review delivered product | reviews saved | | |
| U10 | Return delivered order | Return requested | | |
| A01 | Admin login | Dashboard opens | | |
| A02 | Add, edit product | products updated | | |
| A03 | Delete product | active = false, hidden in shop | | |
| A04 | Change order status | orders updated | | |
| A05 | Approve return | Returned, stock restored | | |
| E01 | Empty or invalid form | Validation message | | |
| E02 | Order quantity above stock | Insufficient stock | | |
| E03 | Open /admin as normal user | Access denied | | |
| E04 | Call API without token | 401 | | |
| E05 | Invalid product ID | 400 message | | |
| E06 | Stop backend, reload page | Cannot reach the server | | |
| E07 | Stop MongoDB, start backend | Connection failed message | | |
