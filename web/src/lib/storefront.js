// The browser's shop: the Storefront API with the public token, which is meant to be shipped to browsers.
import access from '@/data/storefront.json';
import { storefrontClient, storefrontShop } from '@/lib/storefront-client';

export const shop = storefrontShop(storefrontClient(access));
