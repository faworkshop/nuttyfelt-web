CREATE TABLE "home_hero" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"storage_key" text NOT NULL,
	"content_type" varchar(120) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "work_images" DROP COLUMN "home_hero";