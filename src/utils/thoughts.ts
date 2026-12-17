import { getCollection, type CollectionEntry } from 'astro:content'

export type Thought = CollectionEntry<'thoughts'>

const TIME_ZONE = 'Asia/Shanghai'

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: 'short',
  day: 'numeric'
})

const TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
})

export function formatThoughtDate(date: Date) {
  return DATE_FORMATTER.format(date)
}

export function formatThoughtTime(date: Date) {
  return TIME_FORMATTER.format(date)
}

export function thoughtHref(thought: Thought) {
  return `/thoughts/${thought.id}`
}

export async function getThoughts() {
  return await getCollection('thoughts', ({ data }) => (import.meta.env.PROD ? !data.draft : true))
}

export function sortThoughts(thoughts: Thought[]) {
  return [...thoughts].sort((a, b) => {
    const difference = b.data.date.valueOf() - a.data.date.valueOf()
    return difference !== 0 ? difference : b.id.localeCompare(a.id)
  })
}

export function thoughtExcerpt(body: string, length = 60) {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  const characters = Array.from(text)
  return characters.length > length ? `${characters.slice(0, length).join('')}…` : text
}

export function thoughtTitle(thought: Thought, length = 60) {
  return (
    thoughtExcerpt(thought.body ?? '', length) ||
    `Thought · ${formatThoughtDate(thought.data.date)}`
  )
}
