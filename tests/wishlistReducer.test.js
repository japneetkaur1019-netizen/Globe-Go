import assert from 'node:assert/strict';
import test from 'node:test';
import { initialWishlistState, wishlistReducer, WISHLIST_ACTIONS } from '../src/reducers/wishlistReducer.js';

const paris = { id: 1, name: 'Paris', country: 'France' };

test('wishlist reducer rejects duplicate destination ids and normalized names', () => {
  const withParis = wishlistReducer(initialWishlistState, {
    type: WISHLIST_ACTIONS.ADD,
    payload: paris,
  });
  const duplicateId = wishlistReducer(withParis, {
    type: WISHLIST_ACTIONS.ADD,
    payload: { ...paris, name: 'Different label' },
  });
  const duplicateName = wishlistReducer(withParis, {
    type: WISHLIST_ACTIONS.ADD,
    payload: { id: 2, name: ' paris ', country: ' FRANCE ' },
  });
  const duplicateStringId = wishlistReducer(withParis, {
    type: WISHLIST_ACTIONS.ADD,
    payload: { ...paris, id: '1' },
  });
  const emptyId = wishlistReducer(withParis, {
    type: WISHLIST_ACTIONS.ADD,
    payload: { ...paris, id: ' ' },
  });

  assert.equal(duplicateId, withParis);
  assert.equal(duplicateName, withParis);
  assert.equal(duplicateStringId, withParis);
  assert.equal(emptyId, withParis);
  assert.equal(withParis.items.length, 1);
  assert.equal(
    wishlistReducer(withParis, { type: WISHLIST_ACTIONS.REMOVE, payload: '1' }).items.length,
    0,
  );
});

test('wishlist reducer deduplicates hydrated data and preserves item metadata across tab syncs', () => {
  const state = wishlistReducer(initialWishlistState, {
    type: WISHLIST_ACTIONS.HYDRATE,
    payload: {
      items: [paris, { ...paris, id: 2, name: ' PARIS ' }],
      cardMeta: { 1: { note: 'Visit in spring', priority: 'dream' } },
    },
  });
  const syncedItems = wishlistReducer(state, {
    type: WISHLIST_ACTIONS.SYNC_ITEMS,
    payload: [paris, { id: 3, name: 'Tokyo', country: 'Japan' }],
  });
  const syncedMeta = wishlistReducer(syncedItems, {
    type: WISHLIST_ACTIONS.SYNC_META,
    payload: { 1: { note: 'Visit in spring', priority: 'dream' } },
  });

  assert.equal(state.items.length, 1);
  assert.deepEqual(syncedItems.cardMeta, state.cardMeta);
  assert.deepEqual(syncedMeta.cardMeta[1], { note: 'Visit in spring', priority: 'dream' });
  assert.equal(syncedItems.items.length, 2);
});

test('wishlist reducer patches metadata without losing existing notes or priorities', () => {
  const withNote = wishlistReducer(initialWishlistState, {
    type: WISHLIST_ACTIONS.SET_META,
    payload: { id: 1, patch: { note: 'Bring a camera', priority: 'planned' } },
  });
  const withUpdatedPriority = wishlistReducer(withNote, {
    type: WISHLIST_ACTIONS.SET_META,
    payload: { id: 1, patch: { priority: 'dream' } },
  });

  assert.deepEqual(withUpdatedPriority.cardMeta[1], {
    note: 'Bring a camera',
    priority: 'dream',
  });
});
