import { reading } from './guide-paths.js';
import { posts, routePath } from './page-content.js';
import React from 'react';
import { serviceEstimatePath, servicePagePath, servicePages } from './service-pages.js';
import { EditorialLinks } from './EditorialContent.jsx';

export const ServiceLinks = ({ slugs = Object.keys(servicePages) }) => (
  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
    {slugs.map(slug => (
      <li key={slug}>
        <a href={servicePagePath(slug)} className="block rounded-xl border border-[#DDD] bg-white px-4 py-3 font-semibold text-[#994500] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2">
          {servicePages[slug].heading}
        </a>
      </li>
    ))}
  </ul>
);

export default function ServiceLandingPage({ page, logo, analytics }) {
  const slug = Object.keys(servicePages).find(k=>servicePages[k]===page);
  const pricingPath = serviceEstimatePath(page);
  return (
    <div className="min-h-screen bg-white text-[#121212] antialiased">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Skip to main content</a>
      <header className="border-b border-[#FF8500]/30 bg-[#121212] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <a href="/" aria-label="Learnify Home" className="inline-flex rounded-lg bg-white px-3 py-2">{logo}</a>
          <nav aria-label="Service navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <a href="/services/" className="hover:underline">Services</a>
            <a href="/portfolio/" className="hover:underline">Portfolio</a>
            <a href="/pricing/" className="hover:underline">Pricing</a>
            <a href="/blog/" className="hover:underline">Blog</a>
            <a href="/contact/" className="hover:underline">Contact</a>
          </nav>
        </div>
      </header>
      <main id="main-content">
        <section className="border-b border-orange-100 bg-[#FFF6EC] px-5 py-14 sm:py-20">
          <div className="mx-auto max-w-4xl">
            <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">{page.heading}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#404040]">{page.intro}</p>
            <p className="mt-4 font-bold text-[#994500]">{page.rate}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={page.quotePath} className="rounded-xl bg-[#FF8500] px-5 py-3 font-bold hover:bg-[#FFAA45]">Request a project quote</a>
              <a href="/portfolio/#documentary-samples" className="rounded-xl border border-[#994500] px-5 py-3 font-bold text-[#994500] hover:bg-white">View Portfolio</a>
              <a href={pricingPath} className="inline-flex min-h-[44px] items-center px-2 font-semibold text-[#994500] underline underline-offset-4">Calculate Pricing</a>
            </div>
          </div>
        </section>
        <div className="mx-auto max-w-4xl space-y-8 px-5 py-12">
          {page.sections.map(([heading, copy]) => (
            <section key={heading}>
              <h2 className="font-heading text-xl font-bold">{heading}</h2>
              <p className="mt-2 max-w-3xl leading-relaxed text-[#404040]">{copy}</p>
            </section>
          ))}
          <section aria-labelledby="service-resources">
            <h2 id="service-resources" className="font-heading text-xl font-bold">Prepare for your project</h2>
            <EditorialLinks links={[...page.resources, [pricingPath, 'Compare packages and calculate your estimate']]} />
          </section>
          <section aria-labelledby="buyer-reading">
            <h2 id="buyer-reading" className="font-heading text-xl font-bold">Guides for choosing an editor</h2>
            <EditorialLinks links={(reading[slug] || []).map(k=>[routePath(k),posts[k].heading])} />
          </section>
          <section aria-labelledby="related-services" className="border-t border-[#DDD] pt-7">
            <h2 id="related-services" className="font-heading text-xl font-bold">Related services</h2>
            <ServiceLinks slugs={page.related} />
          </section>
        </div>
      </main>
      <footer className="bg-[#121212] px-5 py-7 text-sm text-[#D4D4D4]">
        <div className="mx-auto flex max-w-4xl flex-wrap justify-between gap-4">
          <a href="/" className="font-bold text-white">Learnify</a>
          {analytics}
        </div>
      </footer>
    </div>
  );
}
