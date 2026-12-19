# Shopping cart sample

A small Spring Boot shopping cart with a product API and a responsive, interactive storefront.

## Run

Requires Java 17 or newer and Maven 3.6.3 or newer.

```sh
mvn spring-boot:run
```

Open [http://localhost:8080](http://localhost:8080). Run the tests with `mvn test`.

The product catalog comes from `GET /api/products`; cart quantities are saved in the browser's local storage. Shipping is $8 for nonempty orders up to and including $100 and free above $100. Estimated tax is 8% of the subtotal. These amounts are illustrative only. Checkout is a demo and does not place an order or process payment. The cart is not shared across browsers or devices.

Another line
