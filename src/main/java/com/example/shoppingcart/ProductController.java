package com.example.shoppingcart;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProductController {
    @GetMapping("/api/products")
    public List<Product> products() {
        return List.of(
                new Product("headphones", "Studio Headphones", "Sound, beautifully simplified", 12900, "🎧", "lavender"),
                new Product("bottle", "Everyday Bottle", "Hydration for wherever you go", 3200, "🫙", "peach"),
                new Product("sunglasses", "Weekend Sunglasses", "A little sunshine, anytime", 6800, "🕶️", "yellow"),
                new Product("speaker", "Portable Speaker", "Your favorite sounds on the go", 8900, "🔊", "blue")
        );
    }

    record Product(String id, String name, String description, int priceCents, String emoji, String color) {}
}
