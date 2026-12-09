import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Chat is configured through NEXT_PUBLIC_CHAT_* env vars, so the Site Settings
 * `chat` group (and its provider select) was never read. The group is gone from
 * the schema; this migration removes the leftover column and enum.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "chat_provider";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "chat_hours";
  DROP TYPE IF EXISTS "public"."enum_site_settings_chat_provider";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_chat_provider" AS ENUM('none', 'whatsapp', 'tawk', 'crisp');
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "chat_provider" "enum_site_settings_chat_provider" DEFAULT 'none'::"enum_site_settings_chat_provider" NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "chat_hours" varchar;`)
}
