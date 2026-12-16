import Image from "next/image";
import Link from "next/link";
import PageBanner from "@/components/PageBanner";
import ProductGrid from "@/components/ProductGrid";
import JsonLd from "@/components/JsonLd";
import Icon from "@/components/Icon";
import Faq from "@/components/Faq";
import EnquiryForm from "@/components/EnquiryForm";
import products from "@/data/products";
import { contact as site } from "@/data/site";
import { extractSpecs, landingPageGraph } from "@/lib/schema";

// Shared look for inline HTML inside the page's copy (links, bold, italics)
const rich = "[&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-accent [&_strong]:font-semibold [&_strong]:text-heading [&_em]:italic";
const body = `text-[16px] leading-[1.8] text-text ${rich}`;
const h2 = "font-heading text-[30px] leading-[1.2] font-bold text-heading md:text-[40px]";
const h3 = "font-heading text-[22px] leading-[1.3] font-bold text-heading md:text-[25px]";
const wrap = "mx-auto w-[90vw] max-w-[1200px]";
const card = "rounded-2xl border border-[#F1E6D2] bg-white p-6 shadow-[0_6px_24px_rgba(34,50,86,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(34,50,86,0.12)] md:p-8";

const Html = ({ as: Tag = "p", html, className = body }) => <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;

function Eyebrow({ children, light }) {
  return (
    <p className={`mb-3 inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.18em] uppercase ${light ? "text-brand-light" : "text-accent"}`}>
      <span className={`h-[2px] w-8 ${light ? "bg-brand-light" : "bg-accent"}`} />
      {children}
    </p>
  );
}

function SectionHead({ eyebrow, title, paragraphs = [], light, center = true }) {
  return (
    <div className={`mb-10 md:mb-14 ${center ? "mx-auto max-w-[820px] text-center" : ""}`}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 className={`${h2} ${light ? "text-white" : ""}`} dangerouslySetInnerHTML={{ __html: title }} />
      <div className={`mt-5 space-y-3 ${light ? "text-white/80" : ""}`}>
        {paragraphs.map((p) => (
          <Html key={p} html={p} className={light ? `text-[16px] leading-[1.8] ${rich}` : body} />
        ))}
      </div>
    </div>
  );
}

function CheckList({ items, cols = "", light }) {
  return (
    <ul className={`grid gap-x-6 gap-y-3 ${cols}`}>
      {items.map((li) => (
        <li key={li} className={`flex items-start gap-3 text-[15px] leading-[1.6] ${light ? "text-white/90" : "text-text"}`}>
          <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15">
            <Icon name="check" className="h-2.5 w-2.5 text-accent" />
          </span>
          <span dangerouslySetInnerHTML={{ __html: li }} />
        </li>
      ))}
    </ul>
  );
}

function CallButtons({ phone, phoneHref, email, light }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a href={phoneHref} className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-[15px] font-semibold text-white shadow-lg shadow-accent/25 transition-colors hover:bg-brand">
        <Icon name="phone-alt" className="h-4 w-4" />
        Call: {phone}
      </a>
      <a
        href={`mailto:${email}`}
        className={`inline-flex items-center gap-2 rounded-full border px-6 py-3 text-[15px] font-semibold transition-colors ${
          light ? "border-white/40 text-white hover:bg-white hover:text-navy" : "border-navy/20 text-navy hover:bg-navy hover:text-white"
        }`}
      >
        <Icon name="envelope" className="h-4 w-4" />
        Email: {email}
      </a>
    </div>
  );
}

export default function MacaroniLanding({ page }) {
  const items = page.products.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean);
  const specProduct = products.find((p) => p.slug === page.specProduct);
  const specs = specProduct ? extractSpecs(specProduct.short) : [];
  // headline figures shown as tiles under the image
  const highlights = ["Production Capacity", "Main AC Motor", "Electric Supply", "Included Dies"]
    .map((label) => specs.find(([l]) => l === label))
    .filter(Boolean);
  const { contact } = page;

  return (
    <>
      <JsonLd data={landingPageGraph(page, products)} />
      <PageBanner as="h1" title={page.name} crumb={page.name} />

      {/* Image + technical specification */}
      <section className="bg-gradient-to-b from-[#FFF9ED] to-white pt-4 pb-16 md:pb-24">
        <div className={`${wrap} grid items-start gap-8 lg:grid-cols-2 lg:gap-12`}>
          <div className="lg:sticky lg:top-6">
            <div className="relative overflow-hidden rounded-3xl bg-white p-3 shadow-[0_20px_60px_rgba(34,50,86,0.15)]">
              <Image
                src={page.image.src}
                alt={page.image.alt}
                width={page.image.width}
                height={page.image.height}
                priority
                sizes="(max-width: 1023px) 90vw, 580px"
                className="h-auto w-full rounded-2xl"
              />
              <span className="absolute top-7 left-7 rounded-full bg-navy/90 px-4 py-1.5 text-[13px] font-semibold text-white backdrop-blur">
                Made in Noida, India
              </span>
            </div>
            {highlights.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-4">
                {highlights.map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-[#F1E6D2] bg-white p-4 shadow-[0_6px_24px_rgba(34,50,86,0.06)] md:p-5">
                    <dt className="text-[11px] font-semibold tracking-[0.12em] md:text-[12px] md:tracking-[0.14em] text-accent uppercase">{label}</dt>
                    <dd className="mt-1.5 text-[15px] md:text-[17px] leading-snug font-semibold text-heading">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {specs.length > 0 && (
            <div className="overflow-hidden rounded-3xl border border-[#F1E6D2] bg-white shadow-[0_20px_60px_rgba(34,50,86,0.10)]">
              <div className="bg-gradient-to-r from-navy to-navy-dark px-6 py-5 md:px-8">
                <p className="text-[13px] font-semibold tracking-[0.18em] text-brand-light uppercase">{specProduct.name}</p>
                <h2 className="mt-1 font-heading text-[28px] leading-tight font-bold text-white md:text-[32px]">Technical Specification</h2>
              </div>
              <table className="w-full text-[15px]">
                <tbody>
                  {specs.map(([label, value]) => (
                    <tr key={label} className="border-b border-[#F3EEE4] last:border-0 odd:bg-[#FFFCF6]">
                      <th scope="row" className="w-[45%] px-6 py-3 text-left font-semibold text-heading md:px-8">
                        {label}
                      </th>
                      <td className="px-6 py-3 text-text md:px-8">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap items-center gap-3 border-t border-[#F3EEE4] bg-[#FFF9ED] px-6 py-5 md:px-8">
                <Link href="/contact-us" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-brand">
                  Get a Quote
                  <Icon name="long-arrow-alt-right" className="h-4 w-4" />
                </Link>
                <Link href={`/product/${specProduct.slug}`} className="text-[15px] font-semibold text-navy underline-offset-4 hover:underline">
                  View full product details
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Intro */}
      <section className="pb-16 md:pb-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-center`}>
          <div className="space-y-5">
            {page.intro.map((p) => (
              <Html key={p} html={p} className={`${body} first:text-[18px] first:leading-[1.75]`} />
            ))}
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy to-navy-dark p-8 text-white md:p-10">
            <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-accent/20 blur-2xl" aria-hidden="true" />
            <p className="relative font-heading text-[26px] leading-tight font-bold md:text-[30px]">{page.introCta.title}</p>
            <p className="relative mt-4 text-[16px] leading-[1.7] text-white/80">{page.introCta.text}</p>
            <div className="relative mt-7">
              <CallButtons phone={contact.phone} phoneHref={contact.phoneHref} email={contact.email} light />
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="section-about" className="bg-[#FFF9ED] py-16 md:py-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.5fr]`}>
          <div>
            <Eyebrow>About Safcon</Eyebrow>
            <h2 className={h2} dangerouslySetInnerHTML={{ __html: page.about.title }} />
            <div className="mt-6 h-1 w-20 rounded-full bg-accent" />
          </div>
          <div className="space-y-4">
            {page.about.paragraphs.map((p) => (
              <Html key={p} html={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="pt-16 md:pt-24">
        <div className={`${wrap} text-center`}>
          <Eyebrow>Featured Machines</Eyebrow>
        </div>
        <ProductGrid products={items} />
      </section>

      {/* Machinery */}
      <section id="section-machinery" className="py-16 md:py-24">
        <div className={wrap}>
          <SectionHead eyebrow="Our Machinery" title={page.machinery.title} paragraphs={page.machinery.paragraphs} />
          <div className="grid gap-6 lg:grid-cols-2">
            {page.machinery.items.map((m, i) => (
              <article key={m.title} className={`${card} ${i === page.machinery.items.length - 1 && i % 2 === 0 ? "lg:col-span-2" : ""}`}>
                <div className="mb-5 flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-brand font-sans text-[20px] font-bold text-white">
                    {i + 1}
                  </span>
                  <h3 className={h3}>
                    <Link href={m.href} className="transition-colors hover:text-accent">
                      {m.title}
                    </Link>
                  </h3>
                </div>
                <div className="space-y-3">
                  {m.paragraphs.map((p) => (
                    <Html key={p} html={p} />
                  ))}
                </div>
                {m.list && (
                  <div className="mt-6 rounded-xl bg-[#FFF9ED] p-5">
                    <p className="mb-3 text-[15px] font-semibold text-heading">{m.listTitle}</p>
                    <CheckList items={m.list} cols="sm:grid-cols-2" />
                  </div>
                )}
                <Link href={m.href} className="mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-accent hover:text-brand">
                  View machine <Icon name="long-arrow-alt-right" className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section id="section-why-choose" className="relative overflow-hidden bg-gradient-to-br from-navy to-navy-dark py-16 md:py-24">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        <div className={`${wrap} relative`}>
          <SectionHead eyebrow="Why Safcon" title={page.whyChoose.title} paragraphs={page.whyChoose.paragraphs} light />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {page.whyChoose.items.map((w) => (
              <div key={w.title} className="rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur transition-colors hover:bg-white/10">
                <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-accent">
                  <Icon name="check" className="h-4 w-4 text-white" />
                </span>
                <h3 className="font-heading text-[23px] leading-[1.3] font-bold text-white">{w.title}</h3>
                <div className="mt-3 space-y-2">
                  {w.paragraphs.map((p) => (
                    <Html key={p} html={p} className={`text-[15px] leading-[1.75] text-white/75 ${rich} [&_a]:text-brand-light`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="section-process" className="py-16 md:py-24">
        <div className={wrap}>
          <SectionHead eyebrow="Working Process" title={page.process.title} paragraphs={page.process.paragraphs} />
          <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {page.process.items.map((s, i) => (
              <li key={s.title} id={`section-process-step-${i + 1}`} className={`${card} relative overflow-hidden`}>
                <span className="absolute -top-4 -right-2 font-heading text-[110px] leading-none font-bold text-accent/10 select-none" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="relative mb-5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-accent text-[15px] font-bold text-accent">{i + 1}</span>
                <h3 className={`${h3} relative`}>{s.title}</h3>
                <div className="relative mt-3 space-y-2">
                  {s.paragraphs.map((p) => (
                    <Html key={p} html={p} className={`text-[15px] leading-[1.75] text-text`} />
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Selection guide */}
      <section id="section-buying-guide" className="bg-[#FFF9ED] py-16 md:py-24">
        <div className={wrap}>
          <SectionHead eyebrow="Buying Guide" title={page.selection.title} paragraphs={page.selection.paragraphs} />
          <div className="grid gap-6 md:grid-cols-2">
            {page.selection.items.map((s) => (
              <div key={s.title} className={`${card} border-l-4 border-l-accent`}>
                <h3 className={h3}>{s.title}</h3>
                <div className="mt-3 space-y-2">
                  {s.paragraphs.map((p) => (
                    <Html key={p} html={p} className="text-[15px] leading-[1.75] text-text" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Applications */}
      <section id="section-applications" className="py-16 md:py-24">
        <div className={wrap}>
          <SectionHead eyebrow="Applications" title={page.applications.title} paragraphs={page.applications.paragraphs} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {page.applications.items.map((a) => (
              <li key={a.title} className={`${card} flex gap-4`}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10">
                  <Icon name="check" className="h-4 w-4 text-accent" />
                </span>
                <div>
                  <p className="text-[17px] font-semibold text-heading">{a.title}:</p>
                  <p className="mt-1 text-[15px] leading-[1.7] text-text">{a.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className={`${body} mx-auto mt-10 max-w-[820px] text-center`}>{page.applications.closing}</p>
        </div>
      </section>

      {/* Price */}
      <section id="section-price" className="bg-[#FFF9ED] py-16 md:py-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-2 lg:items-center`}>
          <div>
            <Eyebrow>Pricing</Eyebrow>
            <h2 className={h2}>{page.price.title}</h2>
            <div className="mt-6 space-y-4">
              {[...page.price.paragraphs, ...page.price.closing].map((p) => (
                <Html key={p} html={p} />
              ))}
            </div>
          </div>
          <div className={`${card} hover:translate-y-0`}>
            <p className="mb-5 text-[17px] font-semibold text-heading">{page.price.listTitle}</p>
            <CheckList items={page.price.list} />
          </div>
        </div>
        <div className={`${wrap} mt-12`}>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-accent to-brand p-8 text-white shadow-xl shadow-accent/20 md:flex-row md:items-center md:p-10">
            <p className="font-heading text-[26px] leading-tight font-bold md:text-[32px]">{page.price.cta}</p>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a href={contact.phoneHref} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-brand transition-colors hover:bg-navy hover:text-white">
                <Icon name="phone-alt" className="h-4 w-4" />
                Call {contact.phone}
              </a>
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 rounded-full border border-white/60 px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-white hover:text-brand">
                <Icon name="envelope" className="h-4 w-4" />
                Email {contact.email}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Business planning */}
      <section id="section-business-planning" className="py-16 md:py-24">
        <div className={wrap}>
          <SectionHead eyebrow="Business Planning" title={page.business.title} paragraphs={page.business.paragraphs} />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {page.business.items.map((b) => (
              <div key={b.title} className={`${card} border-t-4 border-t-accent`}>
                <h3 className={h3}>{b.title}</h3>
                <div className="mt-3 space-y-2">
                  {b.paragraphs.map((p) => (
                    <Html key={p} html={p} className="text-[15px] leading-[1.75] text-text" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Noida */}
      <section id="section-why-noida" className="bg-[#FFF9ED] py-16 md:py-24">
        <div className={`${wrap} grid gap-10 lg:grid-cols-2 lg:items-center`}>
          <div>
            <Eyebrow>Delhi NCR</Eyebrow>
            <h2 className={h2}>{page.noida.title}</h2>
            <div className="mt-6 space-y-4">
              {page.noida.paragraphs.map((p) => (
                <Html key={p} html={p} />
              ))}
              <Html html={page.noida.closing} />
            </div>
          </div>
          <div className={`${card} hover:translate-y-0`}>
            <p className="mb-5 flex items-center gap-2 text-[17px] font-semibold text-heading">
              <Icon name="map-marker-alt" className="h-4 w-4 text-accent" />
              {page.noida.listTitle}
            </p>
            <CheckList items={page.noida.list} />
          </div>
        </div>
      </section>

      {/* Product range */}
      <section id="section-product-range" className="py-16 md:py-24">
        <div className={wrap}>
          <SectionHead eyebrow="Product Range" title={page.range.title} paragraphs={[page.range.text]} />
          <ul className="flex flex-wrap justify-center gap-3">
            {page.range.items.map(([label, href]) => (
              <li key={label}>
                <Link
                  href={href}
                  className="inline-flex items-center gap-2 rounded-full border border-[#F1E6D2] bg-white px-5 py-2.5 text-[15px] font-medium text-heading shadow-sm transition-colors hover:border-accent hover:bg-accent hover:text-white"
                >
                  {label}
                  <Icon name="chevron-right" className="h-3 w-3" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-8 max-w-[820px] text-center text-[14px] text-text/80 italic">{page.range.note}</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="section-faq" className="bg-[#FFF9ED] py-16 md:py-24">
        <div className={`${wrap} max-w-[960px]`}>
          <SectionHead eyebrow="FAQs" title="Frequently Asked Questions" />
          <div className="overflow-hidden rounded-2xl border border-[#F1E6D2] bg-white shadow-[0_6px_24px_rgba(34,50,86,0.06)] [&_button]:px-6 [&_button]:py-5 [&_button]:text-[16px] [&_button]:leading-snug [&_button>svg]:text-accent">
            <Faq items={page.faqs.map((f, i) => ({ q: `${i + 1}. ${f.q}`, a: `<p class="px-[1.6em] leading-[1.8] text-text">${f.a}</p>` }))} />
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="section-contact" className="relative overflow-hidden bg-gradient-to-br from-navy to-navy-dark py-16 md:py-24">
        <div className="absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
        <div className={`${wrap} relative grid gap-10 lg:grid-cols-2`}>
          <div className="text-white">
            <Eyebrow light>Contact Us</Eyebrow>
            <h2 className={`${h2} text-white`}>{contact.title}</h2>
            <div className="mt-6 space-y-3 text-[16px] leading-[1.8] text-white/80">
              {contact.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul className="mt-8 space-y-4 text-[15px]">
              {[
                ["home", "Company", contact.company],
                ["map-marker-alt", "Address", contact.address],
                ["phone-alt", "Phone", <a key="p" href={contact.phoneHref} className="hover:text-brand-light">{contact.phone}</a>],
                ["envelope", "Email", <a key="e" href={`mailto:${contact.email}`} className="hover:text-brand-light">{contact.email}</a>],
                ["chevron-right", "Website", <a key="w" href={contact.website} className="hover:text-brand-light">{contact.website}</a>],
              ].map(([icon, label, value]) => (
                <li key={label} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
                    <Icon name={icon} className="h-4 w-4 text-brand-light" />
                  </span>
                  <span>
                    <span className="block text-[13px] tracking-wider text-white/50 uppercase">{label}:</span>
                    <span className="text-white">{value}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="self-start rounded-3xl bg-white p-6 shadow-2xl md:p-10">
            <h3 className="font-heading text-[28px] leading-tight font-bold text-heading md:text-[34px]">{contact.cta}</h3>
            <div className="-mt-2">
              <EnquiryForm source={`Landing page: ${page.name}`} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
