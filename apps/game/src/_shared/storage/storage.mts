/**
 * What goes into local storage, through [`@rooted/storage`](https://github.com/Marvin-Brouwer/rooted/blob/main/docs/guide/storage.md):
 * typed, JSON round-tripped and a no-op when there is no browser, as when the pages are
 * pre-rendered.
 *
 * Every value is wrapped in an envelope with the version of its shape. A value of another
 * version is ignored and the store keeps its defaults, so a future change of shape never
 * misreads old data. Local storage can be edited from DevTools, so what comes back is `unknown`
 * until the parsers in `persistence.mts` have checked it.
 */

import { localStorage, type JsonSafe } from '@rooted/storage/web'

/** The version of the stored shapes. Raise it when one changes, and migrate in `read` if it is worth keeping. */
export const storedVersion = 1

export type StoredKey = 'settings' | 'difficulties' | 'agreements' | 'high-scores' | 'stage-results' | 'last-run' | 'selection'

const keyOf = (key: StoredKey) => `bunbu:${key}`

/** The saved value, or `undefined` when there is none, it is of another version or storage fails. */
export function read(key: StoredKey): unknown {
	try {
		const envelope = localStorage.get(keyOf(key))
		if (typeof envelope !== 'object' || envelope === null) return undefined
		const { version, data } = envelope as { version?: unknown, data?: unknown }
		return version === storedVersion ? data : undefined
	} catch {
		return undefined
	}
}

/** Saves a value. A full or blocked storage drops the write: the game plays on without saving. */
export function write<TData extends JsonSafe<TData>>(key: StoredKey, data: TData): void {
	try {
		// `data` was checked by the bound on TData. Wrapped in the envelope as `unknown`, because TypeScript
		// can't follow JsonSafe into a generic member.
		const envelope: { version: number, data: unknown } = { version: storedVersion, data }
		localStorage.set(keyOf(key), envelope)
	} catch (error) {
		console.warn(`[bunbu] could not save ${key}`, error)
	}
}
