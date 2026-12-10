import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Layout styles for every block (docs/BLOCK-STYLES.md). Each block table and its
 * version table gain a `style` enum column; the nine blocks with an
 * image-bearing style gain a nullable `image_id`, and the hero gains carousel
 * slides. Defaults equal the first style, so existing sections keep their
 * current look.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`

  ALTER TYPE "public"."enum_pages_blocks_hero_variant" ADD VALUE IF NOT EXISTS 'carousel';
  ALTER TYPE "public"."enum__pages_v_blocks_hero_variant" ADD VALUE IF NOT EXISTS 'carousel';

  CREATE TABLE IF NOT EXISTS "pages_blocks_hero_slides" (
    "_order" integer NOT NULL,
    "_parent_id" character varying NOT NULL,
    "id" character varying NOT NULL,
    "image_id" integer,
    "eyebrow" character varying,
    "headline" character varying,
    "subheadline" character varying,
    CONSTRAINT "pages_blocks_hero_slides_pkey" PRIMARY KEY ("id")
  );
  CREATE INDEX IF NOT EXISTS "pages_blocks_hero_slides_order_idx" ON "pages_blocks_hero_slides" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "pages_blocks_hero_slides_parent_id_idx" ON "pages_blocks_hero_slides" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "pages_blocks_hero_slides_image_idx" ON "pages_blocks_hero_slides" USING btree ("image_id");
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_hero_slides" ADD CONSTRAINT "pages_blocks_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_hero_slides" ADD CONSTRAINT "pages_blocks_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;

  CREATE TABLE IF NOT EXISTS "_pages_v_blocks_hero_slides" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY,
    "image_id" integer,
    "eyebrow" character varying,
    "headline" character varying,
    "subheadline" character varying,
    "_uuid" character varying
  );
  CREATE INDEX IF NOT EXISTS "_pages_v_blocks_hero_slides_order_idx" ON "_pages_v_blocks_hero_slides" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "_pages_v_blocks_hero_slides_parent_id_idx" ON "_pages_v_blocks_hero_slides" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "_pages_v_blocks_hero_slides_image_idx" ON "_pages_v_blocks_hero_slides" USING btree ("image_id");
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_hero_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_hero_slides" ADD CONSTRAINT "_pages_v_blocks_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_before_after_style" AS ENUM('pairs', 'stacked');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_before_after" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_before_after_style" DEFAULT 'pairs';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_certificates_style" AS ENUM('grid', 'row');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_certificates" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_certificates_style" DEFAULT 'grid';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_contact_details_style" AS ENUM('cards', 'band');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_contact_details" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_contact_details_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_cta_style" AS ENUM('band', 'image', 'light');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_cta" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_cta_style" DEFAULT 'band';
  ALTER TABLE "_pages_v_blocks_cta" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_cta" ADD CONSTRAINT "_pages_v_blocks_cta_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_cta_image_id_idx" ON "_pages_v_blocks_cta" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_faq_style" AS ENUM('list', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_faq" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_faq_style" DEFAULT 'list';
  ALTER TABLE "_pages_v_blocks_faq" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_faq" ADD CONSTRAINT "_pages_v_blocks_faq_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_faq_image_id_idx" ON "_pages_v_blocks_faq" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_how_it_works_style" AS ENUM('steps', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_how_it_works" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_how_it_works_style" DEFAULT 'steps';
  ALTER TABLE "_pages_v_blocks_how_it_works" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_how_it_works" ADD CONSTRAINT "_pages_v_blocks_how_it_works_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_how_it_works_image_id_idx" ON "_pages_v_blocks_how_it_works" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_inspection_form_style" AS ENUM('panel', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_inspection_form" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_inspection_form_style" DEFAULT 'panel';
  ALTER TABLE "_pages_v_blocks_inspection_form" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_inspection_form" ADD CONSTRAINT "_pages_v_blocks_inspection_form_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_inspection_form_image_id_idx" ON "_pages_v_blocks_inspection_form" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_our_difference_style" AS ENUM('split', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_our_difference" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_our_difference_style" DEFAULT 'split';
  ALTER TABLE "_pages_v_blocks_our_difference" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_our_difference" ADD CONSTRAINT "_pages_v_blocks_our_difference_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_our_difference_image_id_idx" ON "_pages_v_blocks_our_difference" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_reviews_style" AS ENUM('cards', 'quotes');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_reviews" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_reviews_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_services_grid_style" AS ENUM('cards', 'rows');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_services_grid" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_services_grid_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_text_blocks_style" AS ENUM('split', 'image', 'centered');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_text_blocks" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_text_blocks_style" DEFAULT 'split';
  ALTER TABLE "_pages_v_blocks_text_blocks" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_text_blocks" ADD CONSTRAINT "_pages_v_blocks_text_blocks_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_text_blocks_image_id_idx" ON "_pages_v_blocks_text_blocks" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_trust_strip_style" AS ENUM('bar', 'cards');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_trust_strip" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_trust_strip_style" DEFAULT 'bar';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_warranty_promise_style" AS ENUM('panel', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_warranty_promise" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_warranty_promise_style" DEFAULT 'panel';
  ALTER TABLE "_pages_v_blocks_warranty_promise" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_warranty_promise" ADD CONSTRAINT "_pages_v_blocks_warranty_promise_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_warranty_promise_image_id_idx" ON "_pages_v_blocks_warranty_promise" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_who_we_serve_style" AS ENUM('cards', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_who_we_serve" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_who_we_serve_style" DEFAULT 'cards';
  ALTER TABLE "_pages_v_blocks_who_we_serve" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_who_we_serve" ADD CONSTRAINT "_pages_v_blocks_who_we_serve_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_who_we_serve_image_id_idx" ON "_pages_v_blocks_who_we_serve" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__pages_v_blocks_why_choose_style" AS ENUM('cards', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_pages_v_blocks_why_choose" ADD COLUMN IF NOT EXISTS "style" "enum__pages_v_blocks_why_choose_style" DEFAULT 'cards';
  ALTER TABLE "_pages_v_blocks_why_choose" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_pages_v_blocks_why_choose" ADD CONSTRAINT "_pages_v_blocks_why_choose_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_pages_v_blocks_why_choose_image_id_idx" ON "_pages_v_blocks_why_choose" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_before_after_style" AS ENUM('pairs', 'stacked');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_before_after" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_before_after_style" DEFAULT 'pairs';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_certificates_style" AS ENUM('grid', 'row');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_certificates" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_certificates_style" DEFAULT 'grid';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_contact_details_style" AS ENUM('cards', 'band');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_contact_details" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_contact_details_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_cta_style" AS ENUM('band', 'image', 'light');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_cta" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_cta_style" DEFAULT 'band';
  ALTER TABLE "_services_v_blocks_cta" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_cta" ADD CONSTRAINT "_services_v_blocks_cta_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_cta_image_id_idx" ON "_services_v_blocks_cta" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_faq_style" AS ENUM('list', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_faq" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_faq_style" DEFAULT 'list';
  ALTER TABLE "_services_v_blocks_faq" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_faq" ADD CONSTRAINT "_services_v_blocks_faq_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_faq_image_id_idx" ON "_services_v_blocks_faq" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_how_it_works_style" AS ENUM('steps', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_how_it_works" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_how_it_works_style" DEFAULT 'steps';
  ALTER TABLE "_services_v_blocks_how_it_works" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_how_it_works" ADD CONSTRAINT "_services_v_blocks_how_it_works_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_how_it_works_image_id_idx" ON "_services_v_blocks_how_it_works" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_inspection_form_style" AS ENUM('panel', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_inspection_form" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_inspection_form_style" DEFAULT 'panel';
  ALTER TABLE "_services_v_blocks_inspection_form" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_inspection_form" ADD CONSTRAINT "_services_v_blocks_inspection_form_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_inspection_form_image_id_idx" ON "_services_v_blocks_inspection_form" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_our_difference_style" AS ENUM('split', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_our_difference" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_our_difference_style" DEFAULT 'split';
  ALTER TABLE "_services_v_blocks_our_difference" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_our_difference" ADD CONSTRAINT "_services_v_blocks_our_difference_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_our_difference_image_id_idx" ON "_services_v_blocks_our_difference" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_reviews_style" AS ENUM('cards', 'quotes');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_reviews" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_reviews_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_text_blocks_style" AS ENUM('split', 'image', 'centered');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_text_blocks" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_text_blocks_style" DEFAULT 'split';
  ALTER TABLE "_services_v_blocks_text_blocks" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_text_blocks" ADD CONSTRAINT "_services_v_blocks_text_blocks_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_text_blocks_image_id_idx" ON "_services_v_blocks_text_blocks" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_trust_strip_style" AS ENUM('bar', 'cards');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_trust_strip" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_trust_strip_style" DEFAULT 'bar';
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_warranty_promise_style" AS ENUM('panel', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_warranty_promise" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_warranty_promise_style" DEFAULT 'panel';
  ALTER TABLE "_services_v_blocks_warranty_promise" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_warranty_promise" ADD CONSTRAINT "_services_v_blocks_warranty_promise_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_warranty_promise_image_id_idx" ON "_services_v_blocks_warranty_promise" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_who_we_serve_style" AS ENUM('cards', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_who_we_serve" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_who_we_serve_style" DEFAULT 'cards';
  ALTER TABLE "_services_v_blocks_who_we_serve" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_who_we_serve" ADD CONSTRAINT "_services_v_blocks_who_we_serve_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_who_we_serve_image_id_idx" ON "_services_v_blocks_who_we_serve" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum__services_v_blocks_why_choose_style" AS ENUM('cards', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "_services_v_blocks_why_choose" ADD COLUMN IF NOT EXISTS "style" "enum__services_v_blocks_why_choose_style" DEFAULT 'cards';
  ALTER TABLE "_services_v_blocks_why_choose" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "_services_v_blocks_why_choose" ADD CONSTRAINT "_services_v_blocks_why_choose_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "_services_v_blocks_why_choose_image_id_idx" ON "_services_v_blocks_why_choose" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_before_after_style" AS ENUM('pairs', 'stacked');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_before_after" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_before_after_style" DEFAULT 'pairs';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_certificates_style" AS ENUM('grid', 'row');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_certificates" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_certificates_style" DEFAULT 'grid';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_contact_details_style" AS ENUM('cards', 'band');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_contact_details" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_contact_details_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_cta_style" AS ENUM('band', 'image', 'light');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_cta" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_cta_style" DEFAULT 'band';
  ALTER TABLE "pages_blocks_cta" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_cta" ADD CONSTRAINT "pages_blocks_cta_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_cta_image_id_idx" ON "pages_blocks_cta" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_faq_style" AS ENUM('list', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_faq" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_faq_style" DEFAULT 'list';
  ALTER TABLE "pages_blocks_faq" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_faq" ADD CONSTRAINT "pages_blocks_faq_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_faq_image_id_idx" ON "pages_blocks_faq" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_how_it_works_style" AS ENUM('steps', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_how_it_works" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_how_it_works_style" DEFAULT 'steps';
  ALTER TABLE "pages_blocks_how_it_works" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_how_it_works" ADD CONSTRAINT "pages_blocks_how_it_works_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_how_it_works_image_id_idx" ON "pages_blocks_how_it_works" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_inspection_form_style" AS ENUM('panel', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_inspection_form" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_inspection_form_style" DEFAULT 'panel';
  ALTER TABLE "pages_blocks_inspection_form" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_inspection_form" ADD CONSTRAINT "pages_blocks_inspection_form_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_inspection_form_image_id_idx" ON "pages_blocks_inspection_form" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_our_difference_style" AS ENUM('split', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_our_difference" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_our_difference_style" DEFAULT 'split';
  ALTER TABLE "pages_blocks_our_difference" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_our_difference" ADD CONSTRAINT "pages_blocks_our_difference_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_our_difference_image_id_idx" ON "pages_blocks_our_difference" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_reviews_style" AS ENUM('cards', 'quotes');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_reviews" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_reviews_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_services_grid_style" AS ENUM('cards', 'rows');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_services_grid" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_services_grid_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_text_blocks_style" AS ENUM('split', 'image', 'centered');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_text_blocks" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_text_blocks_style" DEFAULT 'split';
  ALTER TABLE "pages_blocks_text_blocks" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_text_blocks" ADD CONSTRAINT "pages_blocks_text_blocks_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_text_blocks_image_id_idx" ON "pages_blocks_text_blocks" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_trust_strip_style" AS ENUM('bar', 'cards');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_trust_strip" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_trust_strip_style" DEFAULT 'bar';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_warranty_promise_style" AS ENUM('panel', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_warranty_promise" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_warranty_promise_style" DEFAULT 'panel';
  ALTER TABLE "pages_blocks_warranty_promise" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_warranty_promise" ADD CONSTRAINT "pages_blocks_warranty_promise_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_warranty_promise_image_id_idx" ON "pages_blocks_warranty_promise" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_who_we_serve_style" AS ENUM('cards', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_who_we_serve" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_who_we_serve_style" DEFAULT 'cards';
  ALTER TABLE "pages_blocks_who_we_serve" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_who_we_serve" ADD CONSTRAINT "pages_blocks_who_we_serve_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_who_we_serve_image_id_idx" ON "pages_blocks_who_we_serve" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_pages_blocks_why_choose_style" AS ENUM('cards', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "pages_blocks_why_choose" ADD COLUMN IF NOT EXISTS "style" "enum_pages_blocks_why_choose_style" DEFAULT 'cards';
  ALTER TABLE "pages_blocks_why_choose" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "pages_blocks_why_choose" ADD CONSTRAINT "pages_blocks_why_choose_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "pages_blocks_why_choose_image_id_idx" ON "pages_blocks_why_choose" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_before_after_style" AS ENUM('pairs', 'stacked');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_before_after" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_before_after_style" DEFAULT 'pairs';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_certificates_style" AS ENUM('grid', 'row');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_certificates" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_certificates_style" DEFAULT 'grid';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_contact_details_style" AS ENUM('cards', 'band');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_contact_details" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_contact_details_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_cta_style" AS ENUM('band', 'image', 'light');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_cta" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_cta_style" DEFAULT 'band';
  ALTER TABLE "services_blocks_cta" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_cta" ADD CONSTRAINT "services_blocks_cta_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_cta_image_id_idx" ON "services_blocks_cta" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_faq_style" AS ENUM('list', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_faq" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_faq_style" DEFAULT 'list';
  ALTER TABLE "services_blocks_faq" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_faq" ADD CONSTRAINT "services_blocks_faq_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_faq_image_id_idx" ON "services_blocks_faq" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_how_it_works_style" AS ENUM('steps', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_how_it_works" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_how_it_works_style" DEFAULT 'steps';
  ALTER TABLE "services_blocks_how_it_works" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_how_it_works" ADD CONSTRAINT "services_blocks_how_it_works_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_how_it_works_image_id_idx" ON "services_blocks_how_it_works" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_inspection_form_style" AS ENUM('panel', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_inspection_form" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_inspection_form_style" DEFAULT 'panel';
  ALTER TABLE "services_blocks_inspection_form" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_inspection_form" ADD CONSTRAINT "services_blocks_inspection_form_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_inspection_form_image_id_idx" ON "services_blocks_inspection_form" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_our_difference_style" AS ENUM('split', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_our_difference" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_our_difference_style" DEFAULT 'split';
  ALTER TABLE "services_blocks_our_difference" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_our_difference" ADD CONSTRAINT "services_blocks_our_difference_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_our_difference_image_id_idx" ON "services_blocks_our_difference" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_reviews_style" AS ENUM('cards', 'quotes');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_reviews" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_reviews_style" DEFAULT 'cards';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_text_blocks_style" AS ENUM('split', 'image', 'centered');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_text_blocks" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_text_blocks_style" DEFAULT 'split';
  ALTER TABLE "services_blocks_text_blocks" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_text_blocks" ADD CONSTRAINT "services_blocks_text_blocks_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_text_blocks_image_id_idx" ON "services_blocks_text_blocks" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_trust_strip_style" AS ENUM('bar', 'cards');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_trust_strip" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_trust_strip_style" DEFAULT 'bar';
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_warranty_promise_style" AS ENUM('panel', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_warranty_promise" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_warranty_promise_style" DEFAULT 'panel';
  ALTER TABLE "services_blocks_warranty_promise" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_warranty_promise" ADD CONSTRAINT "services_blocks_warranty_promise_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_warranty_promise_image_id_idx" ON "services_blocks_warranty_promise" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_who_we_serve_style" AS ENUM('cards', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_who_we_serve" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_who_we_serve_style" DEFAULT 'cards';
  ALTER TABLE "services_blocks_who_we_serve" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_who_we_serve" ADD CONSTRAINT "services_blocks_who_we_serve_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_who_we_serve_image_id_idx" ON "services_blocks_who_we_serve" USING btree ("image_id");
  DO $$ BEGIN
    CREATE TYPE "public"."enum_services_blocks_why_choose_style" AS ENUM('cards', 'image');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  ALTER TABLE "services_blocks_why_choose" ADD COLUMN IF NOT EXISTS "style" "enum_services_blocks_why_choose_style" DEFAULT 'cards';
  ALTER TABLE "services_blocks_why_choose" ADD COLUMN IF NOT EXISTS "image_id" integer;
  DO $$ BEGIN
    ALTER TABLE "services_blocks_why_choose" ADD CONSTRAINT "services_blocks_why_choose_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX "services_blocks_why_choose_image_id_idx" ON "services_blocks_why_choose" USING btree ("image_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE IF EXISTS "_pages_v_blocks_hero_slides" CASCADE;
  DROP TABLE IF EXISTS "pages_blocks_hero_slides" CASCADE;
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_before_after_style";
  ALTER TABLE "_pages_v_blocks_before_after" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_certificates_style";
  ALTER TABLE "_pages_v_blocks_certificates" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_contact_details_style";
  ALTER TABLE "_pages_v_blocks_contact_details" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_cta_style";
  ALTER TABLE "_pages_v_blocks_cta" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_cta" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_cta" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_cta_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_cta_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_faq_style";
  ALTER TABLE "_pages_v_blocks_faq" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_faq" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_faq" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_faq_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_faq_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_how_it_works_style";
  ALTER TABLE "_pages_v_blocks_how_it_works" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_how_it_works" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_how_it_works" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_how_it_works_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_how_it_works_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_inspection_form_style";
  ALTER TABLE "_pages_v_blocks_inspection_form" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_inspection_form" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_inspection_form" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_inspection_form_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_inspection_form_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_our_difference_style";
  ALTER TABLE "_pages_v_blocks_our_difference" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_our_difference" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_our_difference" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_our_difference_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_our_difference_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_reviews_style";
  ALTER TABLE "_pages_v_blocks_reviews" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_services_grid_style";
  ALTER TABLE "_pages_v_blocks_services_grid" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_text_blocks_style";
  ALTER TABLE "_pages_v_blocks_text_blocks" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_text_blocks" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_text_blocks" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_text_blocks_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_text_blocks_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_trust_strip_style";
  ALTER TABLE "_pages_v_blocks_trust_strip" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_warranty_promise_style";
  ALTER TABLE "_pages_v_blocks_warranty_promise" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_warranty_promise" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_warranty_promise" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_warranty_promise_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_warranty_promise_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_who_we_serve_style";
  ALTER TABLE "_pages_v_blocks_who_we_serve" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_who_we_serve" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_who_we_serve" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_who_we_serve_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_who_we_serve_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__pages_v_blocks_why_choose_style";
  ALTER TABLE "_pages_v_blocks_why_choose" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_pages_v_blocks_why_choose" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_pages_v_blocks_why_choose" DROP CONSTRAINT IF EXISTS "_pages_v_blocks_why_choose_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_pages_v_blocks_why_choose_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_before_after_style";
  ALTER TABLE "_services_v_blocks_before_after" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_certificates_style";
  ALTER TABLE "_services_v_blocks_certificates" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_contact_details_style";
  ALTER TABLE "_services_v_blocks_contact_details" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_cta_style";
  ALTER TABLE "_services_v_blocks_cta" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_cta" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_cta" DROP CONSTRAINT IF EXISTS "_services_v_blocks_cta_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_cta_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_faq_style";
  ALTER TABLE "_services_v_blocks_faq" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_faq" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_faq" DROP CONSTRAINT IF EXISTS "_services_v_blocks_faq_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_faq_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_how_it_works_style";
  ALTER TABLE "_services_v_blocks_how_it_works" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_how_it_works" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_how_it_works" DROP CONSTRAINT IF EXISTS "_services_v_blocks_how_it_works_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_how_it_works_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_inspection_form_style";
  ALTER TABLE "_services_v_blocks_inspection_form" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_inspection_form" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_inspection_form" DROP CONSTRAINT IF EXISTS "_services_v_blocks_inspection_form_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_inspection_form_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_our_difference_style";
  ALTER TABLE "_services_v_blocks_our_difference" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_our_difference" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_our_difference" DROP CONSTRAINT IF EXISTS "_services_v_blocks_our_difference_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_our_difference_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_reviews_style";
  ALTER TABLE "_services_v_blocks_reviews" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_text_blocks_style";
  ALTER TABLE "_services_v_blocks_text_blocks" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_text_blocks" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_text_blocks" DROP CONSTRAINT IF EXISTS "_services_v_blocks_text_blocks_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_text_blocks_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_trust_strip_style";
  ALTER TABLE "_services_v_blocks_trust_strip" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_warranty_promise_style";
  ALTER TABLE "_services_v_blocks_warranty_promise" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_warranty_promise" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_warranty_promise" DROP CONSTRAINT IF EXISTS "_services_v_blocks_warranty_promise_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_warranty_promise_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_who_we_serve_style";
  ALTER TABLE "_services_v_blocks_who_we_serve" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_who_we_serve" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_who_we_serve" DROP CONSTRAINT IF EXISTS "_services_v_blocks_who_we_serve_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_who_we_serve_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum__services_v_blocks_why_choose_style";
  ALTER TABLE "_services_v_blocks_why_choose" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "_services_v_blocks_why_choose" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "_services_v_blocks_why_choose" DROP CONSTRAINT IF EXISTS "_services_v_blocks_why_choose_image_id_media_id_fk";
  DROP INDEX IF EXISTS "_services_v_blocks_why_choose_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_before_after_style";
  ALTER TABLE "pages_blocks_before_after" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_certificates_style";
  ALTER TABLE "pages_blocks_certificates" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_contact_details_style";
  ALTER TABLE "pages_blocks_contact_details" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_cta_style";
  ALTER TABLE "pages_blocks_cta" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_cta" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_cta" DROP CONSTRAINT IF EXISTS "pages_blocks_cta_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_cta_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_faq_style";
  ALTER TABLE "pages_blocks_faq" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_faq" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_faq" DROP CONSTRAINT IF EXISTS "pages_blocks_faq_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_faq_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_how_it_works_style";
  ALTER TABLE "pages_blocks_how_it_works" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_how_it_works" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_how_it_works" DROP CONSTRAINT IF EXISTS "pages_blocks_how_it_works_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_how_it_works_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_inspection_form_style";
  ALTER TABLE "pages_blocks_inspection_form" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_inspection_form" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_inspection_form" DROP CONSTRAINT IF EXISTS "pages_blocks_inspection_form_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_inspection_form_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_our_difference_style";
  ALTER TABLE "pages_blocks_our_difference" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_our_difference" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_our_difference" DROP CONSTRAINT IF EXISTS "pages_blocks_our_difference_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_our_difference_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_reviews_style";
  ALTER TABLE "pages_blocks_reviews" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_services_grid_style";
  ALTER TABLE "pages_blocks_services_grid" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_text_blocks_style";
  ALTER TABLE "pages_blocks_text_blocks" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_text_blocks" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_text_blocks" DROP CONSTRAINT IF EXISTS "pages_blocks_text_blocks_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_text_blocks_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_trust_strip_style";
  ALTER TABLE "pages_blocks_trust_strip" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_warranty_promise_style";
  ALTER TABLE "pages_blocks_warranty_promise" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_warranty_promise" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_warranty_promise" DROP CONSTRAINT IF EXISTS "pages_blocks_warranty_promise_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_warranty_promise_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_who_we_serve_style";
  ALTER TABLE "pages_blocks_who_we_serve" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_who_we_serve" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_who_we_serve" DROP CONSTRAINT IF EXISTS "pages_blocks_who_we_serve_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_who_we_serve_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_pages_blocks_why_choose_style";
  ALTER TABLE "pages_blocks_why_choose" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "pages_blocks_why_choose" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "pages_blocks_why_choose" DROP CONSTRAINT IF EXISTS "pages_blocks_why_choose_image_id_media_id_fk";
  DROP INDEX IF EXISTS "pages_blocks_why_choose_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_before_after_style";
  ALTER TABLE "services_blocks_before_after" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_certificates_style";
  ALTER TABLE "services_blocks_certificates" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_contact_details_style";
  ALTER TABLE "services_blocks_contact_details" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_cta_style";
  ALTER TABLE "services_blocks_cta" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_cta" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_cta" DROP CONSTRAINT IF EXISTS "services_blocks_cta_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_cta_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_faq_style";
  ALTER TABLE "services_blocks_faq" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_faq" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_faq" DROP CONSTRAINT IF EXISTS "services_blocks_faq_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_faq_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_how_it_works_style";
  ALTER TABLE "services_blocks_how_it_works" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_how_it_works" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_how_it_works" DROP CONSTRAINT IF EXISTS "services_blocks_how_it_works_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_how_it_works_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_inspection_form_style";
  ALTER TABLE "services_blocks_inspection_form" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_inspection_form" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_inspection_form" DROP CONSTRAINT IF EXISTS "services_blocks_inspection_form_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_inspection_form_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_our_difference_style";
  ALTER TABLE "services_blocks_our_difference" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_our_difference" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_our_difference" DROP CONSTRAINT IF EXISTS "services_blocks_our_difference_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_our_difference_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_reviews_style";
  ALTER TABLE "services_blocks_reviews" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_text_blocks_style";
  ALTER TABLE "services_blocks_text_blocks" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_text_blocks" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_text_blocks" DROP CONSTRAINT IF EXISTS "services_blocks_text_blocks_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_text_blocks_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_trust_strip_style";
  ALTER TABLE "services_blocks_trust_strip" DROP COLUMN IF EXISTS "style";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_warranty_promise_style";
  ALTER TABLE "services_blocks_warranty_promise" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_warranty_promise" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_warranty_promise" DROP CONSTRAINT IF EXISTS "services_blocks_warranty_promise_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_warranty_promise_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_who_we_serve_style";
  ALTER TABLE "services_blocks_who_we_serve" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_who_we_serve" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_who_we_serve" DROP CONSTRAINT IF EXISTS "services_blocks_who_we_serve_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_who_we_serve_image_id_idx";
  DROP TYPE IF EXISTS "public"."enum_services_blocks_why_choose_style";
  ALTER TABLE "services_blocks_why_choose" DROP COLUMN IF EXISTS "style";
  ALTER TABLE "services_blocks_why_choose" DROP COLUMN IF EXISTS "image_id";
  ALTER TABLE "services_blocks_why_choose" DROP CONSTRAINT IF EXISTS "services_blocks_why_choose_image_id_media_id_fk";
  DROP INDEX IF EXISTS "services_blocks_why_choose_image_id_idx";`)
}
