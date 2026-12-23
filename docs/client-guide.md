# Managing the Priya Metal Mart website

Everything on the website is edited in **Shopify** (admin.shopify.com, or the Shopify app on your phone).
Changes appear on the website **within about an hour**, and you don't need to contact the developer.

## Before you start selling (one time)

Do these in order. Until step 1 is done, the checkout asks for a password and nobody can buy.

1. **Choose a plan.** Accept the store transfer email, then pick a plan. Basic is enough for this shop.
2. **Store address.** **Settings > General > Store details.** Add the shop address, phone and email.
   Automated policies and the checkout use these details.
3. **Payments (Razorpay).** Shopify Payments is not available in India, so use Razorpay.
   - Create a Razorpay account at razorpay.com and finish KYC (PAN, GST, bank account). Wait until it is activated.
   - In Shopify: **Settings > Payments**. Under **More ways to pay**, click **+ Method**, then **Search by provider**.
     Search **01 Cards, UPI, NB, Wallets by Razorpay**, select it and click **Install**, then **Install** again.
   - Click **I am an existing user**, then **Login** with your Razorpay account, and click **Activate**.
   - Customers then see **Razorpay Secure (UPI, Card, Int'l Card, Apple Pay)** at checkout.
4. **Shipping.** **Settings > Shipping and delivery**, then click the shipping profile. There is one rate now,
   ₹379 named "मानक". Click the **⋯** next to it, then **Edit shipping option**. Change **Name** (for example
   "Standard delivery") and **Price**. To give free shipping on big orders, tick **Offer free shipping** and
   enter the minimum order amount. Click **Done**, then **Save**.
5. **Taxes (GST).** **Settings > Taxes and duties > India.** Shopify fills in default GST rates, which are only a
   starting point. Check them with your accountant. Shopify does not make GST invoices, so install a GST invoice app
   from the Shopify App Store if you need them.
6. **Policies.** **Settings > Policies.** Only the privacy policy is written. Under **Written policies**, open
   **Return and refund policy**, **Shipping policy** and **Terms of service** one by one, turn on
   **Use automated policy**, read what it says, and click **Save**. These are templates, not legal advice.
7. **Contact details.** See "Contact details" below.
8. **Test order.** **Settings > Payments**, open the Razorpay method, turn on **Test mode**, click **Save**. Buy one
   product on the website and pay with UPI ID `success@razorpay`. Check the order appears under **Orders**.
   Then turn **Test mode** off again and click **Save**. **Real customers can't pay while Test mode is on.**

## Products

**Products** in the left menu.

- **Change a price:** open the product, then edit **Price**. **Compare-at price** is the MRP, which shows as the crossed-out price and the "% off" label.
- **Add sizes:** in **Variants**, choose **Add options like size or color**. Name it "Size" and add each size, then set a price for each one. Customers will see a size picker.
- **Photos:** drag new photos into **Media**. The first photo is the main one.
- **Description:** type it in **Description**.
- **Stock:** turn on **Track quantity** and enter how many you have. At 0, the website shows "Sold out".
- **Hide a product:** set **Status** to **Draft**.
- **Add a new product:** click **Add product**. Under **Publishing**, make sure **Priya Metal Mart Headless** is ticked, and add it to a collection.

Products we need you to review have tags. Search by tag in Products:

- `sizes-pending`: this product comes in several sizes. Add each size with its price.
- `check-mrp`: the MRP looks wrong. Please check it.
- `mrp-missing`: no MRP yet.

## Categories and Best sellers

**Products > Collections.** Each category on the website is a collection. To choose the four
products shown under **Best sellers** on the home page, add or remove products in the **Best Sellers** collection.

## Home page banners

**Content > Metaobjects > Home banner.**

- **hero:** the large banner at the top. You can edit the heading, text, button label and image.
- **Promo cards:** the two cards below the banner. Each card links to the collection you choose.

To add another promo card, click **Add entry**, set **Placement** to "Promo card", and choose a collection.
**Order** sets the position. Lower numbers show first.

## Contact details

**Content > Metaobjects > Site settings > main.** Fill in phone, WhatsApp, email, shop address and
return period. They appear in the footer, on the Contact page, and on the home page.

## Policies

**Settings > Policies.** Write or generate the refund, privacy, shipping and terms policies. They appear on the
website automatically.

## Orders

Orders appear under **Orders**, and Shopify emails you for each new one. Customers get order confirmation and
tracking emails from Shopify.
