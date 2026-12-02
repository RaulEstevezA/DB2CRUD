/**
 * The project another tool left for DB2CRUD before the page opened (Model2DB's "Continue in DB2CRUD"), as the
 * database input.
 */
import { takeIncoming } from '../core/interop/model2db/handoff.ts'
import type { InputState } from './workspace.ts'

let incomingAtStart: InputState | null | undefined

/** Read once per page: the handoff is removed from sessionStorage as soon as it is read, so a second render (React's
 * strict mode) must get the same input. */
export function takeAtStart(): InputState | null {
  if (incomingAtStart === undefined) {
    const received = typeof sessionStorage === 'undefined' ? null : takeIncoming(sessionStorage)
    incomingAtStart = received ? { text: received.text, fileName: received.fileName, receivedFrom: received.from } : null
  }
  return incomingAtStart
}
