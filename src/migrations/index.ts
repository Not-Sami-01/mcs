import * as migration_20261119_101405_initial from './20261119_101405_initial';
import * as migration_20261119_171018_add_categories_and_pages from './20261119_171018_add_categories_and_pages';
import * as migration_20261120_114629_add_globals from './20261120_114629_add_globals';
import * as migration_20261123_105317 from './20261123_105317';
import * as migration_20261124_070719 from './20261124_070719';
import * as migration_20261125_214628_cp51_services from './20261125_214628_cp51_services';
import * as migration_20261125_223245_cp52_locations from './20261125_223245_cp52_locations';
import * as migration_20261125_233557_cp53_products from './20261125_233557_cp53_products';
import * as migration_20261126_024404_cp55_posts from './20261126_024404_cp55_posts';
import * as migration_20261128_014341_cp55_reviews from './20261128_014341_cp55_reviews';
import * as migration_20261128_093023_cp61_leads from './20261128_093023_cp61_leads';
import * as migration_20261128_105323_cp62_rate_limits from './20261128_105323_cp62_rate_limits';
import * as migration_20261129_003253_cp63_lead_photos from './20261129_003253_cp63_lead_photos';
import * as migration_20261129_104352_cp72_redirects from './20261129_104352_cp72_redirects';
import * as migration_20261130_103350_branding from './20261130_103350_branding';
import * as migration_20261130_104857_service_gallery_product_video from './20261130_104857_service_gallery_product_video';
import * as migration_20261130_105837_catalogue_pages from './20261130_105837_catalogue_pages';
import * as migration_20261130_111026_hero_variants from './20261130_111026_hero_variants';
import * as migration_20261201_120000_theme_presets from './20261201_120000_theme_presets';
import * as migration_20261202_100000_theme_defaults from './20261202_100000_theme_defaults';
import * as migration_20261209_120000_remove_site_settings_chat from './20261209_120000_remove_site_settings_chat';
import * as migration_20261209_160000_block_styles from './20261209_160000_block_styles';

export const migrations = [
  {
    up: migration_20261119_101405_initial.up,
    down: migration_20261119_101405_initial.down,
    name: '20261119_101405_initial',
  },
  {
    up: migration_20261119_171018_add_categories_and_pages.up,
    down: migration_20261119_171018_add_categories_and_pages.down,
    name: '20261119_171018_add_categories_and_pages',
  },
  {
    up: migration_20261120_114629_add_globals.up,
    down: migration_20261120_114629_add_globals.down,
    name: '20261120_114629_add_globals',
  },
  {
    up: migration_20261123_105317.up,
    down: migration_20261123_105317.down,
    name: '20261123_105317',
  },
  {
    up: migration_20261124_070719.up,
    down: migration_20261124_070719.down,
    name: '20261124_070719',
  },
  {
    up: migration_20261125_214628_cp51_services.up,
    down: migration_20261125_214628_cp51_services.down,
    name: '20261125_214628_cp51_services',
  },
  {
    up: migration_20261125_223245_cp52_locations.up,
    down: migration_20261125_223245_cp52_locations.down,
    name: '20261125_223245_cp52_locations',
  },
  {
    up: migration_20261125_233557_cp53_products.up,
    down: migration_20261125_233557_cp53_products.down,
    name: '20261125_233557_cp53_products',
  },
  {
    up: migration_20261126_024404_cp55_posts.up,
    down: migration_20261126_024404_cp55_posts.down,
    name: '20261126_024404_cp55_posts',
  },
  {
    up: migration_20261128_014341_cp55_reviews.up,
    down: migration_20261128_014341_cp55_reviews.down,
    name: '20261128_014341_cp55_reviews',
  },
  {
    up: migration_20261128_093023_cp61_leads.up,
    down: migration_20261128_093023_cp61_leads.down,
    name: '20261128_093023_cp61_leads',
  },
  {
    up: migration_20261128_105323_cp62_rate_limits.up,
    down: migration_20261128_105323_cp62_rate_limits.down,
    name: '20261128_105323_cp62_rate_limits',
  },
  {
    up: migration_20261129_003253_cp63_lead_photos.up,
    down: migration_20261129_003253_cp63_lead_photos.down,
    name: '20261129_003253_cp63_lead_photos',
  },
  {
    up: migration_20261129_104352_cp72_redirects.up,
    down: migration_20261129_104352_cp72_redirects.down,
    name: '20261129_104352_cp72_redirects',
  },
  {
    up: migration_20261130_103350_branding.up,
    down: migration_20261130_103350_branding.down,
    name: '20261130_103350_branding',
  },
  {
    up: migration_20261130_104857_service_gallery_product_video.up,
    down: migration_20261130_104857_service_gallery_product_video.down,
    name: '20261130_104857_service_gallery_product_video',
  },
  {
    up: migration_20261130_105837_catalogue_pages.up,
    down: migration_20261130_105837_catalogue_pages.down,
    name: '20261130_105837_catalogue_pages',
  },
  {
    up: migration_20261130_111026_hero_variants.up,
    down: migration_20261130_111026_hero_variants.down,
    name: '20261130_111026_hero_variants'
  },
  {
    up: migration_20261201_120000_theme_presets.up,
    down: migration_20261201_120000_theme_presets.down,
    name: '20261201_120000_theme_presets'
  },
  {
    up: migration_20261202_100000_theme_defaults.up,
    down: migration_20261202_100000_theme_defaults.down,
    name: '20261202_100000_theme_defaults'
  },
  {
    up: migration_20261209_120000_remove_site_settings_chat.up,
    down: migration_20261209_120000_remove_site_settings_chat.down,
    name: '20261209_120000_remove_site_settings_chat'
  },
  {
    up: migration_20261209_160000_block_styles.up,
    down: migration_20261209_160000_block_styles.down,
    name: '20261209_160000_block_styles'
  },
];
