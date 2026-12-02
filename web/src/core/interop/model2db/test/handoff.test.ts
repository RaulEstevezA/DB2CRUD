import { describe, expect, it } from 'vitest'
import { INCOMING_KEY, readDbHandoff, takeIncoming } from '../handoff.ts'

const project = { format: 'model2db-project', version: 1, input: { format: null, text: 'class A { id: number }' } }
const handoff = (change: Record<string, unknown> = {}) =>
  JSON.stringify({ format: 'db-handoff', version: 1, from: 'model2db', fileName: 'shop.model2db.json', project, ...change })

function storage(value: string | null) {
  const items = new Map<string, string>(value === null ? [] : [[INCOMING_KEY, value]])
  return { getItem: (key: string) => items.get(key) ?? null, removeItem: (key: string) => void items.delete(key), items }
}

describe('readDbHandoff', () => {
  it('gives the project as the text of the database input', () => {
    const read = readDbHandoff(handoff())
    expect(read).toEqual({ text: JSON.stringify(project, null, 2), fileName: 'shop.model2db.json', from: 'Model2DB' })
  })

  it('rejects anything that is not a project handoff from Model2DB', () => {
    expect(readDbHandoff('not json')).toBeNull()
    expect(readDbHandoff('[]')).toBeNull()
    expect(readDbHandoff(handoff({ format: 'model-handoff' }))).toBeNull()
    expect(readDbHandoff(handoff({ version: 2 }))).toBeNull()
    expect(readDbHandoff(handoff({ from: 'mapper' }))).toBeNull()
    expect(readDbHandoff(handoff({ project: { format: 'model-schema' } }))).toBeNull()
    expect(readDbHandoff(handoff({ project: 'text' }))).toBeNull()
  })

  it('names the file when the name sent is missing or not a plain file name', () => {
    expect(readDbHandoff(handoff({ fileName: undefined }))?.fileName).toBe('project.model2db.json')
    expect(readDbHandoff(handoff({ fileName: '../x/<b>.json' }))?.fileName).toBe('project.model2db.json')
  })
})

describe('takeIncoming', () => {
  it('reads the handoff once and removes it', () => {
    const store = storage(handoff())
    expect(takeIncoming(store)?.from).toBe('Model2DB')
    expect(store.items.has(INCOMING_KEY)).toBe(false)
    expect(takeIncoming(store)).toBeNull()
  })

  it('removes an invalid handoff too', () => {
    const store = storage('{"format":"other"}')
    expect(takeIncoming(store)).toBeNull()
    expect(store.items.has(INCOMING_KEY)).toBe(false)
  })
})
