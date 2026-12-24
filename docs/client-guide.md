# Priya Metal Mart: Shop Manual

Everything about the shop is managed in **Shopify**: on a computer at **admin.shopify.com**, or with the
**Shopify app** on your phone (Play Store / App Store). Log in with your **shop owner Gmail** (the one Shopify's transfer email went to).
You never need to touch the website itself.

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
- Your two Gmail accounts: the **shop owner Gmail** owns the Shopify shop, and **priyametalmart123@gmail.com** owns the
  website hosting and the code. Keep both passwords safe and don't delete either.

---

## 2. Before you start selling (one time)

Do these in order. Until step 1 is done, the checkout asks for a password and nobody can buy.

1. **Choose a plan.** Basic is enough for this shop.
2. **Store details.** **Settings > General > Store contact details.** Add the shop address, phone and email.
   Automated policies and the checkout use these.
3. **Policies.** **Settings > Policies**, section **Written policies**. Open the return, shipping and terms of service
   policies one by one, turn on **Use automated policy**, read it, and click **Save**. These are templates, not legal
   advice.
4. **Contact details on the website.** See section 6.
5. **Payments (Razorpay).** Shopify's own payments aren't available in India, so use Razorpay. Razorpay reviews
   your website before you can connect it, so do steps 3 and 4 first.
   - Sign up at razorpay.com and submit your KYC. Razorpay tells you by WhatsApp, SMS and email when you can take
     payments. This can take a few days.
   - In Shopify (logged in as the owner): **Settings > Payments**. Under **More ways to pay**, click **+ Method**, then
     **Search by provider**. Search **01 Cards, UPI, NB, Wallets by Razorpay**, select it, click **Install**, then
     **Install** again.
   - Click **I am an existing user**, then **Login** with your Razorpay account, and click **Activate**.
   - Customers then see **Razorpay Secure (UPI, Card, Int'l Card, Apple Pay)** at checkout.
6. **Cash on Delivery (optional).** **Settings > Payments**, in the **Payment providers** section, choose
   **Cash on Delivery (COD)**, add payment instructions, and activate it.
7. **Shipping.** **Settings > Shipping and delivery**, then click the shipping profile. There is one rate now,
   ₹379 named "मानक" (Hindi for "Standard"). Click the **⋯** next to it, then **Edit shipping option**. Change
   **Name** (for example "Standard delivery") and **Price**. For free shipping on big orders, tick
   **Offer free shipping** and enter the minimum order amount. Click **Done**, then **Save**.
8. **Taxes (GST).** **Settings > Taxes and duties > India.** Shopify fills in default GST rates. Check them with your
   accountant. Shopify does not make GST-compliant invoices: if you need them, install a GST invoice app from the
   Shopify App Store.
9. **Stock counts.** See section 4. Without them, the website lets people buy any quantity.
10. **Categories.** 73 products are in no category, so they only show under "All products" and in search.
    The list is in the Appendix at the end of this manual; section 5 shows how to add a product to a category.
11. **Test order.** **Settings > Payments**, under **More ways to pay** open the Razorpay method, turn on **Test mode**,
    click **Save**. Buy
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
**Products > Inventory.** Click the number in the **Available** column, then choose in the drop-down:
- **Set to:** the exact count (after you count the shelf).
- **Adjust by:** add or remove (for example +10 for new stock, −1 for a damaged piece).

You can add a reason (for example **Received** or **Damaged**).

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

**Right now 73 products are in no category.** They are listed at the end of this manual (Appendix). Open each one,
and under **Collections** pick its category, then **Save**.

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
3. **Fulfill:** in the order, click **Mark as fulfilled**, enter the **Tracking number** and choose the **Shipping
   carrier**. Keep **Notify customer** on. Click **Mark as fulfilled**. The customer gets an email with the tracking
   link.
4. **Cash on Delivery:** when the courier pays you, open the order, click **Collect payment > Mark as paid**.

### Cancel an order
Open the order, **More actions > Cancel order**. Under **Refund payment** choose **Original payment method**, pick a
reason, keep **Restock inventory** and **Send a notification to the customer** ticked, and click **Cancel order**.
An order that's partly shipped can't be cancelled: refund the items instead.

### Refund an order (full or part)
Open the order, click **Refund**. Set the quantity of each item to refund, keep **Restock items** ticked if the
items come back to your shelf, add shipping if you're refunding it, then click **Refund**.
**A refund can't be undone**, so check the amount. The money goes back through Razorpay.

### Returns
If the customer sends items back, open the order and click **Return**. Enter the quantity, choose a **Return reason**,
and click **Create return**. When the items arrive, refund them (above). Create the return first: a refund alone
doesn't record why.

---

## 8. Discounts and offers

**MRP discount on a product:** set its **Compare-at price** (section 3). The website shows the crossed-out MRP and
"% off".

**Discount code** (for example `DIWALI10`):
1. **Discounts > Create discount**, choose **Amount off products** (or **Amount off order** for the whole cart).
2. **Method: Discount code.** Type the code.
3. **Discount value:** **Percentage** or **Fixed amount**.
4. Optional: limit it to products or collections, set **Minimum requirements**, tick **Limit to one per customer**,
   or set start and end dates under **Schedule**.
5. **Save.**

Customers type the code on Shopify's checkout page, in the **Discount code** box.

**Automatic discount** (no code needed): the same steps, but **Method: Automatic discount** and a title. It is applied
at checkout. The product pages keep showing the MRP discount only.

---

## 9. Getting help

- **Shopify's built-in AI assistant (Sidekick):** the sparkle icon in the Shopify admin. You can ask it things like
  "show me products with no stock" or "how do I refund an order".
- **A developer helping you:** never share your password. A developer asks for **collaborator access** and you approve
  it in **Settings > Users**. (The Basic plan can't add staff users, but collaborators are allowed.)
- **The developer:** for anything about the website's design or the About and FAQ pages.

---

## Appendix: the 73 products with no category (24 Dec 2026)

1. 15-in-1 Stainless Steel Kitchen Press: Sev Sancha, Chakli Maker, Hand Press for Snacks and Cookies, Portable with Heavy-Duty Handle
2. 5 Feet Karuvelam Wood Ulakkai | Heavy Iron Ring Wooden Rice Stamper
3. Aluminium (Indolium)Kitchen Dough Press / Murukku Maker with 5 Different Jalies
4. Ammikkalu, Traditional Hand Grinder, Grindstone (Grey, Length - 10 Inch, Width 6 Inch) (Medium Size) ( Assorted Design & Weight )
5. Ammikkalu, Traditional Hand Grinder, Grindstone (Grey, Length - 11 Inch, Width 7 Inch) (Medium Size) ( Assorted Design & Weight )
6. Ammikkalu, Traditional Hand Grinder, Grindstone (Grey, Length - 12 Inch, Width 8 Inch) (Medium Size) ( Assorted Design & Weight )
7. Ammikkalu, Traditional Hand Grinder, Grindstone (Grey, Length - 15 Inch, Width 9 Inch) (Large Size)
8. Authentic Iron Coconut Scraper / Chirava / Thengai Thuruvi Heavy Weight for Kitchen
9. Big Size Cage Trap for Cat Rat- Two Door / Space Model ( Medium Size )(To Relocate)
10. Cast Iron Manual Puri maker, Roti press, Pathiri press machine made with stainless steel inner surface
11. Coconut Breaker / Coconut Remover / Coconut Opener - Iron Tool for Removing Flesh from Shell (20 cm Length, 300 g Weight)
12. Coconut Knife Heavy Duty - Spring Steel Knife - Coconut Cutting Knife - Koduval - Big Knife - Multipurpose - Vettukathi Kerala - 10 inch Straight Blade
13. Coconut Tool / Coconut Eyes Maker / Iron Tool for making Coconut Face / Holes from Shell
14. Combination Plier for Domestic Use – Lightweight Model with Cutting Edge, Rust-Resistant, Ideal for Home Repairs, DIY & Daily Household Tasks ( Assorted Design & Color )
15. Cotton Double Layered Washable, Reusable and Hand Stitched Imarti Jalebi Cloth / Jangiri Maker with Hole for Professionals (Off White)
16. Curved Pruning Saw Heavy Duty Suitable for Trimming Tree | Branches | Grass Cutting With Sturdy Plastic Handle
17. Fish Scale Remover Plastic Handle (Pack of 2)| Fish Scale Scrapper | Cleaning Tools
18. Foldable Wooden Pallanguzhi (Book Shape) – Includes 70 Cowrie Shells | Traditional Indian Mancala Game
19. Galvanized Iron Measuring Cup (Irumbu Padi) for Measuring Rice, Grains, Peanuts, and Puffed Rice – Ideal for Shops and Homes
20. Galvanized Iron Rotating Model Coconut Scraper | Chirava Coconut Scraper | Thengai Thuruvi Light Weight for Kitchen
21. Handmade Galvanized Iron MURUKKU / CHAKLI / JANTHIKULU / SEV SANCHA / IDIYAPPAM / GANTHIYA Maker with 3 Holes
22. Handmade Galvanized Iron MURUKKU / CHAKLI / JANTHIKULU / SEV SANCHA / IDIYAPPAM / GANTHIYA Maker with 4 Different Plates
23. Handmade Galvanized Iron MURUKKU / CHAKLI / JANTHIKULU / SEV SANCHA / IDIYAPPAM / GANTHIYA Maker with 5 Holes
24. Handmade Galvanized Iron Omam Kundam / Havan Kund – 12x12 Inch with Detachable Legs & Side Handles
25. Handmade Iron Funnel for Oil Filling or Pouring Powder
26. Handmade Iron Scissors for Flower Cutting – Pack of 2
27. Handmade Iron Tweezer Plucker Eyebrow, Upper Lips, Blackhead Removal, Facial Hair For Women & Men (Pack of 2)
28. Handmade Wooden Lemon Squeezer for Kitchen
29. Heavy-Duty Combination Plier for Electricians – Strong Grip, Sharp Cutting Blade, Anti-Rust Finish, Perfect for Electrical, Workshop & Industrial Use ( Assorted Design & Color )
30. Heavy-duty iron drainage cleaning plate with universal rod holder. Attach any stick or rod and easily clean drains, ditches, and pits.
31. Idiyappam, Sev Sancha Maker, Wooden Kitchen Press with Aluminum Clad Interior and Brass Bottom Sheet
32. Iron Meat Hook, Meat Hanging Hook, Mutton | Chicken | Multi Use Hook for Non-Veg Shops / Butchers Shop, and Home
33. Iron Rod / Irumbu Kambi / Black Color / 9 Inch (1 pair)
34. Iron Rotating Model Coconut Scraper | Chirava Coconut Scraper | Thengai Thuruvi Heavy Weight for Kitchen
35. Iron Trishul Soolam for Protection and Worship / Deity God Trisulam ( 40 cm Approximately )
36. Karungali Copper malai 6mm| Unpolished Natural Color| Malai |Original Karungali malai-6mm | 54 Beads |Ebony Blackwood with Copper |Spiritual Accessories
37. Machine-Made Galvanized Iron Murukku / Chakli / Janthikulu / Sev Sancha / Idiyappam / Ganthiya Maker – Seamless No-Rivet Design (5 Holes)
38. Multipurpose, Rust Proof, Leak Proof, Galvanized Iron Bucket
39. Natural Unpolished Karungali Bracelets Original | Karungali Kattai Bracelet 8mm - Natural Black Ebony Wood 8mm Bead Size Natural Black 1 Piece
40. Non-Stick Achappam Maker | Rose Cookie Murukku Achu Mould with Handle – Easy Frying Tool for Traditional Snacks
41. Premium Teakwood Pallanguzhi – Book Model | Traditional Wooden Board Game with 70 Cowrie Shells
42. Rocket German Stainless Steel Rugged material for Kitchen & Office (Pack of 2)
43. Sack Packing / Bags Stitching Needles / Metal Straight Tip Gunny Bags / Sacks Sewing / Packing Needles (Pack of 4)
44. Sacred Traditional Iron Trishul for Divine Worship & Ritual Offerings (Approx. 5 Ft Length)
45. Snake Catching Hook - Manual Method to Kill Snake in agricultural place
46. Stainless Steel - Meat Hook, Meat Hanging Hook, Mutton | Chicken | Multi Use Hook for Non-Veg Shops / Butchers Shop, and Home
47. Stainless Steel Coconut Cutting Tool / Coconut Knife
48. Stainless Steel Coconut Flesh Removing Tool / Naariyal Remover
49. Stainless Steel Coconut Scraper for Kitchen, Vacuum Base, Rotatable Handle, Manual Operation, Silver
50. Stainless Steel Hair Detangle Rod / மயிர்கோதி
51. Stainless Steel Kitchen Press /Noodles / Murukku / nool puttu / bhujia Chakli Maker / Idiyappam Press (Multipurpose)
52. Stainless Steel Lemon Squeezer with Bottle Opener | Heavy-Duty Rust-Resistant Citrus Press | Kitchen & Bar Tool
53. Stainless Steel Sev Sancha Machine for Idiyappam, Noolputtu, Sevaiya, and Bhujia Making
54. Stainless Steel Sev Sancha Machine for Idiyappam, Noolputtu, Sevaiya, and Bhujia Making (Handle Type)
55. Stainless Steel Vadai Kambi / Murukku Kambi for Hotel / Restaurant / Home
56. Traditional Dhayam Kattai | Pachisi | Iron Dice | Thayam Chausar | Pachikalu | Pakatai | Dalagalu Chakka | Phasa | Chaupar for Snake and Ladder, Ludo and Board Games (5 to 7 cm, 100 g, 1 Pair)
57. Traditional Fish Aruvamanai / Meen Kathipeeta – Heavy Steel Blade with Solid Wooden Base | Fish & Meat Cutting Tool | Handmade
58. Traditional Galvanized Iron Murukku Maker with 5 Plates – No Rivet, Leakproof Design ( Weight - 600 gm )
59. Traditional Handmade Iron Bill Hook / Vettukathi / Aruvaal / Coconut Cutting tool, Medium Size (35 cm Length, 470 g weight)( Assorted Design )
60. Traditional Handmade Iron Bill Hook / Vettukathi / Aruvaal / Coconut Cutting tool, Small Size (30 cm Length, 400 g weight)(Assorted Design)
61. Traditional Long-Length Iron Trishul for Divine Offering and Worship ( 5 Feet Length Approximately)
62. Traditional Long-Length Iron Trishul for Divine Offering and Worship ( Big Size ) ( Assorted Design )
63. Traditional Teak Wood Crafle Stick – 45cm Long | Heavy Duty Wooden Stick for Saree Rolling / Cloth Folding (250g Approx.)
64. Traditional Wooden Kitchen Press, Idiyappam, Sev Sancha Maker with Brass Bottom Sheet
65. Traditional Wooden Kitchen Press, Idiyappam, Sev Sancha Maker with Brass Bottom Sheet ( Assorted Design )
66. Traditional Wooden Kitchen Press, Idiyappam, Sev Sancha Maker with Stainless Steel Bottom Sheet
67. Traditional Wooden Murukku Maker with 4 Interchangeable Iron Plates – Handcrafted Chakli Press
68. Traditionally Handcrafted Wooden Butter Milk Maker, Mixer & Hand Blender Kitchen Tool
69. Wooden Mica Chakla (10 Inch) with Wooden Belan ( Assorted Design ) – Rolling Board & Pin Combo Set for Chapati / Poori
70. Wooden Rice Stamper / Arisi Ulakkai / Chaval Musal / Akki Pestal / உலக்கை – 60 Inches (5 Feet) – Premium Model with Brass Rings on Both Sides
71. Wooden Rice Stamper / Arusi Ulakkai / Chaval Musal / Akki Pestal / உலக்கை / 60 inches (5 Feet)
72. Wooden Slicing & Kitchen Chopping Board with Steel Hook for Hanging Fruits, Vegetables (Brown)
73. Wooden Stove Manual Portable Stove / Iron Steel Stove / Camping Stove / Outdoor Cooking Stove / Viragu Aduppu
