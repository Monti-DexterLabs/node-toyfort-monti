const query = require("../queries/cart.query");
const {
  getGeneralSettings,
  executeDbQuery,
} = require("../config/deafult.config");

async function getSessCartItems(sessionCart) {
    let cart = [];
    let newCart = [];
    this.cartProductIds = [];
    console.log(sessionCart);return

    if (sessionCart) {
        cart = sessionCart;
    }
    

    if (cart && cart.length > 0) {
        for (const cartItem of cart) {
            const product = await getActiveProduct(cartItem.product_id);

            if (product) {
                if (cartItem.purchase_type === "bidding") {
                    const biddingModel = new BiddingModel();
                    const quoteRequest = await biddingModel.getQuoteRequest(
                        cartItem.quote_request_id
                    );

                    if (quoteRequest && quoteRequest.status === "pending_payment") {
                        const priceOffered = getPrice(
                            quoteRequest.price_offered,
                            "decimal"
                        );
                        let baseCurrency = this.selectedCurrency;

                        if (this.paymentSettings.currency_converter === 1) {
                            baseCurrency = this.selectedCurrency;
                            if (baseCurrency) {
                                priceOffered = convertCurrencyByExchangeRate(
                                    priceOffered,
                                    baseCurrency.exchange_rate
                                );
                            }
                        }

                        const item = {
                            cart_item_id: cartItem.cart_item_id,
                            product_id: product.id,
                            product_type: cartItem.product_type,
                            product_title: cartItem.product_title,
                            product_image: getProductItemImage(product),
                            options_array: cartItem.options_array,
                            quantity: cartItem.quantity,
                            shipping_charge: cartItem.shipping_charge,
                            unit_price: priceOffered / quoteRequest.product_quantity,
                            total_price: priceOffered + cartItem.shipping_charge,
                            discount_rate: 0,
                            currency: baseCurrency.code,
                            product_vat: 0,
                            purchase_type: cartItem.purchase_type,
                            quote_request_id: cartItem.quote_request_id,
                            seller_id: product.user_id,
                            shipping_class_id: product.shipping_class_id,
                            is_stock_available: 1,
                        };

                        newCart.push(item);
                    }
                } else {
                    const object = await this.getProductPriceAndStock(
                        product,
                        cartItem.product_title,
                        cartItem.options_array
                    );
                    let baseCurrency = this.selectedCurrency;

                    if (this.paymentSettings.currency_converter === 1) {
                        baseCurrency = this.selectedCurrency;
                        if (baseCurrency) {
                            object.price_calculated = convertCurrencyByExchangeRate(
                                object.price_calculated,
                                baseCurrency.exchange_rate
                            );
                        }
                    }

                    const item = {
                        cart_item_id: cartItem.cart_item_id,
                        product_id: product.id,
                        product_type: cartItem.product_type,
                        product_title: cartItem.product_title,
                        product_image: getProductItemImage(product),
                        options_array: cartItem.options_array,
                        quantity: cartItem.quantity,
                        shipping_charge: cartItem.shipping_charge,
                        unit_price: object.price_calculated,
                        total_price:
                            object.price_calculated * cartItem.quantity +
                            cartItem.shipping_charge / 100,
                        discount_rate: object.discount_rate,
                        currency: product.currency,
                        product_vat: this.calculateTotalVat(
                            object.price_calculated,
                            product.vat_rate,
                            cartItem.quantity
                        ),
                        purchase_type: cartItem.purchase_type,
                        quote_request_id: cartItem.quote_request_id,
                        seller_id: product.user_id,
                        shipping_class_id: product.shipping_class_id,
                        is_stock_available: object.is_stock_available,
                    };

                    newCart.push(item);
                }
            }
        }
    }

    if (this.paymentSettings.currency_converter === 1 && baseCurrency) {
        if (newCart && newCart.length > 0) {
            for (const item of newCart) {
                item.currency = baseCurrency.code;
            }
        }
    }

    helperSetSession("mds_shopping_cart", newCart);
    return newCart;
}

module.exports = {
  getSessCartItems,
};
