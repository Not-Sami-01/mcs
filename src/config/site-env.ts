export type SiteEnvironment = 'development' | 'staging' | 'production';

const siteEnvironments = new Set<SiteEnvironment>(['development', 'staging', 'production']);

export function getSiteEnvironment(value = process.env.SITE_ENV): SiteEnvironment {
  if (value && siteEnvironments.has(value as SiteEnvironment)) {
    return value as SiteEnvironment;
  }

  return 'development';
}

export function getRobotsDirectives(environment = getSiteEnvironment()) {
  const index = environment === 'production';

  return {
    index,
    follow: index,
  };
}

export function getSiteVerification(value = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION) {
  const token = value?.trim();
  return token ? { google: token } : undefined;
}

export function getRobotsFile(
  environment = getSiteEnvironment(),
  siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000',
) {
  const production = environment === 'production';
  const origin = siteUrl.replace(/\/+$/, '');

  return {
    rules: {
      userAgent: '*',
      ...(production ? { allow: '/', disallow: ['/admin', '/api', '/edit'] } : { disallow: '/' }),
    },
    // Only production advertises the sitemap; non-production blocks all crawling.
    ...(production ? { sitemap: `${origin}/sitemap.xml`, host: origin } : {}),
  };
}
