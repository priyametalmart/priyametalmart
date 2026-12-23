# Priya Metal Mart: Shop Manual

Everything about the shop is managed in **Shopify**: on a computer at **admin.shopify.com**, or with the
**Shopify app** on your phone (Play Store / App Store). You never need to touch the website itself.

## 1. How the shop works (2-minute read)

- **Shopify is the shop's back office.** Products, prices, stock, photos, orders and payments all live there.
- **The website is the shop window.** It copies everything from Shopify automatically.
- **Prices and stock are always checked live.** If you change a price or stock, the website shows it within
  about a minute, and the customer's cart is re-checked before payment. Nobody can buy at an old price or buy more than
  you have.
- **Payment happens on Shopify's secure checkout page,** not on the website. The money goes through Razorpay to
  your bank. Orders appear in Shopify under **Orders**, and Shopify emails you about each one.

### How fast your changes appear on the website

| What you change | When the website shows it |
| --- | --- |
| Price, MRP, stock, sold out, hiding a product | Within about a minute |
| New product, photos, title, description, sizes, categories | About 3 minutes |
| Home banners, contact details, policies | Within 1 hour |

**Always click Save.** Nothing changes until you do.

### Do not change these (they would break links or the website)

- A product's or collection's **URL handle** (under "Search engine listing"). Changing it changes the page address.
- The **Headless** sales channel. Every product must stay published to **Priya Metal Mart Headless**.
- The **Best Sellers** collection's name, and the **Home banner** and **Site settings** entries under
  Content > Metaobjects. You can edit what's inside them, but don't delete them.
- The Gmail account **priyametalmart123@gmail.com**. It controls the website hosting and the developer access.
  Keep its password safe and don't delete it.

---

## 2. Before you start selling (one time)

Do these in order. Until step 1 is done, the checkout asks for a password and nobody can buy.

1. **Choose a plan.** Accept the store transfer email, then pick a plan. Basic is enough for this shop.
2. **Store details.** **Settings > General > Store details.** Add the shop address, phone and email.
   Automated policies and the checkout use these.
3. **Payments (Razorpay).** Shopify's own payments aren't available in India, so use Razorpay.
   - Create a Razorpay account at razorpay.com and finish KYC (PAN, GST, bank account). Wait until it says activated.
   - In Shopify: **Settings > Payments**. Under **More ways to pay**, click **+ Method**, then **Search by provider**.
     Search **01 Cards, UPI, NB, Wallets by Razorpay**, select it, click **Install**, then **Install** again.
   - Click **I am an existing user**, then **Login** with your Razorpay account, and click **Activate**.
   - Customers then see **Razorpay Secure (UPI, Card, Int'l Card, Apple Pay)** at checkout.
4. **Cash on Delivery (optional).** **Settings > Payments**, in the payment providers section, choose
   **Cash on Delivery (COD)**, add any instructions, and activate it.
5. **Shipping.** **Settings > Shipping and delivery**, then click the shipping profile. There is one rate now,
   ₹379 named "मानक" (Hindi for "Standard"). Click the **⋯** next to it, then **Edit shipping option**. Change
   **Name** (for example "Standard delivery") and **Price**. For free shipping on big orders, tick
   **Offer free shipping** and enter the minimum order amount. Click **Done**, then **Save**.
6. **Taxes (GST).** **Settings > Taxes and duties > India.** Shopify fills in default GST rates (prices are entered
   including tax). Check them with your accountant. Shopify does not make GST invoices: if you need them, install a
   GST invoice app from the Shopify App Store.
7. **Policies.** **Settings > Policies**, section **Written policies**. Open **Return and refund policy**,
   **Shipping policy** and **Terms of service** one by one, turn on **Use automated policy**, read it, and click
   **Save**. These are templates, not legal advice.
8. **Contact details on the website.** See section 6.
9. **Stock counts.** See section 4. Without them, the website lets people buy any quantity.
10. **Test order.** **Settings > Payments**, open the Razorpay method, turn on **Test mode**, click **Save**. Buy
    one product on the website and pay with UPI ID `success@razorpay`. Check the order appears under **Orders**.
    Then turn **Test mode** off and click **Save**. **Real customers can't pay while Test mode is on.**

---

## 3. Products

Left menu: **Products**.

### Find a product
Type in the search box at the top of the Products list. To see a group, search by tag, for example
`tag:sizes-pending`.

### Add a new product
1. **Products > Add product.**
2. **Title:** the product name customers see.
3. **Description:** what it is, size, weight, material, how to use and care for it.
4. **Media:** drag in photos. The **first photo is the main one**. Square photos on a plain background look best.
5. **Price:** your selling price. **Compare-at price:** the MRP. The website shows the MRP crossed out and the
   "% off" automatically. Leave it empty if there's no discount.
6. **Inventory:** tick **Track quantity** and enter how many you have (see section 4).
7. **Status** (right side): **Active**.
8. **Publishing / Sales channels** (right side): make sure **Priya Metal Mart Headless** is ticked.
9. **Collections** (right side): add it to its category, for example "Dosa Tawas".
10. Click **Save**. It appears on the website in about 3 minutes.

### Change a product
**Products**, click the product, change what you need, click **Save**.

- **Price or MRP:** edit **Price** / **Compare-at price**. If the product has sizes, change the price on each size (below).
- **Photos:** drag new photos into **Media**. Drag photos to reorder them (first = main). To remove one, click the
  photo, then the delete (bin) option.
- **Category:** in **Collections** on the right, add or remove categories.

### Sizes (variants)
1. Open the product. Click **Add options like size or color** (or the **+** if it already has sizes).
2. Option name: **Size**. Add each value, for example `8 inch`, `10 inch`, `12 inch`. Click the tick to save the option.
3. Click **Save**. Each size now appears in the **Variants** list.
4. Click each size to set its own **Price**, **Compare-at price** and stock, then **Save**.

Customers see a size picker on the website. Products tagged `sizes-pending` came from the old site with only the
lowest price: please add their sizes. **To remove a size:** open the size from the Variants list and delete it,
then **Save**.

### Hide, archive or delete
| You want | Do this | Website |
| --- | --- | --- |
| Hide it for now | Set **Status** to **Draft** and **Save** | Disappears within about a minute, carts drop it with a message |
| Stop selling it but keep it | **More actions > Archive product** | Same as hidden |
| Remove it forever | **More actions > Delete product**, confirm | Same as hidden. **Deleting can't be undone.** Archive instead if you might sell it again |

### Products we need you to review
- `sizes-pending` (75 products): add each size with its price.
- `check-mrp` (2 products): the MRP looks wrong, please check it.
- `mrp-missing` (3 products): no MRP yet.

When done, remove the tag from the product and **Save**.

---

## 4. Stock (inventory)

**Track quantity makes the website safe:** it shows "Only 3 left", stops customers ordering more than you have, and
shows "Sold out" at 0. If Track quantity is off, Shopify treats the product as unlimited.

**Right now only 45 of the 407 products have Track quantity on.** The other 362 can be ordered in any quantity,
even if you have none. Please go through them before you start selling: in **Products > Inventory**, rows that say
**Inventory not tracked** need it turned on.

### Turn on stock tracking for a product
Open the product. In **Inventory**, tick **Track quantity** and enter the quantity. Leave
**Sell when out of stock** **off** (otherwise people can order things you don't have). Click **Save**.

### Change stock counts
**Products > Inventory.** Click the number in the **Available** column.
- **Set to:** the exact count (after you count the shelf).
- **Adjust by:** add or remove (for example +10 for new stock, −1 for a damaged piece). Pick a reason.

Click the tick, then **Save** at the top. **Changes aren't kept until you click Save.**

Shopify reduces stock automatically when someone buys, and adds it back if you cancel or refund with
**Restock** ticked.

### What happens when two people want the last one
Adding to cart doesn't reserve anything (true for every Shopify shop). The first person to pay gets it. The other
person's cart tells them it sold out before they pay, or Shopify's checkout tells them. Nobody is charged for
something you don't have, as long as Track quantity is on.

---

## 5. Categories (collections) and the home page

Left menu: **Products > Collections**. Each collection is a category in the website menu.

- **Add products to a category:** open the collection, **Add products** (or **Browse**), tick products, **Add**, **Save**.
  You can also do it from a product's page under **Collections**.
- **Remove a product from a category:** open the product, in **Collections** click the **x** next to it, **Save**.
- **Change the order of products:** open the collection, change **Sort** (for example **Best selling**), or choose
  **Manually** and drag products. **Save**.
- **New category:** **Add collection**, give it a title, add products, **Save**. It appears in the website menu
  (after the existing ones, A to Z) within about 3 minutes.
- **Best sellers on the home page:** the first 4 in-stock products of the **Best Sellers** collection. Add, remove or
  reorder products there.
- **Popular products on the home page:** automatic, from what actually sells the most.

### Home page banners
**Content > Metaobjects > Home banner.**
- **hero:** the big banner at the top: heading, text, button label, the collection the button opens, and the image.
- **Promo cards:** the two cards below it. Each links to the collection you choose. To add one, click **Add entry**,
  set **Placement** to "Promo card" and choose a collection. **Position** sets the order (lower first).

---

## 6. Contact details, policies and pages

- **Phone, WhatsApp, email, address, return period:** **Content > Metaobjects > Site settings > main.** They
  appear in the footer, the Contact page and the home page. Empty fields are hidden.
- **Policies:** **Settings > Policies.** They appear on the website automatically.
- **About us, FAQ and delivery pages:** ask the developer to change their text.

---

## 7. Orders: from "new order" to delivered

Shopify emails you for every order, and the Shopify app can send a phone notification.

1. **New order.** **Orders**, click the order. You see the items, the customer's address and phone, and whether it's
   **Paid** (Razorpay) or **Payment pending** (Cash on Delivery).
2. **Pack and ship** with your courier.
3. **Fulfill:** in the order, click **Fulfill item(s)**, enter the **tracking number** and choose the **shipping
   carrier**. Keep **Send shipment details to your customer now** ticked. Click **Fulfill items**. The customer gets
   an email with the tracking link.
4. **Cash on Delivery:** when the courier pays you, open the order, click **Collect payment > Mark as paid**.

### Cancel an order
Open the order, **More actions > Cancel order**. Choose the refund (original payment method), a reason, keep
**Restock inventory** and **Send a notification to the customer** ticked, and click **Cancel order**. You can't
cancel an order that's partly shipped: refund it instead.

### Refund an order (full or part)
Open the order, click **Refund**. Set the quantity of each item to refund, keep **Restock items** ticked if the
items come back to your shelf, add shipping if you're refunding it, then click **Refund**.
**A refund can't be undone**, so check the amount. The money goes back through Razorpay.

### Returns
If the customer sends items back, open the order and click **Return**, choose the items and a reason, and create the
return. When they arrive, refund the order (above).

---

## 8. Discounts and offers

**MRP discount on a product:** set its **Compare-at price** (section 3). The website shows the crossed-out MRP and
"% off".

**Discount code** (for example `DIWALI10`):
1. **Discounts > Create discount**, choose **Amount off products** (or **Amount off order** for the whole cart).
2. **Method: Discount code.** Type the code.
3. **Discount value:** **Percentage** or **Fixed amount**.
4. Optional: limit it to products or collections, a minimum purchase, one use per customer, or start and end dates.
5. **Save.**

Customers type the code on Shopify's checkout page, in the **Discount code** box.

**Automatic discount** (no code needed): the same steps, but **Method: Automatic discount** and a title. It is applied
at checkout. The product pages keep showing the MRP discount only.

---

## 9. Getting help

- **Shopify's built-in AI assistant (Sidekick):** the sparkle icon in the Shopify admin. You can ask it things like
  "show me products with no stock" or "how do I refund an order".
- **AI agents and developers:** an AI agent (such as Claude or Codex) can manage products for you through
  Shopify's official tools, once you give it access to your store as a staff member or collaborator. Never share
  your password; give access through **Settings > Users** instead.
- **The developer:** for anything about the website's design or the About and FAQ pages.
