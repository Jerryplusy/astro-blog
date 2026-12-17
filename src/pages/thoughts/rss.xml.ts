import type { AstroGlobal } from 'astro'
import rss from '@astrojs/rss'
import type { Root as HastRoot } from 'hast'
import rehypeStringify from 'rehype-stringify'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import config from 'virtual:config'

import {
  getThoughts,
  sortThoughts,
  thoughtExcerpt,
  thoughtHref,
  thoughtTitle
} from '@/utils/thoughts'

function rehypeAbsoluteLinks(site: URL) {
  return (tree: HastRoot) => {
    visit(tree, 'element', (node) => {
      if (
        node.tagName === 'a' &&
        typeof node.properties.href === 'string' &&
        node.properties.href.startsWith('/')
      ) {
        node.properties.href = new URL(node.properties.href, site).href
      }

      if (
        node.tagName === 'img' &&
        typeof node.properties.src === 'string' &&
        node.properties.src.startsWith('/')
      ) {
        node.properties.src = new URL(node.properties.src, site).href
      }
    })
  }
}

const renderContent = async (body: string, site: URL) => {
  const file = await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeAbsoluteLinks, site)
    .use(rehypeStringify)
    .process(body)

  return String(file)
}

export const GET = async (context: AstroGlobal) => {
  const thoughts = sortThoughts(await getThoughts())
  const site = context.site ?? new URL(import.meta.env.SITE)
  const feed = new URL('/thoughts', site)

  return rss({
    trailingSlash: false,
    xmlns: { h: 'http://www.w3.org/TR/html4/' },
    stylesheet: '/scripts/pretty-feed-v3.xsl',
    title: `Thoughts ${config.titleDelimiter} ${config.title}`,
    description: config.description,
    site: feed.toString(),
    customData: '<language>zh-CN</language>',
    items: await Promise.all(
      thoughts.map(async (thought) => ({
        title: thoughtTitle(thought, 60),
        description: thoughtExcerpt(thought.body ?? '', 160),
        pubDate: thought.data.date,
        link: thoughtHref(thought),
        content: await renderContent(thought.body ?? '', site)
      }))
    )
  })
}
