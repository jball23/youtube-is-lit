// @ts-check

/**
 * @fileoverview Typed localStorage helpers with JSON serialization and safe error handling.
 *
 * All functions are pure — no side effects beyond reading/writing localStorage.
 * Errors are caught and logged rather than thrown so a corrupted storage entry
 * never crashes the application.
 */

/**
 * Reads a JSON-serialized value from localStorage and parses it.
 * Returns `null` if the key does not exist or the value cannot be parsed.
 *
 * @template T
 * @param {string} storageKey - The localStorage key to read.
 * @returns {T | null} The parsed value, or `null` on miss or parse failure.
 */
export function readFromLocalStorage(storageKey) {
  try {
    const rawValue = localStorage.getItem(storageKey);
    if (rawValue === null) {
      return null;
    }
    return /** @type {T} */ (JSON.parse(rawValue));
  } catch (error) {
    console.warn(`[local-storage-service] Failed to read key "${storageKey}":`, error);
    return null;
  }
}

/**
 * Serializes a value to JSON and writes it to localStorage.
 * Silently handles storage quota errors (e.g. private browsing mode, full storage).
 *
 * @param {string} storageKey - The localStorage key to write.
 * @param {unknown} value     - The value to serialize and store.
 * @returns {boolean} `true` if the write succeeded, `false` otherwise.
 */
export function writeToLocalStorage(storageKey, value) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`[local-storage-service] Failed to write key "${storageKey}":`, error);
    return false;
  }
}

/**
 * Removes a key from localStorage.
 * No-ops silently if the key does not exist.
 *
 * @param {string} storageKey - The localStorage key to remove.
 * @returns {void}
 */
export function removeFromLocalStorage(storageKey) {
  try {
    localStorage.removeItem(storageKey);
  } catch (error) {
    console.warn(`[local-storage-service] Failed to remove key "${storageKey}":`, error);
  }
}
