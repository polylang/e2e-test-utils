/**
 * @typedef {import('@wordpress/e2e-test-utils-playwright').RequestUtils} RequestUtils
 */

/**
 * A post as returned by the `/wp/v2/posts` endpoint.
 *
 * @typedef {Object} Post
 * @property {number} id             Post ID.
 * @property {string} slug           Post slug.
 * @property {string} [lang]         Language slug.
 * @property {Object} [translations] Translations of the post, as returned by Polylang.
 */

/**
 * A term as returned by the `/wp/v2` endpoints.
 *
 * @typedef {Object} Term
 * @property {number} id          Term ID.
 * @property {string} name        Term name.
 * @property {string} slug        Term slug.
 * @property {string} link        Term link (permalink).
 * @property {string} taxonomy    Taxonomy slug.
 * @property {string} description Term description.
 * @property {number} parent      Parent term ID (0 when the term has no parent).
 * @property {string} [lang]      Language slug.
 * @property {number} count       Number of published posts in the term.
 */

/**
 * Saves the translations for a post.
 *
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @param {number}       id           Post ID.
 * @param {Object}       translations Map of language codes to post IDs. Example: { en: 1, fr: 2 }
 * @return {Promise<Post>} Request promise resolving to the updated post.
 */
export async function saveTranslations( requestUtils, id, translations = {} ) {
	return requestUtils.rest( {
		path: `/wp/v2/posts/${ id }`,
		method: 'POST',
		data: {
			translations,
		},
	} );
}

/**
 * Saves the translations for a term.
 *
 * @param {RequestUtils} requestUtils            Utility object for making REST API requests.
 * @param {number}       id                      Term ID.
 * @param {Object}       [translations={}]       Map of language codes to term IDs. Example: { en: 10, fr: 22 }.
 * @param {string}       [taxonomy='categories'] REST taxonomy slug (`categories`, `tags`, …).
 * @return {Promise<Term>} Request promise resolving to the updated term.
 */
export async function saveTermTranslations(
	requestUtils,
	id,
	translations = {},
	taxonomy = 'categories'
) {
	return requestUtils.rest( {
		path: `/wp/v2/${ taxonomy }/${ id }`,
		method: 'POST',
		data: {
			translations,
		},
	} );
}
