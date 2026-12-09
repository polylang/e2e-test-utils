/**
 * @typedef {import('@wordpress/e2e-test-utils-playwright').RequestUtils} RequestUtils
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

const BASE_PATH = '/wp/v2';

/**
 * Returns all terms.
 *
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @param {string}       taxonomy     Taxonomy slug.
 * @return {Promise<Term[]>} Request promise resolving to the terms list.
 */
export const getAllTerms = async ( requestUtils, taxonomy ) => {
	return requestUtils.rest( {
		path: `${ BASE_PATH }/${ taxonomy }`,
		params: {
			per_page: 100,
		},
	} );
};

/**
 * Returns a term by slug.
 *
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @param {string}       taxonomy     Taxonomy slug.
 * @param {string}       slug         Term slug.
 * @return {Promise<Term[]>} Request promise resolving to the matching terms (the WP REST API returns an array for slug queries).
 */
export const getTermBySlug = async ( requestUtils, taxonomy, slug ) => {
	return requestUtils.rest( {
		path: `${ BASE_PATH }/${ taxonomy }`,
		params: {
			slug,
		},
	} );
};

let termCounter = 0;

/**
 * Creates a term.
 *
 * @param {RequestUtils} requestUtils       Gutenberg request utils object.
 * @param {string}       taxonomy           Taxonomy slug used in related REST endpoint (e.g., 'categories', 'tags').
 * @param {Object}       [args = {}]        Additional arguments to pass to the request.
 * @param {string}       [args.name]        Term name (required).
 * @param {string}       [args.description] Term description.
 * @param {string}       [args.slug]        Term slug.
 * @param {number}       [args.parent]      Parent term ID.
 * @param {string}       [args.lang]        Language slug.
 * @return {Promise<Term>} Request promise resolving to the created term.
 */
export const createTerm = async (
	requestUtils,
	taxonomy = 'categories',
	args = {}
) => {
	const defaultArgs = {
		...args,
	};

	if ( ! defaultArgs.name ) {
		defaultArgs.name = `Term ${ ++termCounter }`;
	}

	return requestUtils.rest( {
		method: 'POST',
		path: `${ BASE_PATH }/${ taxonomy }`,
		data: defaultArgs,
	} );
};

/**
 * Deletes all terms.
 *
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @param {string}       taxonomy     Taxonomy slug.
 * @return {Promise<void>} Resolves when all terms of the taxonomy are deleted.
 */
export const deleteAllTerms = async ( requestUtils, taxonomy ) => {
	const terms = await getAllTerms( requestUtils, taxonomy );
	await requestUtils.batchRest(
		terms.map( ( term ) => ( {
			method: 'DELETE',
			path: `${ BASE_PATH }/${ taxonomy }/${ term.id }?force=true`,
		} ) )
	);
};
