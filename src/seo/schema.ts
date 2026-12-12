import { contactFacts, socialProfiles } from '../content/site';
import type { Locale } from '../i18n/locales';

/**
 * JSON-LD for every content page, built at build time and written into the HTML. No client script, no library.
 * Conservative by rule (docs/production/seo.md): only facts the site itself publishes. Never reviews, ratings,
 * awards, founding dates, employee counts, a SearchAction, or an FAQ outside /el/ai-skills. `sameAs` only on the organisation, and only
 * the owner-confirmed social profiles (site.ts).
 *
 * Stable identifiers: the Organization and the WebSite have one @id each for the whole site. Every other node is
 * scoped to its page's canonical URL (`<canonical>#webpage`, `<canonical>#breadcrumb`, `<canonical>#service-…`).
 */
export const SITE = 'https://techpi.eu/';
export const ORGANIZATION_ID = `${SITE}#organization`;
export const WEBSITE_ID = `${SITE}#website`;

type Node = Record<string, unknown>;

/**
 * TechPi itself. The town is published on the Contact page; the street address and legal details are not confirmed.
 * `alternateName`: the former name, stated on every page ("TechPi, formerly pigiota314") and on About.
 */
export function organization(): Node {
  return {
    '@type': 'ProfessionalService',
    '@id': ORGANIZATION_ID,
    name: 'TechPi',
    alternateName: 'pigiota314',
    url: SITE,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE}#logo`,
      url: `${SITE}techpi-logo.png`,
      contentUrl: `${SITE}techpi-logo.png`,
      width: 512,
      height: 512,
      caption: 'TechPi',
    },
    image: { '@id': `${SITE}#logo` },
    email: contactFacts.email,
    telephone: contactFacts.phoneDisplay,
    address: { '@type': 'PostalAddress', addressLocality: 'Xanthi', addressRegion: 'Eastern Macedonia and Thrace', addressCountry: 'GR' },
    // Where TechPi works and what it does, for search engines and AI assistants: the town and region it is based in,
    // Greece, and EU-funded projects across Europe.
    sameAs: [...socialProfiles],
    areaServed: [
      { '@type': 'City', name: 'Xanthi' },
      { '@type': 'AdministrativeArea', name: 'Eastern Macedonia and Thrace' },
      { '@type': 'Country', name: 'Greece' },
      { '@type': 'Place', name: 'European Union' },
    ],
    knowsAbout: [
      'Website development',
      'E-commerce development',
      'Web application development',
      'SaaS platforms',
      'Online booking systems',
      'Online ordering systems',
      'AI integration and automation',
      'Search engine optimisation (SEO)',
      'Generative engine optimisation (GEO)',
      'EU project websites and digital platforms',
    ],
  };
}

export function website(): Node {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE,
    name: 'TechPi',
    inLanguage: ['en', 'el'],
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** The schema.org page type that matches what a page is. */
export type WebPageType = 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage';

export function webPage(opts: {
  type: WebPageType;
  url: string;
  name: string;
  description?: string;
  locale: Locale;
  breadcrumb?: boolean;
  /** The homepage and the About page are about TechPi itself. */
  aboutOrganization?: boolean;
}): Node {
  return {
    '@type': opts.type,
    '@id': `${opts.url}#webpage`,
    url: opts.url,
    name: opts.name,
    ...(opts.description ? { description: opts.description } : {}),
    inLanguage: opts.locale,
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': ORGANIZATION_ID },
    ...(opts.aboutOrganization ? { about: { '@id': ORGANIZATION_ID } } : {}),
    ...(opts.breadcrumb ? { breadcrumb: { '@id': `${opts.url}#breadcrumb` } } : {}),
  };
}

/** A trail that matches the real hierarchy of the site (Home, Work, a case study). Names are the visible labels. */
export function breadcrumb(pageUrl: string, items: readonly { name: string; url: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  };
}

/** A service the page describes, provided by TechPi. Name and description are the page's own visible text. */
export function service(
  pageUrl: string,
  opts: { id: string; name: string; description: string; locale: Locale; areaServed?: string; audience?: string },
): Node {
  return {
    '@type': 'Service',
    '@id': `${pageUrl}#service-${opts.id}`,
    name: opts.name,
    description: opts.description,
    serviceType: opts.name,
    inLanguage: opts.locale,
    provider: { '@id': ORGANIZATION_ID },
    url: pageUrl,
    ...(opts.areaServed ? { areaServed: { '@type': 'Country', name: opts.areaServed } } : {}),
    ...(opts.audience ? { audience: { '@type': 'BusinessAudience', audienceType: opts.audience } } : {}),
  };
}

/**
 * An Insights article, and only that (the SEO validator rejects Article anywhere else). Only what the page shows and
 * the source establishes: the headline, the lead as description, the section, the date of first publication as shown
 * on the original page, and TechPi (formerly pigiota314) as author and publisher. No dateModified, personal author or
 * image: none is established.
 */
export function article(pageUrl: string, opts: { headline: string; description: string; section: string; published: string; locale: Locale }): Node {
  return {
    '@type': 'Article',
    '@id': `${pageUrl}#article`,
    headline: opts.headline,
    description: opts.description,
    articleSection: opts.section,
    datePublished: opts.published,
    inLanguage: opts.locale,
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
    mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
  };
}

/**
 * The questions and answers a page shows, as visible on it. Allowed on /el/ai-skills only (checked by
 * scripts/seo/validate.mjs): the owner asked for it there, and the answers are plain facts of the call.
 */
export function faqPage(pageUrl: string, items: readonly { q: string; a: string }[], locale: Locale): Node {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    url: pageUrl,
    inLanguage: locale,
    isPartOf: { '@id': `${pageUrl}#webpage` },
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

/** Serialised for a `<script type="application/ld+json">`. `<` is escaped so no string can close the element. */
export function serialise(nodes: readonly Node[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
