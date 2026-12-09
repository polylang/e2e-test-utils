// @ts-check
import { runWpCli } from '../config/wp-cli.js';

/**
 * @typedef {import('@playwright/test').Page} Page
 * @typedef {import('@wordpress/e2e-test-utils-playwright').Admin} Admin
 * @typedef {import('@wordpress/e2e-test-utils-playwright').RequestUtils} RequestUtils
 * @typedef {Object} User
 * @property {string} username The user name.
 * @property {string} password The user's password.
 */

/**
 * Creates a translator user.
 *
 * @param {Array<string>} langSlugs Language slugs.
 * @param {string}        userName  Optional. User name.
 *                                  Defaults to `XX-YY-translator`, where `XX` and `YY` are language slugs.
 * @return {Promise<User&{id: number}>} Promise resolving to a user object containing ID, user name, and password.
 */
export async function createTranslator( langSlugs, userName = '' ) {
	userName =
		'' === userName
			? `${ langSlugs.join( '-' ).toUpperCase() }-translator`
			: userName;
	const email = `${ userName.toLowerCase() }@example.com`;
	const userId = parseInt(
		runWpCli(
			`wp user create ${ userName } ${ email } --role=editor --user_pass=password --porcelain`
		).trim(),
		10
	);

	langSlugs.forEach( ( langSlug ) => {
		runWpCli( `wp user add-cap ${ userId } translate_${ langSlug }` );
	} );

	return { id: userId, username: userName, password: 'password' };
}

/**
 * Switches to the given user.
 * Inspired from https://github.com/WordPress/gutenberg/blob/9ee534a42cd546fc2da23ce0f31607467c78c94c/test/e2e/specs/editor/collaboration/fixtures/collaboration-utils.ts#L104.
 *
 * @param {User}         user         The user to switch to.
 * @param {Admin}        admin        Instance of `Admin`.
 * @param {RequestUtils} requestUtils Gutenberg request utils object.
 * @return {Promise<Page>} Promise resolving to the `Page` object.
 */
export async function switchToUser( user, admin, requestUtils ) {
	const { expect } = await import( '@wordpress/e2e-test-utils-playwright' );
	const translatorContext = await admin.browser.newContext( {
		baseURL: requestUtils.baseURL,
	} );
	const page = await translatorContext.newPage();

	await page.goto( '/wp-login.php' );
	await page.locator( '#user_login' ).fill( user.username );
	await page.locator( '#user_pass' ).fill( user.password );
	await page.getByRole( 'button', { name: 'Log In' } ).click();
	await page.waitForURL( '**/wp-admin/**' );

	// Since WP 7.2, the "Howdy, {username}" greeting moved to the hidden `user-info`
	// submenu node, so assert on the top-level admin bar item instead.
	const myAccount = page.locator( '#wp-admin-bar-my-account' );
	await expect( myAccount ).toBeVisible();
	await expect( myAccount ).toContainText( user.username );

	await page.waitForFunction( () => window?.wp?.data && window?.wp?.blocks );
	await page.evaluate( () => {
		window.wp.data
			.dispatch( 'core/preferences' )
			.set( 'core/edit-post', 'welcomeGuide', false );
		window.wp.data
			.dispatch( 'core/preferences' )
			.set( 'core/edit-post', 'fullscreenMode', false );
	} );

	return page;
}
