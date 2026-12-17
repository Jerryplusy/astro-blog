import fs from 'node:fs'
import path from 'node:path'

const timeZone = 'Asia/Shanghai'
const parts = new Intl.DateTimeFormat('en-CA', {
  timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
})
  .formatToParts(new Date())
  .reduce((values, part) => {
    if (part.type !== 'literal') values[part.type] = part.value
    return values
  }, {})

const stamp = `${parts.year}-${parts.month}-${parts.day}-${parts.hour}${parts.minute}`
const directory = path.join(process.cwd(), 'src/content/thoughts')
fs.mkdirSync(directory, { recursive: true })

let file = path.join(directory, `${stamp}.md`)
let suffix = 2

while (fs.existsSync(file)) {
  file = path.join(directory, `${stamp}-${suffix}.md`)
  suffix += 1
}

fs.writeFileSync(
  file,
  `---\ndate: ${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:00+08:00\n---\n\n`
)

console.log(`Created ${path.relative(process.cwd(), file)}`)
