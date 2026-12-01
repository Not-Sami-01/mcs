import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Terracotta becomes the default theme and five more ready-made schemes join
 * the dropdown. The enum values are added first; the default and the row
 * update then only use values that already existed, so nothing depends on an
 * enum value added in this same transaction.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_site_settings_branding_preset" ADD VALUE IF NOT EXISTS 'teal';
  ALTER TYPE "public"."enum_site_settings_branding_preset" ADD VALUE IF NOT EXISTS 'olive';
  ALTER TYPE "public"."enum_site_settings_branding_preset" ADD VALUE IF NOT EXISTS 'rose';
  ALTER TYPE "public"."enum_site_settings_branding_preset" ADD VALUE IF NOT EXISTS 'midnight';
  ALTER TYPE "public"."enum_site_settings_branding_preset" ADD VALUE IF NOT EXISTS 'charcoal';
  ALTER TABLE "site_settings" ALTER COLUMN "branding_preset" SET DEFAULT 'terracotta';
  UPDATE "site_settings" SET "branding_preset" = 'terracotta' WHERE "branding_preset" = 'custom';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Postgres cannot drop enum values without rewriting the type; the extra
  // values stay harmlessly in place.
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "branding_preset" SET DEFAULT 'custom';
  UPDATE "site_settings" SET "branding_preset" = 'custom' WHERE "branding_preset" = 'terracotta';`)
}
