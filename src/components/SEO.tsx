import { Helmet } from "react-helmet-async";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
}

const SITE_URL = "https://pawanchauhan.github.io/Portfolio/";

const DEFAULT_TITLE = "Pawan Chauhan | Meta & Google Lead Gen · Web Design · Real Estate";
const DEFAULT_DESCRIPTION =
  "Five years of expertise in Meta & Google Ads lead generation, high-converting website design, content creation, and Gurugram real estate consulting.";
const DEFAULT_KEYWORDS =
  "Pawan Chauhan, Meta Ads Lead Generation, Google Ads Specialist, Website Designing, Conversion Landing Pages, Digital Marketing Strategist, Performance Marketing, CRM Lead Automation, Gurugram Real Estate Consultant, Content Creator";

/**
 * Per-route meta. index.html carries the same tags marked data-rh, so Helmet replaces them
 * instead of adding a second set, and the structured data lives only in index.html.
 * Mount it on every route so leaving a project page restores the home title.
 */
const SEO = ({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  image = `${SITE_URL}og-image.jpg?v=3`,
  url = SITE_URL,
  type = "website",
}: SEOProps) => {
  const fullTitle = title === DEFAULT_TITLE ? title : `${title} | Pawan Chauhan`;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={DEFAULT_KEYWORDS} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </Helmet>
  );
};

export default SEO;
