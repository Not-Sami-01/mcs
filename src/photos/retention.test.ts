import type { Payload } from 'payload';
import { describe, expect, it, vi } from 'vitest';

import { cleanupLeadPhotos, deletePhotoDocuments } from './retention';
import type { PhotoStore } from './storage';

type FindArgs = { collection: string };

function fakePayload({
  photos = [],
  expiredLeads = [],
}: {
  photos?: { id: number; storageKey: string; lead?: number }[];
  expiredLeads?: { id: number }[];
} = {}) {
  const deletedPhotos: (number | string)[] = [];
  const deletedLeads: (number | string)[] = [];

  const payload = {
    logger: { error: vi.fn(), warn: vi.fn() },
    find: vi.fn(async ({ collection }: FindArgs) => ({
      docs: collection === 'lead-photos' ? photos : expiredLeads,
    })),
    delete: vi.fn(async ({ collection, id }: { collection: string; id: number | string }) => {
      if (collection === 'lead-photos') deletedPhotos.push(id);
      if (collection === 'leads') deletedLeads.push(id);
      return { id };
    }),
  };

  return { payload: payload as unknown as Payload, mock: payload, deletedPhotos, deletedLeads };
}

function memoryStore() {
  const deleted: string[] = [];
  const store: PhotoStore = {
    async put() {},
    async get() {
      return Buffer.alloc(0);
    },
    async delete(key) {
      deleted.push(key);
    },
  };

  return { store, deleted };
}

describe('customer photo deletion and retention (CP-6.3)', () => {
  it('removes the bucket object before clearing the row', async () => {
    const { payload, deletedPhotos } = fakePayload();
    const { store, deleted } = memoryStore();

    const count = await deletePhotoDocuments({
      payload,
      photos: [
        { id: 1, storageKey: 'leads/a.bin' },
        { id: 2, storageKey: 'leads/b.bin' },
      ],
      store,
    });

    expect(count).toBe(2);
    expect(deleted).toEqual(['leads/a.bin', 'leads/b.bin']);
    expect(deletedPhotos).toEqual([1, 2]);
  });

  it('still clears the row when the bucket delete fails', async () => {
    const { payload, deletedPhotos } = fakePayload();
    const store: PhotoStore = {
      async put() {},
      async get() {
        return Buffer.alloc(0);
      },
      async delete() {
        throw new Error('Filebase timed out');
      },
    };

    const count = await deletePhotoDocuments({
      payload,
      photos: [{ id: 3, storageKey: 'leads/c.bin' }],
      store,
    });

    expect(count).toBe(1);
    expect(deletedPhotos).toEqual([3]);
  });

  it('deletes unclaimed uploads and expired leads with their photos', async () => {
    const { payload, deletedPhotos, deletedLeads } = fakePayload({
      photos: [{ id: 8, storageKey: 'leads/orphan.bin' }],
      expiredLeads: [{ id: 21 }, { id: 22 }],
    });
    const { store, deleted } = memoryStore();

    const result = await cleanupLeadPhotos({ payload, store, now: new Date('2027-01-01') });

    expect(result).toMatchObject({ orphans: 1, leads: 2 });
    expect(deleted).toContain('leads/orphan.bin');
    expect(deletedLeads).toEqual([21, 22]);
    expect(deletedPhotos.length).toBeGreaterThanOrEqual(3);
  });

  it('does nothing when storage is not configured', async () => {
    const { payload, mock } = fakePayload({
      photos: [{ id: 1, storageKey: 'leads/a.bin' }],
      expiredLeads: [{ id: 2 }],
    });

    const result = await cleanupLeadPhotos({ payload, store: null });

    expect(result).toEqual({ orphans: 0, expired: 0, leads: 0 });
    expect(mock.delete).not.toHaveBeenCalled();
  });
});
