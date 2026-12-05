CREATE TABLE "page_content" (
	"id" varchar(64) PRIMARY KEY NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"data" text NOT NULL
);
