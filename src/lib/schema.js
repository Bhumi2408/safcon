// JSON-LD builders. Everything is derived from src/data, so editing a product, post,
// FAQ or contact detail updates the structured data automatically.
import { contact, siteUrl, socials } from "@/data/site";
import { mapSrc } from "@/data/content";

const abs = (path = "/") => (path.startsWith("http") ? path : `${siteUrl}${path === "/" ? "" : path}`);

const decode = (s) =>
  s
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&#8216;/g, "‘")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#215;/g, "×")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;|&#038;/g, "&");

export const stripHtml = (html = "") =>
  decode(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();

const ORG_ID = `${siteUrl}/#organization`;
const BUSINESS_ID = `${siteUrl}/#localbusiness`;

// lat/lng read from the Google Maps embed URL (…!2d<lng>!3d<lat>…)
function geo() {
  const lng = mapSrc.match(/!2d(-?[\d.]+)/)?.[1];
  const lat = mapSrc.match(/!3d(-?[\d.]+)/)?.[1];
  return lat && lng ? { "@type": "GeoCoordinates", latitude: Number(lat), longitude: Number(lng) } : undefined;
}

function postalAddress() {
  // "A-66, Sector 8, Noida 201301, Uttar Pradesh, India"
  const [street, sector, cityPin, region, country] = contact.address.split(",").map((s) => s.trim());
  const [, city, pin] = cityPin.match(/^(.*?)\s+(\d{6})$/) || [null, cityPin, ""];
  return {
    "@type": "PostalAddress",
    streetAddress: `${street}, ${sector}`,
    addressLocality: city,
    addressRegion: region,
    postalCode: pin,
    addressCountry: country === "India" ? "IN" : country,
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: contact.company,
    alternateName: "Safcon Food Machines",
    url: abs("/"),
    logo: abs("/images/logo.png"),
    email: contact.email,
    telephone: contact.phone,
    address: postalAddress(),
    sameAs: socials.map((s) => s.href),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: contact.phone,
      email: contact.email,
      contactType: "sales",
      areaServed: "IN",
      availableLanguage: ["en", "hi"],
    },
  };
}

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: contact.company,
    url: abs("/"),
    image: abs("/images/logo.png"),
    logo: abs("/images/logo.png"),
    email: contact.email,
    telephone: contact.phone,
    address: postalAddress(),
    geo: geo(),
    hasMap: mapSrc,
    areaServed: "IN",
    parentOrganization: { "@id": ORG_ID },
    sameAs: socials.map((s) => s.href),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: abs("/"),
    name: "Safcon Food Machines",
    publisher: { "@id": ORG_ID },
  };
}

// crumbs: [{ name, path }] — "Home" is added automatically
export function breadcrumbSchema(crumbs) {
  const items = [{ name: "Home", path: "/" }, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })),
  };
}

export function webPageSchema(type, { name, description, path }) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: abs(path),
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": ORG_ID },
  };
}

// FAQs from [{ q, a }] (a may be HTML). Returns null when empty so pages can skip it.
export function faqSchema(items) {
  const list = items
    .map(({ q, a }) => ({ q: stripHtml(q).replace(/^(Q?\d+[.)]\s*)/i, ""), a: stripHtml(a) }))
    .filter((f) => f.q && f.a);
  if (!list.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: list.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

// Finds FAQs inside rich-text HTML. Only the part after a "FAQs" / "Frequently Asked Questions"
// heading is read, so ordinary question-style section titles are never marked up as FAQs.
// Each bold text ending in "?" is a question; its answer is everything up to the next question
// (or the next heading), so <p>, <br> and <li> layouts all work.
export function extractFaqs(html = "") {
  const start = html.search(/<(h[1-6]|p)>\s*(<(strong|b)>)?\s*([^<]{0,20}\s)?(FAQs?|Frequently Asked Questions)\b/i);
  if (start < 0) return [];
  let section = html.slice(start);
  // the FAQ block ends at the next heading of the same or a higher level than the FAQ heading
  // (any heading when FAQs is a bold paragraph), or at a paragraph that is entirely bold and not a
  // question (e.g. "<p><b>Conclusion</b></p>"). Question headings ending in "?" never end it.
  const level = Number(section.match(/^<h([1-6])/)?.[1] || 6);
  const firstTagEnd = section.indexOf(">") + 1;
  const end = [...section.slice(firstTagEnd).matchAll(/<h([1-6])[\s>]([\s\S]*?)<\/h\1>|<p>\s*<(strong|b)>((?:(?!<\/?(?:strong|b)>)[\s\S])*?)<\/\3>\s*<\/p>/g)].find((m) =>
    m[1]
      ? Number(m[1]) <= level && !stripHtml(m[2]).endsWith("?")
      : !stripHtml(m[4]).endsWith("?") && !/^(FAQs?|Frequently Asked Questions)$/i.test(stripHtml(m[4]))
  );
  if (end) section = section.slice(0, firstTagEnd + end.index);
  // a question is bold text or a heading ending in "?"; its answer runs to the next question
  const questions = [...section.matchAll(/<(strong|b|h[1-6])>([\s\S]*?)<\/\1>/g)].filter((m) => stripHtml(m[2]).endsWith("?"));
  return questions
    .map((m, i) => {
      const from = m.index + m[0].length;
      let body = section.slice(from, questions[i + 1]?.index ?? section.length);
      const heading = body.search(/<h[1-6][\s>]/);
      if (heading >= 0) body = body.slice(0, heading);
      return { q: stripHtml(m[2]), a: stripHtml(body) };
    })
    .filter((f) => f.a);
}

// Spec table rows (<td>label</td><td>value</td>) -> [[label, value]]
export function extractSpecs(html = "") {
  return [...html.matchAll(/<tr>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<\/tr>/g)].map((m) => [stripHtml(m[1]), stripHtml(m[2])]);
}

export function productSchema(product) {
  const specs = extractSpecs(product.short);
  const description =
    product.seo?.description || stripHtml(product.description).slice(0, 300) || stripHtml(product.short).slice(0, 300) || product.title;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${abs(`/product/${product.slug}`)}#product`,
    name: product.title,
    description,
    image: [abs(product.image)],
    url: abs(`/product/${product.slug}`),
    category: "Food Processing Machinery",
    brand: { "@type": "Brand", name: "Safcon" },
    manufacturer: { "@id": ORG_ID },
    ...(specs.length && {
      additionalProperty: specs.map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
    }),
  };
}

export function productListSchema(products) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Products",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: abs(`/product/${p.slug}`),
      name: p.title,
      image: abs(p.image),
    })),
  };
}

const withoutContext = ({ "@context": _, ...rest }) => rest;

const parseIsoDate = (value) => {
  if (!value) return undefined;
  const date = new Date(`${value} 00:00:00 GMT+0530`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const countWords = (html = "") => {
  const text = stripHtml(html);
  return text ? text.split(/\s+/).length : undefined;
};

export function blogPostingSchema(post) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo?.description || post.excerpt,
    image: [abs(post.image)],
    url: abs(`/blog/${post.slug}`),
    mainEntityOfPage: abs(`/blog/${post.slug}`),
    datePublished: parseIsoDate(post.date),
    dateModified: parseIsoDate(post.modifiedDate || post.date),
    author: { "@type": "Organization", name: post.author, url: abs("/") },
    publisher: { "@id": ORG_ID },
    // optional per-post extras (keywords, about, articleSection, inLanguage, description…)
    ...post.schema,
  };
}

export function blogPostPageSchema(post) {
  const path = `/blog/${post.slug}`;
  const pageUrl = abs(path);
  const imageUrl = abs(post.image);
  const imageId = `${pageUrl}#primaryimage`;
  const webPageId = `${pageUrl}#webpage`;
  const articleId = `${pageUrl}#article`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const datePublished = parseIsoDate(post.date);
  const dateModified = parseIsoDate(post.modifiedDate || post.date);
  const faqs = faqSchema(extractFaqs(post.content));
  const priceList = priceListSchema(post);

  const graph = [
    withoutContext(organizationSchema()),
    withoutContext(localBusinessSchema()),
    withoutContext(websiteSchema()),
    {
      "@type": "ImageObject",
      "@id": imageId,
      url: imageUrl,
      contentUrl: imageUrl,
      ...(post.imageWidth && { width: post.imageWidth }),
      ...(post.imageHeight && { height: post.imageHeight }),
      caption: post.imageCaption || post.title,
    },
    {
      ...withoutContext(
        breadcrumbSchema([
          { name: "Blog", path: "/blog" },
          { name: post.title, path },
        ])
      ),
      "@id": breadcrumbId,
    },
    {
      "@type": "WebPage",
      "@id": webPageId,
      url: pageUrl,
      name: post.seo?.title || post.title,
      description: post.seo?.description || post.excerpt,
      inLanguage: post.schema?.inLanguage || "en-IN",
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: { "@id": ORG_ID },
      primaryImageOfPage: { "@id": imageId },
      image: { "@id": imageId },
      thumbnailUrl: imageUrl,
      datePublished,
      dateModified,
      breadcrumb: { "@id": breadcrumbId },
      mainEntity: { "@id": articleId },
      potentialAction: [{ "@type": "ReadAction", target: [pageUrl] }],
    },
    {
      "@type": "BlogPosting",
      "@id": articleId,
      isPartOf: { "@id": webPageId },
      mainEntityOfPage: { "@id": webPageId },
      headline: post.title,
      description: post.seo?.description || post.excerpt,
      image: { "@id": imageId },
      thumbnailUrl: imageUrl,
      url: pageUrl,
      datePublished,
      dateModified,
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      inLanguage: "en-IN",
      wordCount: countWords(post.content),
      ...(priceList && { mentions: { "@id": priceList["@id"] } }),
      ...post.schema,
    },
    ...(priceList ? [withoutContext(priceList)] : []),
    ...(faqs
      ? [
          {
            ...withoutContext(faqs),
            "@id": `${pageUrl}#faq`,
            isPartOf: { "@id": webPageId },
          },
        ]
      : []),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

// A post's price list ({ name, offerPath, items: [{ name, description, capacity, price | lowPrice+highPrice }] })
// -> ItemList of Products with INR offers. Returns null for posts without one.
export function priceListSchema(post) {
  const list = post.priceList;
  if (!list?.items?.length) return null;
  const offerUrl = abs(list.offerPath || "/products");
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${abs(`/blog/${post.slug}`)}#price-list`,
    name: list.name,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: list.items.length,
    itemListElement: list.items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Product",
        name: it.name,
        description: it.description,
        brand: { "@type": "Brand", name: "Safcon" },
        manufacturer: { "@id": ORG_ID },
        additionalProperty: { "@type": "PropertyValue", name: "Production Capacity", value: it.capacity, unitText: "kg/hr" },
        offers:
          it.price != null
            ? { "@type": "Offer", price: it.price, priceCurrency: "INR", url: offerUrl, seller: { "@id": ORG_ID } }
            : { "@type": "AggregateOffer", lowPrice: it.lowPrice, highPrice: it.highPrice, priceCurrency: "INR", url: offerUrl, seller: { "@id": ORG_ID } },
      },
    })),
  };
}

export function blogSchema(posts) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Safcon Food Machines Blog",
    url: abs("/blog"),
    publisher: { "@id": ORG_ID },
    blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: abs(`/blog/${p.slug}`) })),
  };
}

// Full connected @graph for a root-level landing page built from structured data
// (src/data/macaroniMachineNoida.js). Every section of the page is represented, and every
// entity links back to the WebPage, so Google reads it as one page about one business.
export function landingPageGraph(page, products) {
  const pageUrl = abs(page.path);
  const id = (frag) => `${pageUrl}#${frag}`;
  const imageUrl = abs(page.image.src);
  const productBySlug = (slug) => products.find((p) => p.slug === slug);
  const featured = page.products.map(productBySlug).filter(Boolean);
  const specProduct = productBySlug(page.specProduct);
  const specs = specProduct ? extractSpecs(specProduct.short) : [];
  const text = (parts) => stripHtml([parts].flat().filter(Boolean).join(" "));
  const brand = { "@type": "Brand", name: "Safcon" };
  const areaServed = [
    { "@type": "City", name: "Noida" },
    { "@type": "City", name: "Greater Noida" },
    { "@type": "City", name: "Ghaziabad" },
    { "@type": "City", name: "Delhi" },
    { "@type": "AdministrativeArea", name: "Delhi NCR" },
    { "@type": "State", name: "Uttar Pradesh" },
    { "@type": "Country", name: "India" },
  ];
  // a titled list of points (applications, buying factors, …) as an ItemList
  const itemList = (frag, name, description, items) => ({
    "@type": "ItemList",
    "@id": id(frag),
    name: stripHtml(name),
    ...(description && { description: text(description) }),
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: stripHtml(typeof it === "string" ? it : it.title),
      ...(typeof it !== "string" && { description: text(it.paragraphs || it.text) }),
    })),
  });

  const sections = [
    ["about", page.about.title],
    ["machinery", page.machinery.title],
    ["why-choose", page.whyChoose.title],
    ["process", page.process.title],
    ["buying-guide", page.selection.title],
    ["applications", page.applications.title],
    ["price", page.price.title],
    ["business-planning", page.business.title],
    ["why-noida", page.noida.title],
    ["product-range", page.range.title],
    ["faq", "Frequently Asked Questions"],
    ["contact", page.contact.title],
  ];

  const graph = [
    withoutContext(organizationSchema()),
    {
      ...withoutContext(localBusinessSchema()),
      image: [imageUrl, abs("/images/logo.png")],
      description: text(page.intro.slice(0, 2)),
      areaServed,
      knowsAbout: ["Macaroni making machines", "Pasta making machines", "Pasta extruders", "Pasta dryers", "Food processing machinery"],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: page.contact.phone,
        email: page.contact.email,
        contactType: "sales",
        areaServed: "IN",
        availableLanguage: ["en", "hi"],
      },
      hasOfferCatalog: { "@id": id("product-range") },
    },
    withoutContext(websiteSchema()),
    {
      "@type": "ImageObject",
      "@id": id("primaryimage"),
      url: imageUrl,
      contentUrl: imageUrl,
      width: page.image.width,
      height: page.image.height,
      caption: page.image.alt,
      name: page.image.alt,
      inLanguage: "en-IN",
      creditText: "Safcon Food Machines Pvt. Ltd.",
      copyrightHolder: { "@id": ORG_ID },
      contentLocation: { "@id": BUSINESS_ID },
    },
    { ...withoutContext(breadcrumbSchema([{ name: page.name, path: page.path }])), "@id": id("breadcrumb") },
    {
      "@type": "CollectionPage",
      "@id": id("webpage"),
      url: pageUrl,
      name: page.seo.title,
      headline: page.name,
      description: page.seo.description,
      keywords: page.seo.keywords.join(", "),
      inLanguage: "en-IN",
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: [{ "@id": BUSINESS_ID }, { "@id": id("service") }],
      publisher: { "@id": ORG_ID },
      primaryImageOfPage: { "@id": id("primaryimage") },
      image: { "@id": id("primaryimage") },
      thumbnailUrl: imageUrl,
      breadcrumb: { "@id": id("breadcrumb") },
      mainEntity: { "@id": id("featured-products") },
      mentions: [{ "@id": id("product") }, { "@id": id("howto") }, { "@id": id("faq") }],
      significantLink: [...new Set([...featured.map((p) => abs(`/product/${p.slug}`)), ...page.range.items.map(([, href]) => abs(href)), abs("/contact-us")])],
      hasPart: sections.map(([frag, name]) => ({ "@type": "WebPageElement", "@id": id(`section-${frag}`), name: stripHtml(name) })),
      potentialAction: [
        { "@type": "ReadAction", target: [pageUrl] },
        { "@type": "CommunicateAction", name: page.contact.cta, target: abs("/contact-us"), recipient: { "@id": BUSINESS_ID } },
      ],
    },
    // the machine in the hero image + its technical specification table
    ...(specProduct
      ? [
          {
            "@type": "Product",
            "@id": id("product"),
            name: specProduct.title,
            description: specProduct.seo?.description || text(specProduct.description).slice(0, 300),
            url: abs(`/product/${specProduct.slug}`),
            image: [imageUrl, abs(specProduct.image)],
            category: "Food Processing Machinery > Pasta & Macaroni Machines",
            brand,
            manufacturer: { "@id": ORG_ID },
            countryOfOrigin: { "@type": "Country", name: "India" },
            material: specs.find(([l]) => /material/i.test(l))?.[1],
            subjectOf: { "@id": id("webpage") },
            additionalProperty: specs.map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
          },
        ]
      : []),
    // featured product cards
    {
      "@type": "ItemList",
      "@id": id("featured-products"),
      name: "Featured Macaroni and Pasta Machines",
      numberOfItems: featured.length,
      itemListElement: featured.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: abs(`/product/${p.slug}`),
        item: {
          "@type": "Product",
          name: p.title,
          url: abs(`/product/${p.slug}`),
          image: abs(p.image),
          description: p.seo?.description || text(p.description).slice(0, 300) || p.title,
          brand,
          manufacturer: { "@id": ORG_ID },
        },
      })),
    },
    // what the business offers, with the machinery section as its catalogue
    {
      "@type": "Service",
      "@id": id("service"),
      name: page.name,
      serviceType: "Macaroni and pasta making machine manufacturing and supply",
      description: text(page.about.paragraphs),
      provider: { "@id": BUSINESS_ID },
      brand,
      areaServed,
      audience: page.applications.items.map((a) => ({ "@type": "BusinessAudience", audienceType: a.title, description: a.text })),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        "@id": id("machinery"),
        name: page.machinery.title,
        description: text(page.machinery.paragraphs),
        itemListElement: page.machinery.items.map((m, i) => ({
          "@type": "Offer",
          position: i + 1,
          url: abs(m.href),
          seller: { "@id": BUSINESS_ID },
          itemOffered: {
            "@type": "Product",
            name: m.title,
            url: abs(m.href),
            description: text(m.paragraphs),
            brand,
            manufacturer: { "@id": ORG_ID },
            ...(m.list && {
              additionalProperty: m.list.map((value) => ({ "@type": "PropertyValue", name: m.listTitle.replace(/:$/, ""), value: stripHtml(value) })),
            }),
          },
        })),
      },
      termsOfService: text(page.price.closing),
    },
    // "Our Product Range"
    {
      "@type": "OfferCatalog",
      "@id": id("product-range"),
      name: page.range.title,
      description: text([page.range.text, page.range.note]),
      numberOfItems: page.range.items.length,
      itemListElement: page.range.items.map(([name, href], i) => ({
        "@type": "Offer",
        position: i + 1,
        url: abs(href),
        seller: { "@id": BUSINESS_ID },
        itemOffered: { "@type": "Product", name, url: abs(href), brand, manufacturer: { "@id": ORG_ID } },
      })),
    },
    // "How Does a Commercial Macaroni Making Machine Work?"
    {
      "@type": "HowTo",
      "@id": id("howto"),
      name: page.process.title,
      description: text(page.process.paragraphs),
      image: { "@id": id("primaryimage") },
      supply: [{ "@type": "HowToSupply", name: "Semolina or suitable wheat flour" }, { "@type": "HowToSupply", name: "Water" }],
      tool: page.machinery.items.map((m) => ({ "@type": "HowToTool", name: m.title })),
      step: page.process.items.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: s.title.replace(/^Step \d+:\s*/, ""),
        text: text(s.paragraphs),
        url: `${id("section-process")}-step-${i + 1}`,
      })),
    },
    itemList("why-choose", page.whyChoose.title, page.whyChoose.paragraphs, page.whyChoose.items),
    itemList("buying-guide", page.selection.title, page.selection.paragraphs, page.selection.items),
    itemList("applications", page.applications.title, [...page.applications.paragraphs, page.applications.closing], page.applications.items),
    itemList("price-factors", page.price.title, [...page.price.paragraphs, ...page.price.closing], page.price.list),
    itemList("business-planning", page.business.title, page.business.paragraphs, page.business.items),
    itemList("why-noida", page.noida.title, [...page.noida.paragraphs, page.noida.closing], page.noida.list),
    {
      ...withoutContext(faqSchema(page.faqs)),
      "@id": id("faq"),
      name: "Frequently Asked Questions",
      isPartOf: { "@id": id("webpage") },
      inLanguage: "en-IN",
    },
  ];

  // every entity in the graph belongs to this page
  for (const node of graph.slice(3)) if (node["@id"] !== id("webpage") && !node.isPartOf) node.isPartOf = { "@id": id("webpage") };

  return { "@context": "https://schema.org", "@graph": graph };
}
