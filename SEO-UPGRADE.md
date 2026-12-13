# Learnify SEO upgrade

Apply these files to the root of the existing repository, preserving other files. Custom domain root deployment is assumed. No new npm dependencies. Existing quote handlers, CSS classes, assets and analytics consent logic are retained; analytics preferences also appear on standalone page footers.

Run `npm ci` and `npm run build`. Build creates the client bundle and a temporary server bundle, then renders all seven routes into dist. The build fails if a route does not have exactly one H1 or a crawlable services link. GitHub Actions already invokes npm run build. The static HTML uses the same React components as the browser; the browser mounts a fresh interactive React tree rather than hydrating, to avoid date/consent state mismatches. Legacy #/page links redirect to the new path. Existing in-page quote transfers remain in-page.

After successful deployment, test all seven URLs directly and with JavaScript disabled; test legacy links, navigation, quote submission, calculator, modals, mobile layout and analytics preferences. Check sitemap.xml, robots.txt, favicon-96.png, icon-512.png and social-preview.png. Submit sitemap and inspect each URL in Search Console. Check Google-rendered HTML and PageSpeed Insights mobile/desktop. Google controls displayed site name and favicon; updates are not guaranteed or immediate.

Validation limitation: npm dependencies could not be downloaded in the editing environment; production build and browser tests have not run. Do not treat this package as a verified deployment. Review GitHub Actions build before publishing. Existing business copy and dates were not revised.
