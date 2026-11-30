import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "branding_logo_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "branding_logo_dark_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "branding_favicon_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "branding_colors_primary" varchar DEFAULT '#0d4a35';
  ALTER TABLE "site_settings" ADD COLUMN "branding_colors_primary_deep" varchar DEFAULT '#0a2a1f';
  ALTER TABLE "site_settings" ADD COLUMN "branding_colors_accent" varchar DEFAULT '#cde36f';
  ALTER TABLE "site_settings" ADD COLUMN "branding_colors_accent_ink" varchar DEFAULT '#1b2f18';
  ALTER TABLE "site_settings" ADD COLUMN "branding_colors_surface" varchar DEFAULT '#fbfaf4';
  ALTER TABLE "site_settings" ADD COLUMN "branding_colors_ink" varchar DEFAULT '#16211b';
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_branding_logo_id_media_id_fk" FOREIGN KEY ("branding_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_branding_logo_dark_id_media_id_fk" FOREIGN KEY ("branding_logo_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_branding_favicon_id_media_id_fk" FOREIGN KEY ("branding_favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_branding_branding_logo_idx" ON "site_settings" USING btree ("branding_logo_id");
  CREATE INDEX "site_settings_branding_branding_logo_dark_idx" ON "site_settings" USING btree ("branding_logo_dark_id");
  CREATE INDEX "site_settings_branding_branding_favicon_idx" ON "site_settings" USING btree ("branding_favicon_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_branding_logo_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_branding_logo_dark_id_media_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_branding_favicon_id_media_id_fk";
  
  DROP INDEX "site_settings_branding_branding_logo_idx";
  DROP INDEX "site_settings_branding_branding_logo_dark_idx";
  DROP INDEX "site_settings_branding_branding_favicon_idx";
  ALTER TABLE "site_settings" DROP COLUMN "branding_logo_id";
  ALTER TABLE "site_settings" DROP COLUMN "branding_logo_dark_id";
  ALTER TABLE "site_settings" DROP COLUMN "branding_favicon_id";
  ALTER TABLE "site_settings" DROP COLUMN "branding_colors_primary";
  ALTER TABLE "site_settings" DROP COLUMN "branding_colors_primary_deep";
  ALTER TABLE "site_settings" DROP COLUMN "branding_colors_accent";
  ALTER TABLE "site_settings" DROP COLUMN "branding_colors_accent_ink";
  ALTER TABLE "site_settings" DROP COLUMN "branding_colors_surface";
  ALTER TABLE "site_settings" DROP COLUMN "branding_colors_ink";`)
}
