// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/blog/[slug]/page.tsx
// Commit: feat(aeo): emit BlogPosting + BreadcrumbList JSON-LD on all 30 blog posts
// Push: main
// ─────────────────────────────────
import { withOpenGraph } from '@/lib/seo/open-graph';
import { getPostBySlug, getPublishedPosts, isPublished } from '@/data/blog-posts';
import { getBlogVisual } from '@/data/blog-visuals';
import BlogPostPage from '@/components/BlogPostPage';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

/**
 * Only published slugs get prerendered. Filtering the index alone is not enough:
 * a future-dated post dropped from the listing still had a live, indexable URL
 * that Google could reach from the sitemap. Both gates are needed.
 */
export function generateStaticParams() {
  return getPublishedPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post || !isPublished(post)) {
    return { title: 'Post Not Found | EnviroCare', robots: { index: false, follow: false } };
  }
  const editorialImage = getBlogVisual(post);
  const shareImage = post.heroImage
    ? { url: post.heroImage.og, width: 1200, height: 630, alt: post.heroImage.alt }
    : { url: editorialImage.src, alt: editorialImage.alt };
  return withOpenGraph({
    title: post.metaTitle,
    description: post.metaDescription,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.metaTitle,
      description: post.metaDescription,
      url: `/blog/${post.slug}`, // resolved against metadataBase; matches canonical
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author],
      images: [shareImage],
    },
    // Override the homepage Twitter card inherited from the root layout.
    // Both share formats use the article's cover, as does BlogPosting below.
    twitter: {
      card: 'summary_large_image',
      title: post.metaTitle,
      description: post.metaDescription,
      images: [shareImage],
    },
  });
}

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.envirocarellc.com';
const ORGANIZATION_ID = 'https://www.envirocarellc.com/#organization';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  // A future-dated post is not public yet, even by direct URL.
  if (!post || !isPublished(post)) notFound();

  // BlogPosting + Breadcrumb JSON-LD.
  // Why: 30 published posts previously shipped with zero structured data, so
  // Google and the AI answer engines (ChatGPT, Perplexity, AI Overviews) had no
  // machine-readable author, date, or publisher signal to cite. This is the
  // single cheapest AEO fix available on the blog.
  const schema = post
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BlogPosting',
            '@id': `${SITE}/blog/${post.slug}#article`,
            mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/blog/${post.slug}` },
            headline: post.title.slice(0, 110),
            description: post.metaDescription,
            image: `${SITE}${post.heroImage ? post.heroImage.og : getBlogVisual(post).src}`,
            articleSection: post.category,
            wordCount: post.body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length,
            timeRequired: `PT${post.readMinutes}M`,
            inLanguage: 'en-US',
            datePublished: post.publishedAt,
            dateModified: post.updatedAt ?? post.publishedAt,
            author: ['EnviroCare, LLC', 'EnviroCare Pest Services'].includes(post.author)
              ? { '@type': 'Organization', '@id': ORGANIZATION_ID }
              : {
                  '@type': 'Person',
                  name: post.author,
                  worksFor: { '@id': ORGANIZATION_ID },
                },
            // Reference the canonical Organization node emitted by app/layout.tsx
            // (name, legalName, logo) instead of a partial node with a
            // different name. Same fix as #179 on service/office pages.
            publisher: { '@id': ORGANIZATION_ID },
            isPartOf: { '@type': 'Blog', '@id': `${SITE}/blog#blog`, name: 'EnviroCare Pest Control Blog' },
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${SITE}/blog/${post.slug}#breadcrumb`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
              { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE}/blog/${post.slug}` },
            ],
          },
        ],
      }
    : null;

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      <BlogPostPage slug={slug} />
      {slug === 'mosquito-season-birmingham-al' && (<section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Estimating a Birmingham backyard mosquito plan</h2>
        <p style={{ marginTop: '0.8rem' }}>Ask for the first and last treatment dates and how many treatments remain this season. EnviroCare’s mosquito program runs eight treatments from March through October at a monthly price confirmed for your yard, with ACH payments spread evenly across the year. If you start in June, compare the treatments remaining with the same dates on any other quote. Confirm whether shaded fence lines and the plants around your patio are included.</p>
      </section>)}
      {slug === 'termite-bond-alabama-explained' && (<section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Taking over a termite bond in Birmingham or Huntsville</h2>
        <p style={{ marginTop: '0.8rem' }}>Before closing, ask the current provider whether the agreement transfers to the buyer. Request the transfer deadline, inspection requirement, fee and next renewal date in writing. Add any transfer fee to the renewal due during your first year to compare with a new plan.</p>
        <p style={{ marginTop: '0.8rem' }}>Retreatment pays for another treatment under the agreement. Repair coverage addresses qualifying damage. Ask the provider to identify existing damage, excluded areas, repair limits and any inspection requirements that could affect a future claim.</p>
      </section>)}
    </>
  );
}
