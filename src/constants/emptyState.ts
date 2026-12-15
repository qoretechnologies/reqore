/**
 * What an empty list says (a `ReqoreCollection`, a `ReqoreTable`). The search sentence is for a list a
 * search or a filter emptied; a list with nothing in it says so, and never asks the reader to change a
 * search they never made (a list of variables, an app catalogue, many lists in an app).
 */

/** How a list a search or a filter emptied says how to get its items back. */
export const SEARCH_EMPTY_HINT = 'Try another search, or fewer filters.';

/**
 * What a list a search emptied says before the searches it names, which follow it in quotes:
 * `Nothing to show for: “invoices”`, then `SEARCH_EMPTY_HINT`.
 */
export const SEARCH_EMPTY_FOR = 'Nothing to show for:';

/** What a list says when something it cannot name hid all its items (a filter of the page's own). */
export const SEARCH_EMPTY_MESSAGE = `Nothing to show. ${SEARCH_EMPTY_HINT}`;

/** What a list with no items says when nothing is searched or filtered. */
export const NO_ITEMS_MESSAGE = 'Nothing here yet.';
