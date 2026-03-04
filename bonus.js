/**
 * Find the longest common prefix string among an array of strings.
 * @param {string[]} collections
 * @return {string}
 */
export const findSharedPrefix = (collections) => {
  if (!collections?.length) return ''

  let result = collections[0]

  for (let idx = 1; idx < collections.length; idx++) {
    while (!collections[idx].startsWith(result)) {
      result = result.substring(0, result.length - 1)
      if (!result) return ''
    }
  }

  return result
}
