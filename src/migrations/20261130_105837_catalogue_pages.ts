import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_catalogue_pages_blocks_warranty_promise_link_kind" AS ENUM('call', 'whatsapp', 'inspection', 'link');
  CREATE TYPE "public"."enum_catalogue_pages_blocks_who_we_serve_items_link_kind" AS ENUM('call', 'whatsapp', 'inspection', 'link');
  CREATE TYPE "public"."enum_catalogue_pages_blocks_cta_buttons_kind" AS ENUM('call', 'whatsapp', 'inspection', 'link');
  CREATE TABLE "catalogue_pages_blocks_trust_strip_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"stat_value" varchar NOT NULL,
  	"stat_label" varchar NOT NULL,
  	"proof_note" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_trust_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_why_choose_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" varchar NOT NULL,
  	"card_title" varchar NOT NULL,
  	"card_body" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_why_choose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_our_difference_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"point" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_our_difference" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"short_paragraph" varchar NOT NULL,
  	"proof_note" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_how_it_works_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"card_title" varchar NOT NULL,
  	"card_body" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_how_it_works" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_warranty_promise_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"highlight" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_warranty_promise" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"short_paragraph" varchar NOT NULL,
  	"link_label" varchar NOT NULL,
  	"link_kind" "enum_catalogue_pages_blocks_warranty_promise_link_kind" DEFAULT 'link' NOT NULL,
  	"link_href" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_who_we_serve_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"card_body" varchar NOT NULL,
  	"link_label" varchar NOT NULL,
  	"link_kind" "enum_catalogue_pages_blocks_who_we_serve_items_link_kind" DEFAULT 'link' NOT NULL,
  	"link_href" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_who_we_serve" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_before_after_pairs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"before_id" integer NOT NULL,
  	"after_id" integer NOT NULL,
  	"caption" varchar,
  	"area" varchar,
  	"consent_confirmed" boolean DEFAULT false NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_before_after" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_reviews" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_certificates_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"title" varchar NOT NULL,
  	"issuer" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_certificates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_inspection_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"short_paragraph" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_cta_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"kind" "enum_catalogue_pages_blocks_cta_buttons_kind" DEFAULT 'link' NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"card_body" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_text_blocks_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"paragraph" varchar NOT NULL
  );
  
  CREATE TABLE "catalogue_pages_blocks_text_blocks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages_blocks_contact_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"headline" varchar NOT NULL,
  	"hidden" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "catalogue_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"services_headline" varchar DEFAULT 'Pest control services' NOT NULL,
  	"services_intro" varchar,
  	"services_hero_image_id" integer,
  	"products_headline" varchar DEFAULT 'Products' NOT NULL,
  	"products_intro" varchar,
  	"products_hero_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "catalogue_pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"reviews_id" integer
  );
  
  ALTER TABLE "catalogue_pages_blocks_trust_strip_items" ADD CONSTRAINT "catalogue_pages_blocks_trust_strip_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_trust_strip"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_trust_strip" ADD CONSTRAINT "catalogue_pages_blocks_trust_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_why_choose_items" ADD CONSTRAINT "catalogue_pages_blocks_why_choose_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_why_choose"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_why_choose" ADD CONSTRAINT "catalogue_pages_blocks_why_choose_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_our_difference_points" ADD CONSTRAINT "catalogue_pages_blocks_our_difference_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_our_difference"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_our_difference" ADD CONSTRAINT "catalogue_pages_blocks_our_difference_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_how_it_works_steps" ADD CONSTRAINT "catalogue_pages_blocks_how_it_works_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_how_it_works"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_how_it_works" ADD CONSTRAINT "catalogue_pages_blocks_how_it_works_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_warranty_promise_highlights" ADD CONSTRAINT "catalogue_pages_blocks_warranty_promise_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_warranty_promise"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_warranty_promise" ADD CONSTRAINT "catalogue_pages_blocks_warranty_promise_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_who_we_serve_items" ADD CONSTRAINT "catalogue_pages_blocks_who_we_serve_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_who_we_serve"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_who_we_serve" ADD CONSTRAINT "catalogue_pages_blocks_who_we_serve_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_before_after_pairs" ADD CONSTRAINT "catalogue_pages_blocks_before_after_pairs_before_id_media_id_fk" FOREIGN KEY ("before_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_before_after_pairs" ADD CONSTRAINT "catalogue_pages_blocks_before_after_pairs_after_id_media_id_fk" FOREIGN KEY ("after_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_before_after_pairs" ADD CONSTRAINT "catalogue_pages_blocks_before_after_pairs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_before_after"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_before_after" ADD CONSTRAINT "catalogue_pages_blocks_before_after_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_reviews" ADD CONSTRAINT "catalogue_pages_blocks_reviews_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_certificates_items" ADD CONSTRAINT "catalogue_pages_blocks_certificates_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_certificates_items" ADD CONSTRAINT "catalogue_pages_blocks_certificates_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_certificates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_certificates" ADD CONSTRAINT "catalogue_pages_blocks_certificates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_inspection_form" ADD CONSTRAINT "catalogue_pages_blocks_inspection_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_faq_items" ADD CONSTRAINT "catalogue_pages_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_faq" ADD CONSTRAINT "catalogue_pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_cta_buttons" ADD CONSTRAINT "catalogue_pages_blocks_cta_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_cta" ADD CONSTRAINT "catalogue_pages_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_text_blocks_paragraphs" ADD CONSTRAINT "catalogue_pages_blocks_text_blocks_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages_blocks_text_blocks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_text_blocks" ADD CONSTRAINT "catalogue_pages_blocks_text_blocks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_blocks_contact_details" ADD CONSTRAINT "catalogue_pages_blocks_contact_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages" ADD CONSTRAINT "catalogue_pages_services_hero_image_id_media_id_fk" FOREIGN KEY ("services_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "catalogue_pages" ADD CONSTRAINT "catalogue_pages_products_hero_image_id_media_id_fk" FOREIGN KEY ("products_hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "catalogue_pages_rels" ADD CONSTRAINT "catalogue_pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."catalogue_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "catalogue_pages_rels" ADD CONSTRAINT "catalogue_pages_rels_reviews_fk" FOREIGN KEY ("reviews_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "catalogue_pages_blocks_trust_strip_items_order_idx" ON "catalogue_pages_blocks_trust_strip_items" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_trust_strip_items_parent_id_idx" ON "catalogue_pages_blocks_trust_strip_items" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_trust_strip_order_idx" ON "catalogue_pages_blocks_trust_strip" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_trust_strip_parent_id_idx" ON "catalogue_pages_blocks_trust_strip" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_trust_strip_path_idx" ON "catalogue_pages_blocks_trust_strip" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_why_choose_items_order_idx" ON "catalogue_pages_blocks_why_choose_items" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_why_choose_items_parent_id_idx" ON "catalogue_pages_blocks_why_choose_items" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_why_choose_order_idx" ON "catalogue_pages_blocks_why_choose" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_why_choose_parent_id_idx" ON "catalogue_pages_blocks_why_choose" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_why_choose_path_idx" ON "catalogue_pages_blocks_why_choose" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_our_difference_points_order_idx" ON "catalogue_pages_blocks_our_difference_points" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_our_difference_points_parent_id_idx" ON "catalogue_pages_blocks_our_difference_points" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_our_difference_order_idx" ON "catalogue_pages_blocks_our_difference" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_our_difference_parent_id_idx" ON "catalogue_pages_blocks_our_difference" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_our_difference_path_idx" ON "catalogue_pages_blocks_our_difference" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_how_it_works_steps_order_idx" ON "catalogue_pages_blocks_how_it_works_steps" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_how_it_works_steps_parent_id_idx" ON "catalogue_pages_blocks_how_it_works_steps" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_how_it_works_order_idx" ON "catalogue_pages_blocks_how_it_works" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_how_it_works_parent_id_idx" ON "catalogue_pages_blocks_how_it_works" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_how_it_works_path_idx" ON "catalogue_pages_blocks_how_it_works" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_warranty_promise_highlights_order_idx" ON "catalogue_pages_blocks_warranty_promise_highlights" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_warranty_promise_highlights_parent_id_idx" ON "catalogue_pages_blocks_warranty_promise_highlights" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_warranty_promise_order_idx" ON "catalogue_pages_blocks_warranty_promise" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_warranty_promise_parent_id_idx" ON "catalogue_pages_blocks_warranty_promise" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_warranty_promise_path_idx" ON "catalogue_pages_blocks_warranty_promise" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_who_we_serve_items_order_idx" ON "catalogue_pages_blocks_who_we_serve_items" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_who_we_serve_items_parent_id_idx" ON "catalogue_pages_blocks_who_we_serve_items" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_who_we_serve_order_idx" ON "catalogue_pages_blocks_who_we_serve" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_who_we_serve_parent_id_idx" ON "catalogue_pages_blocks_who_we_serve" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_who_we_serve_path_idx" ON "catalogue_pages_blocks_who_we_serve" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_before_after_pairs_order_idx" ON "catalogue_pages_blocks_before_after_pairs" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_before_after_pairs_parent_id_idx" ON "catalogue_pages_blocks_before_after_pairs" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_before_after_pairs_before_idx" ON "catalogue_pages_blocks_before_after_pairs" USING btree ("before_id");
  CREATE INDEX "catalogue_pages_blocks_before_after_pairs_after_idx" ON "catalogue_pages_blocks_before_after_pairs" USING btree ("after_id");
  CREATE INDEX "catalogue_pages_blocks_before_after_order_idx" ON "catalogue_pages_blocks_before_after" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_before_after_parent_id_idx" ON "catalogue_pages_blocks_before_after" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_before_after_path_idx" ON "catalogue_pages_blocks_before_after" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_reviews_order_idx" ON "catalogue_pages_blocks_reviews" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_reviews_parent_id_idx" ON "catalogue_pages_blocks_reviews" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_reviews_path_idx" ON "catalogue_pages_blocks_reviews" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_certificates_items_order_idx" ON "catalogue_pages_blocks_certificates_items" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_certificates_items_parent_id_idx" ON "catalogue_pages_blocks_certificates_items" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_certificates_items_image_idx" ON "catalogue_pages_blocks_certificates_items" USING btree ("image_id");
  CREATE INDEX "catalogue_pages_blocks_certificates_order_idx" ON "catalogue_pages_blocks_certificates" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_certificates_parent_id_idx" ON "catalogue_pages_blocks_certificates" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_certificates_path_idx" ON "catalogue_pages_blocks_certificates" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_inspection_form_order_idx" ON "catalogue_pages_blocks_inspection_form" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_inspection_form_parent_id_idx" ON "catalogue_pages_blocks_inspection_form" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_inspection_form_path_idx" ON "catalogue_pages_blocks_inspection_form" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_faq_items_order_idx" ON "catalogue_pages_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_faq_items_parent_id_idx" ON "catalogue_pages_blocks_faq_items" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_faq_order_idx" ON "catalogue_pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_faq_parent_id_idx" ON "catalogue_pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_faq_path_idx" ON "catalogue_pages_blocks_faq" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_cta_buttons_order_idx" ON "catalogue_pages_blocks_cta_buttons" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_cta_buttons_parent_id_idx" ON "catalogue_pages_blocks_cta_buttons" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_cta_order_idx" ON "catalogue_pages_blocks_cta" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_cta_parent_id_idx" ON "catalogue_pages_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_cta_path_idx" ON "catalogue_pages_blocks_cta" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_text_blocks_paragraphs_order_idx" ON "catalogue_pages_blocks_text_blocks_paragraphs" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_text_blocks_paragraphs_parent_id_idx" ON "catalogue_pages_blocks_text_blocks_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_text_blocks_order_idx" ON "catalogue_pages_blocks_text_blocks" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_text_blocks_parent_id_idx" ON "catalogue_pages_blocks_text_blocks" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_text_blocks_path_idx" ON "catalogue_pages_blocks_text_blocks" USING btree ("_path");
  CREATE INDEX "catalogue_pages_blocks_contact_details_order_idx" ON "catalogue_pages_blocks_contact_details" USING btree ("_order");
  CREATE INDEX "catalogue_pages_blocks_contact_details_parent_id_idx" ON "catalogue_pages_blocks_contact_details" USING btree ("_parent_id");
  CREATE INDEX "catalogue_pages_blocks_contact_details_path_idx" ON "catalogue_pages_blocks_contact_details" USING btree ("_path");
  CREATE INDEX "catalogue_pages_services_services_hero_image_idx" ON "catalogue_pages" USING btree ("services_hero_image_id");
  CREATE INDEX "catalogue_pages_products_products_hero_image_idx" ON "catalogue_pages" USING btree ("products_hero_image_id");
  CREATE INDEX "catalogue_pages_rels_order_idx" ON "catalogue_pages_rels" USING btree ("order");
  CREATE INDEX "catalogue_pages_rels_parent_idx" ON "catalogue_pages_rels" USING btree ("parent_id");
  CREATE INDEX "catalogue_pages_rels_path_idx" ON "catalogue_pages_rels" USING btree ("path");
  CREATE INDEX "catalogue_pages_rels_reviews_id_idx" ON "catalogue_pages_rels" USING btree ("reviews_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "catalogue_pages_blocks_trust_strip_items" CASCADE;
  DROP TABLE "catalogue_pages_blocks_trust_strip" CASCADE;
  DROP TABLE "catalogue_pages_blocks_why_choose_items" CASCADE;
  DROP TABLE "catalogue_pages_blocks_why_choose" CASCADE;
  DROP TABLE "catalogue_pages_blocks_our_difference_points" CASCADE;
  DROP TABLE "catalogue_pages_blocks_our_difference" CASCADE;
  DROP TABLE "catalogue_pages_blocks_how_it_works_steps" CASCADE;
  DROP TABLE "catalogue_pages_blocks_how_it_works" CASCADE;
  DROP TABLE "catalogue_pages_blocks_warranty_promise_highlights" CASCADE;
  DROP TABLE "catalogue_pages_blocks_warranty_promise" CASCADE;
  DROP TABLE "catalogue_pages_blocks_who_we_serve_items" CASCADE;
  DROP TABLE "catalogue_pages_blocks_who_we_serve" CASCADE;
  DROP TABLE "catalogue_pages_blocks_before_after_pairs" CASCADE;
  DROP TABLE "catalogue_pages_blocks_before_after" CASCADE;
  DROP TABLE "catalogue_pages_blocks_reviews" CASCADE;
  DROP TABLE "catalogue_pages_blocks_certificates_items" CASCADE;
  DROP TABLE "catalogue_pages_blocks_certificates" CASCADE;
  DROP TABLE "catalogue_pages_blocks_inspection_form" CASCADE;
  DROP TABLE "catalogue_pages_blocks_faq_items" CASCADE;
  DROP TABLE "catalogue_pages_blocks_faq" CASCADE;
  DROP TABLE "catalogue_pages_blocks_cta_buttons" CASCADE;
  DROP TABLE "catalogue_pages_blocks_cta" CASCADE;
  DROP TABLE "catalogue_pages_blocks_text_blocks_paragraphs" CASCADE;
  DROP TABLE "catalogue_pages_blocks_text_blocks" CASCADE;
  DROP TABLE "catalogue_pages_blocks_contact_details" CASCADE;
  DROP TABLE "catalogue_pages" CASCADE;
  DROP TABLE "catalogue_pages_rels" CASCADE;
  DROP TYPE "public"."enum_catalogue_pages_blocks_warranty_promise_link_kind";
  DROP TYPE "public"."enum_catalogue_pages_blocks_who_we_serve_items_link_kind";
  DROP TYPE "public"."enum_catalogue_pages_blocks_cta_buttons_kind";`)
}
