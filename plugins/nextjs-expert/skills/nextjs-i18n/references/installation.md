---
name: installation
description: Installation and initial configuration of next-intl with a SOLID structure
when-to-use: add i18n, new multilingual project, initial setup, configuration
keywords: setup, bun add, package, messages, routing, configuration
priority: high
requires: routing-setup.md
related: core-library.md, plugin.md
---

# next-intl Installation

## When to Use

- New multilingual Next.js project
- Adding i18n to existing project
- Need full-featured i18n (ICU, pluralization, formatting)

## Why next-intl

| Feature | next-intl | DIY |
|---------|-----------|-----|
| ICU format | Yes | Manual |
| Pluralization | Built-in | Manual |
| Type safety | Yes | Manual |
| Client hooks | Yes | No |

## Install

```bash
bun add next-intl
```

**Security: patched minimum.** Use `next-intl` 4.16.3 or later (current 4.17.2). 4.16.3 (advisories of 2026-12-03) fixes a denial of service through a long `Accept-Language` header in locale detection (GHSA-xg96-vg5r-gpm6, high), open redirects via the request path in the middleware (GHSA-7xw8-3j9f-x635) and via route params in the navigation APIs (GHSA-wwc5-pjwh-8r8x), and slow matching of localized pathnames (GHSA-8xj9-697w-gg46). Full list: https://github.com/amannn/next-intl/security/advisories. 4.17.1 moved precompiled messages to `@eloqnt/icu-minify` (add it to dependencies only if you precompile manually): https://github.com/amannn/next-intl/releases

## SOLID Project Structure

```
src/
├── app/[locale]/
│   ├── layout.tsx
│   └── page.tsx
├── modules/cores/i18n/
│   ├── src/
│   │   ├── config/
│   │   │   └── routing.ts
│   │   ├── interfaces/
│   │   │   └── i18n.interface.ts
│   │   └── services/
│   │       └── request.ts
│   └── messages/
│       ├── en.json
│       └── es.json
└── proxy.ts
```

## 1. Messages (JSON)

```json
// modules/cores/i18n/messages/en.json
{
  "HomePage": { "title": "Hello world!", "about": "Go to the about page" }
}
```

## 2. Request Config

```typescript
// modules/cores/i18n/src/services/request.ts
// Reads the `[locale]` root segment with next/root-params (Next.js 16.3+, root layout at
// app/[locale]/layout.tsx). The old `requestLocale` parameter is deprecated in next-intl 4.
import * as rootParams from 'next/root-params'
import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { routing } from '../config/routing'

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {  // an explicit override from the caller wins
    const paramValue = await rootParams.locale()
    if (!hasLocale(routing.locales, paramValue)) notFound()
    locale = paramValue
  }
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default
  }
})
```

## 3. next.config.ts

```typescript
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./modules/cores/i18n/src/services/request.ts')

export default withNextIntl({
  // Other Next.js config
})
```

## 4. Minimal Example

```typescript
// app/[locale]/page.tsx
import { useTranslations } from 'next-intl'

export default function HomePage() {
  const t = useTranslations('HomePage')
  return <h1>{t('title')}</h1>
}
```
