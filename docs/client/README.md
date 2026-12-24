# docs/client: what this folder is

Documents sent to the shop owner on **7 November 2026**, before the shop moved to Shopify. They are kept as a
record of what was asked. **They are out of date.** For running the shop today, use the
[Shop Manual](../client-guide.md).

| File | What it is |
| --- | --- |
| `Priya_Metal_Mart_Requirements.pdf` | What was needed to finish the website, as of 7 Nov |
| `Priya_Metal_Mart_Details_Needed.pdf` | The list of details we asked the owner to send |
| `Priya_Metal_Mart_Product_Sheet.xlsx` | Every product as of 7 Nov, with 4 tabs: **Instructions**, **Products** (name, category, reference price, selling price, MRP, sizes, stock, "Sell this?"), **Collections** (the categories) and **Store details** (shop name, contact person, address and so on) |

## Does editing the Excel sheet change the shop?

**No.** The sheet is not connected to Shopify. Prices, sizes, stock, photos and categories change only in the
Shopify admin (**admin.shopify.com**). The Shop Manual shows how: section 3 (products), 4 (stock) and 5 (categories).

The sheet is still useful as a checklist:

- **Product ID** is the product's web address in the shop: `priyametalmart.pages.dev/products/<Product ID>/`.
  396 of its 422 rows match a product in the shop today. The rest were renamed or removed.
- **Prices in the sheet may be old.** The price in Shopify is the real one.

To change many products at once, don't use this sheet. Use Shopify's own **Export** and **Import** on the
**Products** page. They use Shopify's CSV format (see Shopify's help page "Using CSV files to import and
export products").
