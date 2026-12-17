import { Helmet } from "react-helmet-async";
import { PROFILE } from "@/data/profile";
import { getExperienceYears } from "@/lib/elapsed";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
}

const SITE_URL = "https://mrpawanchauhan.com/";
const YEARS = getExperienceYears(PROFILE.careerStart);

const DEFAULT_TITLE = "Mr. Pawan Chauhan | Ads & Performance Marketing Specialist · Lead Generation & Web Design";
const DEFAULT_DESCRIPTION = `Mr. Pawan Chauhan is an Ads & Performance Marketing Specialist with ${YEARS}+ years of expertise in Meta & Google Ads lead generation, high-converting website design, Fintech, and Gurugram real estate consulting.`;
const DEFAULT_KEYWORDS =
  "Mr Pawan Chauhan, Pawan Chauhan, Ads and Performance Marketing Specialist, Meta Ads Lead Generation, Google Ads Specialist, Business Lead Generation, Website Designing, Conversion Landing Pages, Fintech Marketing, Digital Marketing Strategist, CRM Lead Automation, Gurugram Real Estate Consultant";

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
