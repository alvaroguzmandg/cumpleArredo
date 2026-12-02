CREATE TABLE `birthday_additions` (
	`id` text PRIMARY KEY NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`name_key` text NOT NULL,
	`day` integer NOT NULL,
	`month` integer NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `birthday_email_unique` ON `birthday_additions` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `birthday_name_date_unique` ON `birthday_additions` (`name_key`,`day`,`month`);