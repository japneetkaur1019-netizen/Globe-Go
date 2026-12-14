/**
 * wishlistReducer.js
 *
 * Pure reducer for the Wishlist feature.
 * State shape:
 *  {
 *    items:    Destination[],          // saved destinations
 *    cardMeta: { [id]: { priority, note } },  // per-card metadata
 *  }
 */

export const WISHLIST_ACTIONS = {
  ADD:           'WISHLIST_ADD',
  REMOVE:        'WISHLIST_REMOVE',
  CLEAR:         'WISHLIST_CLEAR',
  SET_META:      'WISHLIST_SET_META',
  CLEAR_META:    'WISHLIST_CLEAR_META',
  HYDRATE:       'WISHLIST_HYDRATE',    // restore from localStorage on init
  SYNC_ITEMS:    'WISHLIST_SYNC_ITEMS',
  SYNC_META:     'WISHLIST_SYNC_META',
};

export const initialWishlistState = {
  items:    [],
  cardMeta: {},
};

function normalizeText(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').toLocaleLowerCase() : '';
}

function sameId(left, right) {
  return left != null && right != null && String(left).trim() === String(right).trim();
}

function isDuplicateDestination(items, destination) {
  const id = destination.id == null ? '' : String(destination.id).trim();
  const name = normalizeText(destination.name);
  const country = normalizeText(destination.country);

  return items.some((item) => {
    if (id && sameId(item.id, id)) return true;
    return name && country && normalizeText(item.name) === name && normalizeText(item.country) === country;
  });
}

function uniqueDestinations(items) {
  if (!Array.isArray(items)) return [];
  return items.reduce((unique, item) => {
    if (
      !item || typeof item !== 'object' || item.id == null ||
      String(item.id).trim() === '' || isDuplicateDestination(unique, item)
    ) {
      return unique;
    }
    return [...unique, item];
  }, []);
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * @param {typeof initialWishlistState} state
 * @param {{ type: string, payload?: any }} action
 */
export function wishlistReducer(state, action) {
  switch (action.type) {

    /* ── Add a destination (no duplicates) ──────────────── */
    case WISHLIST_ACTIONS.ADD: {
      const dest = action.payload;
      if (
        !dest || typeof dest !== 'object' || dest.id == null ||
        String(dest.id).trim() === '' || isDuplicateDestination(state.items, dest)
      ) {
        return state;
      }
      return { ...state, items: [...state.items, dest] };
    }

    /* ── Remove a destination by id ─────────────────────── */
    case WISHLIST_ACTIONS.REMOVE: {
      const filteredItems = state.items.filter((item) => !sameId(item.id, action.payload));
      const { [action.payload]: _removed, ...restMeta } = state.cardMeta;
      return { ...state, items: filteredItems, cardMeta: restMeta };
    }

    /* ── Clear all destinations ──────────────────────────── */
    case WISHLIST_ACTIONS.CLEAR:
      return { ...state, items: [], cardMeta: {} };

    /* ── Patch card-level meta (priority / note) ─────────── */
    case WISHLIST_ACTIONS.SET_META: {
      const { id, patch } = action.payload || {};
      if (id == null || !isRecord(patch)) return state;
      return {
        ...state,
        cardMeta: {
          ...state.cardMeta,
          [id]: { ...(state.cardMeta[id] || {}), ...patch },
        },
      };
    }

    /* ── Remove meta for a specific card ─────────────────── */
    case WISHLIST_ACTIONS.CLEAR_META: {
      const { [action.payload]: _drop, ...rest } = state.cardMeta;
      return { ...state, cardMeta: rest };
    }

    /* ── Hydrate from localStorage (initial load) ─────────── */
    case WISHLIST_ACTIONS.HYDRATE: {
      const payload = action.payload || {};
      return {
        items: uniqueDestinations(payload.items),
        cardMeta: isRecord(payload.cardMeta) ? payload.cardMeta : {},
      };
    }

    case WISHLIST_ACTIONS.SYNC_ITEMS:
      return { ...state, items: uniqueDestinations(action.payload) };

    case WISHLIST_ACTIONS.SYNC_META:
      return { ...state, cardMeta: isRecord(action.payload) ? action.payload : {} };

    default:
      return state;
  }
}
