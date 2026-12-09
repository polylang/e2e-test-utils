/**
 * @typedef {import('@wordpress/e2e-test-utils-playwright').RequestUtils} RequestUtils
 */

/**
 * A language as returned by the `/pll/v1/languages` endpoint.
 *
 * @typedef {Object} Language
 * @property {number}  term_id          Term ID of the language.
 * @property {string}  slug             Language slug.
 * @property {string}  name             Language name.
 * @property {string}  locale           Language locale (e.g. `en_US`).
 * @property {boolean} is_rtl           Whether the language is right-to-left.
 * @property {string}  flag_code        Flag code of the language.
 * @property {number}  [page_on_front]  ID of the page on front for the language.
 * @property {number}  [page_for_posts] ID of the page for posts for the language.
 * @property {number}  [term_group]     Term group (order) of the language.
 * @property {boolean} [no_default_cat] Whether the default category is created for the language.
 */

/**
 * A single item of a `/wp/v2/batch` response: the response of one batched request,
 * i.e. the resource itself on success, or an error object on failure.
 *
 * @typedef {Object} BatchResponse
 * @property {string} [code]    Machine-readable code when the batched request failed.
 * @property {string} [message] Human-readable message when the batched request failed.
 * @property {Object} [data]    Response data of the batched request.
 */

const BASE_PATH = '/pll/v1/languages';

/**
 * Returns languages list.
 *
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @return {Promise<Language[]>} Request promise resolving to the languages list.
 */
export async function getAllLanguages( requestUtils ) {
	return requestUtils.rest( {
		path: BASE_PATH,
		method: 'GET',
	} );
}

/**
 * Returns a language.
 *
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @param {string}       slug         Language slug to get.
 * @return {Promise<Language>} Request promise resolving to the language.
 */
export async function getLanguage( requestUtils, slug ) {
	return requestUtils.rest( {
		path: `${ BASE_PATH }/${ slug }`,
		method: 'GET',
	} );
}

/**
 * Creates a language.
 *
 * @param {RequestUtils} requestUtils          Gutenberg request utils object.
 * @param {string}       locale                Language locale to create.
 * @param {Object}       [args = {}]           Additional arguments to pass to the request, optional. For the full list of arguments, see the REST API documentation.
 * @param {string}       [args.slug]           Language slug to create.
 * @param {string}       [args.name]           Language name to create.
 * @param {boolean}      [args.is_rtl]         If the language is rtl.
 * @param {string}       [args.flag_code]      The flag code of the language.
 * @param {number}       [args.page_on_front]  The ID of the page on front for the language.
 * @param {number}       [args.page_for_posts] The ID of the page for posts for the language.
 * @param {number}       [args.term_group]     The term group (order) of the language.
 * @param {boolean}      [args.no_default_cat] Whether to create the default category for the language.
 * @return {Promise<Language>} Request promise resolving to the created language.
 */
export async function createLanguage( requestUtils, locale, args = {} ) {
	return requestUtils.rest( {
		path: BASE_PATH,
		method: 'POST',
		params: {
			locale,
			...args,
		},
	} );
}

/**
 * Deletes a language.
 *
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @param {string}       slug         Language slug to delete.
 * @return {Promise<Language>} Request promise resolving to the deleted language.
 */
export async function deleteLanguage( requestUtils, slug ) {
	return requestUtils.rest( {
		path: BASE_PATH,
		method: 'DELETE',
		params: {
			slug,
		},
	} );
}

/**
 * Deletes all languages.
 *
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @return {Promise<BatchResponse[]>} Request promise resolving to the batch response items, one per deleted language.
 */
export async function deleteAllLanguages( requestUtils ) {
	const languages = await getAllLanguages( requestUtils );
	return requestUtils.batchRest(
		// Reverse the languages list to delete the default one last.
		languages.reverse().map( ( language ) => ( {
			method: 'DELETE',
			path: `${ BASE_PATH }/${ language.term_id }`,
		} ) )
	);
}
