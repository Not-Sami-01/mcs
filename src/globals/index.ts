import type { GlobalConfig } from 'payload';

import { CataloguePages } from './CataloguePages';
import { Navigation } from './Navigation';
import { SiteSettings } from './SiteSettings';

export const GLOBALS: GlobalConfig[] = [SiteSettings, Navigation, CataloguePages];

export { CataloguePages, Navigation, SiteSettings };
