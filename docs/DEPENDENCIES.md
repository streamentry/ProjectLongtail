# Dependency notes

## Scoped CSS selector parser override

The first release pins Astro 7.5.1 and SVGO 4.1.0 through the lockfile. SVGO's
declared `css-what ^7` range does not include the parser/serializer fixes in
8.1.0. The root package therefore overrides **only the dependency subtree under
SVGO** to `css-what 8.1.0`, including its css-select 6 consumer.

The relevant advisories are:

- [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4)
- [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942)
- [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff)

The [8.0.0 release](https://github.com/fb55/css-what/releases/tag/v8.0.0)
changes packaging to ESM. The [8.1.0 release](https://github.com/fb55/css-what/releases/tag/v8.1.0)
contains the security corrections. Node 24.24.0, the supported runtime for this
repository, supports the required module loading behavior.

Before applying the override, an isolated comparison exercised selector-bearing
SVG optimization with classes, IDs, attributes, child selectors, `:not`, and
`:nth-child`. All three outputs matched the prior stack byte for byte. Deeply
nested parse/stringify and structural-delimiter rejection were also checked.
The project build, typecheck, and release validator cover actual integration.

This is a deliberate compatibility choice, not an assumption that all major
dependency upgrades are interchangeable. It avoids a broader css-select major
upgrade and npm audit's suggested Astro downgrade. Remove the override when
SVGO directly declares a compatible patched parser, then rerun the same gates.

The separately used Cheerio development dependency is not changed by this
override. Production audit results describe the production dependency graph;
they do not claim that all development tools or future versions are free of
vulnerabilities. The deployed site is static and does not run these build tools.
