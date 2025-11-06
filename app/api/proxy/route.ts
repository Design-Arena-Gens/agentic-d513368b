import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'

interface Interaction {
  type: 'click' | 'type' | 'select' | 'hover' | 'scroll' | 'wait' | 'waitForSelector'
  selector?: string
  value?: string
  duration?: number
}

interface ProxyRequest {
  url: string
  action: 'fetch' | 'interact' | 'screenshot' | 'extract'
  interactions?: Interaction[]
  extractSelectors?: Record<string, string>
}

async function fetchWithCheerio(url: string) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    })

    const html = await response.text()
    const $ = cheerio.load(html)

    // Extract metadata
    const title = $('title').text()
    const description = $('meta[name="description"]').attr('content') || ''
    const links = $('a').map((_, el) => ({
      text: $(el).text().trim(),
      href: $(el).attr('href')
    })).get()

    const forms = $('form').map((_, el) => ({
      action: $(el).attr('action'),
      method: $(el).attr('method'),
      inputs: $(el).find('input, textarea, select').map((_, input) => ({
        name: $(input).attr('name'),
        type: $(input).attr('type'),
        placeholder: $(input).attr('placeholder')
      })).get()
    })).get()

    const images = $('img').map((_, el) => ({
      src: $(el).attr('src'),
      alt: $(el).attr('alt')
    })).get()

    return {
      success: true,
      url,
      title,
      description,
      html: html.substring(0, 5000), // Limit HTML size
      metadata: {
        links: links.slice(0, 20),
        forms: forms.slice(0, 10),
        images: images.slice(0, 20)
      }
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

async function extractData(url: string, selectors?: Record<string, string>) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })

    const html = await response.text()
    const $ = cheerio.load(html)

    const extracted: Record<string, any> = {}

    if (selectors) {
      for (const [key, selector] of Object.entries(selectors)) {
        const elements = $(selector)
        if (elements.length === 1) {
          extracted[key] = elements.text().trim()
        } else if (elements.length > 1) {
          extracted[key] = elements.map((_, el) => $(el).text().trim()).get()
        } else {
          extracted[key] = null
        }
      }
    } else {
      // Auto-extract common patterns
      extracted.headings = $('h1, h2, h3').map((_, el) => ({
        tag: el.tagName,
        text: $(el).text().trim()
      })).get()

      extracted.paragraphs = $('p').map((_, el) => $(el).text().trim()).get().slice(0, 10)

      extracted.lists = $('ul, ol').map((_, el) =>
        $(el).find('li').map((_, li) => $(li).text().trim()).get()
      ).get().slice(0, 5)
    }

    return {
      success: true,
      url,
      data: extracted
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

async function interactWithBrowser(url: string, interactions: Interaction[]) {
  try {
    // For Vercel deployment, we'll simulate interactions and return structured data
    // In production with Playwright, this would actually control a browser

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })

    const html = await response.text()
    const $ = cheerio.load(html)

    const interactionLog = interactions.map(interaction => {
      switch (interaction.type) {
        case 'click':
          const clickElement = $(interaction.selector!)
          return {
            action: 'click',
            selector: interaction.selector,
            found: clickElement.length > 0,
            elementText: clickElement.text().trim()
          }
        case 'type':
          const typeElement = $(interaction.selector!)
          return {
            action: 'type',
            selector: interaction.selector,
            value: interaction.value,
            found: typeElement.length > 0,
            elementType: typeElement.attr('type')
          }
        case 'wait':
          return {
            action: 'wait',
            duration: interaction.duration
          }
        default:
          return {
            action: interaction.type,
            selector: interaction.selector
          }
      }
    })

    return {
      success: true,
      url,
      interactions: interactionLog,
      note: 'Simulated interactions - element validation performed',
      finalState: {
        title: $('title').text(),
        content: $('body').text().substring(0, 1000)
      }
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: ProxyRequest = await request.json()

    if (!body.url) {
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      )
    }

    // Validate URL
    try {
      new URL(body.url)
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid URL format' },
        { status: 400 }
      )
    }

    let result

    switch (body.action) {
      case 'fetch':
        result = await fetchWithCheerio(body.url)
        break
      case 'interact':
        if (!body.interactions || body.interactions.length === 0) {
          return NextResponse.json(
            { success: false, error: 'Interactions array is required for interact action' },
            { status: 400 }
          )
        }
        result = await interactWithBrowser(body.url, body.interactions)
        break
      case 'extract':
        result = await extractData(body.url, body.extractSelectors)
        break
      case 'screenshot':
        result = {
          success: false,
          error: 'Screenshot feature requires browser automation - use fetch or extract for static content'
        }
        break
      default:
        result = await fetchWithCheerio(body.url)
    }

    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    name: 'Web APIfy',
    version: '1.0.0',
    endpoints: {
      POST: '/api/proxy'
    },
    documentation: 'Send POST request with { url, action, interactions }',
    supportedActions: ['fetch', 'interact', 'extract', 'screenshot']
  })
}
