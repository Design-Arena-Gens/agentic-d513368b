# Web APIfy

Convert any website into a fully functional API with web scraping and interaction capabilities.

## 🚀 Live Demo

**Production URL:** https://agentic-d513368b.vercel.app

## Features

- **Fetch Content**: Extract HTML, metadata, links, forms, and images from any website
- **Interact with Elements**: Simulate clicks, typing, form submissions, and other interactions
- **Extract Structured Data**: Pull out headings, paragraphs, lists, and custom selectors
- **Screenshot Support**: Capture visual representations of web pages

## API Usage

### Endpoint

```
POST https://agentic-d513368b.vercel.app/api/proxy
```

### Request Format

```json
{
  "url": "https://example.com",
  "action": "fetch" | "interact" | "extract" | "screenshot",
  "interactions": [...],
  "extractSelectors": {...}
}
```

### Example: Fetch Website Content

```bash
curl -X POST https://agentic-d513368b.vercel.app/api/proxy \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "action": "fetch"
  }'
```

## Technology Stack

- Next.js 14 with App Router
- Cheerio for HTML parsing
- TypeScript
- Vercel Serverless

## License

MIT
