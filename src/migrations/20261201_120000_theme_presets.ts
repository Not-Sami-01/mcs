import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_branding_preset" AS ENUM('mcs-green', 'ocean', 'terracotta', 'slate', 'plum', 'custom');
  ALTER TABLE "site_settings" ADD COLUMN "branding_preset" "enum_site_settings_branding_preset" DEFAULT 'custom';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN "branding_preset";
  DROP TYPE "public"."enum_site_settings_branding_preset";`)
}
