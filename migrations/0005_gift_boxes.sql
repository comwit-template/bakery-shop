CREATE TABLE `cart_boxes` (
	`id` text PRIMARY KEY NOT NULL,
	`cart_id` text NOT NULL,
	`sku_id` text NOT NULL,
	`pieces` text NOT NULL,
	`message` text DEFAULT '' NOT NULL,
	`quantity` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`cart_id`) REFERENCES `carts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sku_id`) REFERENCES `skus`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "cart_boxes_quantity_check" CHECK("cart_boxes"."quantity" BETWEEN 1 AND 20)
);
--> statement-breakpoint
CREATE INDEX `cart_boxes_cart_idx` ON `cart_boxes` (`cart_id`,`deleted_at`,`created_at`);--> statement-breakpoint
CREATE INDEX `cart_boxes_sku_idx` ON `cart_boxes` (`sku_id`);--> statement-breakpoint
CREATE TABLE `order_boxes` (
	`id` text PRIMARY KEY NOT NULL,
	`order_id` text NOT NULL,
	`sku_id` text NOT NULL,
	`name` text NOT NULL,
	`slots` integer NOT NULL,
	`pieces` text NOT NULL,
	`message` text DEFAULT '' NOT NULL,
	`unit_price` integer NOT NULL,
	`quantity` integer NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sku_id`) REFERENCES `skus`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "order_boxes_quantity_check" CHECK("order_boxes"."quantity" > 0),
	CONSTRAINT "order_boxes_price_check" CHECK("order_boxes"."unit_price" > 0)
);
--> statement-breakpoint
CREATE INDEX `order_boxes_order_idx` ON `order_boxes` (`order_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `order_boxes_sku_idx` ON `order_boxes` (`sku_id`);--> statement-breakpoint
ALTER TABLE `carts` ADD `arrive_on` text;--> statement-breakpoint
ALTER TABLE `order_items` ADD `box_id` text REFERENCES order_boxes(id);--> statement-breakpoint
CREATE INDEX `order_items_box_idx` ON `order_items` (`box_id`);--> statement-breakpoint
ALTER TABLE `orders` ADD `arrive_on` text;--> statement-breakpoint
ALTER TABLE `products` ADD `box_image` text;--> statement-breakpoint
CREATE INDEX `products_box_idx` ON `products` (`status`,`created_at`) WHERE "products"."box_image" IS NOT NULL;--> statement-breakpoint
ALTER TABLE `skus` ADD `slots` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX `skus_box_idx` ON `skus` (`slots`) WHERE "skus"."slots" > 0;