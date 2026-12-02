/**
 * A Model2DB project sent by Model2DB's "Continue in DB2CRUD" (personal_web_style `patterns/tool-continuity.md`):
 * Model2DB leaves it in `sessionStorage['db2crud.incoming']` and opens DB2CRUD, which reads it once, as if the
 * project had been opened as a file. The contract is in docs/interoperability.md.
 */

export const DB_HANDOFF_FORMAT = 'db-handoff'
export const DB_HANDOFF_VERSION = 1

/** Key in sessionStorage where the sending tool leaves the project for DB2CRUD. */
export const INCOMING_KEY = 'db2crud.incoming'

// Far above any project, and small enough for sessionStorage
export const MAX_HANDOFF_SIZE = 4 * 1024 * 1024

/** What arrives: the project as text, ready for the database input, and the tool that sent it. */
export interface ReceivedProject {
  text: string
  fileName: string
  from: 'Model2DB'
}

type Json = Record<string, unknown>
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value)

/** Checks a received handoff. Anything unexpected is rejected: the content comes from outside the page. The project
 * itself is validated later by the reader of Model2DB projects, like any project pasted or opened. */
export function readDbHandoff(raw: string): ReceivedProject | null {
  if (raw.length > MAX_HANDOFF_SIZE) return null
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isObject(value)) return null
  if (value.format !== DB_HANDOFF_FORMAT || value.version !== DB_HANDOFF_VERSION || value.from !== 'model2db') return null
  if (!isObject(value.project) || value.project.format !== 'model2db-project') return null
  const name = typeof value.fileName === 'string' && /^[\w.-]{1,120}$/.test(value.fileName) ? value.fileName : 'project.model2db.json'
  return { text: JSON.stringify(value.project, null, 2), fileName: name, from: 'Model2DB' }
}

/** Takes the project left for DB2CRUD in sessionStorage, once: it is removed as soon as it is read. */
export function takeIncoming(storage: Pick<Storage, 'getItem' | 'removeItem'>): ReceivedProject | null {
  try {
    const raw = storage.getItem(INCOMING_KEY)
    if (raw === null) return null
    storage.removeItem(INCOMING_KEY)
    return readDbHandoff(raw)
  } catch {
    return null
  }
}
