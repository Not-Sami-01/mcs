import type { Payload } from 'payload';
import { describe, expect, it, vi } from 'vitest';

import { attachLeadPhotos } from './attach';
import { signPhotoToken } from './token';

const secret = 'attach-test-secret';

function fakePayload(docs: { id: number }[]) {
  const payload = {
    find: vi.fn(async () => ({ docs })),
    update: vi.fn(async () => ({ docs: [] })),
  };

  return { payload: payload as unknown as Payload, mock: payload };
}

describe('attaching photos to a lead (CP-6.3)', () => {
  it('attaches the unclaimed photos named by a valid token', async () => {
    const { payload, mock } = fakePayload([{ id: 4 }, { id: 5 }]);
    const token = signPhotoToken([4, 5], { secret });

    const count = await attachLeadPhotos({ payload, token, leadId: 12, secret });

    expect(count).toBe(2);
    expect(mock.update).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'lead-photos',
        data: { lead: 12 },
        overrideAccess: true,
      }),
    );
  });

  it('never attaches more than three photos', async () => {
    const { payload, mock } = fakePayload([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
    const token = signPhotoToken([1, 2, 3, 4], { secret });

    const count = await attachLeadPhotos({ payload, token, leadId: 7, secret });

    expect(count).toBe(3);
    expect(mock.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: { in: [1, 2, 3] } } }),
    );
  });

  it('ignores a missing, forged or foreign token', async () => {
    const { payload, mock } = fakePayload([{ id: 1 }]);

    expect(await attachLeadPhotos({ payload, token: undefined, leadId: 7, secret })).toBe(0);
    expect(await attachLeadPhotos({ payload, token: 'v1.abc.def', leadId: 7, secret })).toBe(0);

    const foreign = signPhotoToken([1], { secret: 'another-secret' });
    expect(await attachLeadPhotos({ payload, token: foreign, leadId: 7, secret })).toBe(0);

    expect(mock.update).not.toHaveBeenCalled();
  });

  it('does nothing when every photo is already claimed', async () => {
    const { payload, mock } = fakePayload([]);
    const token = signPhotoToken([9], { secret });

    expect(await attachLeadPhotos({ payload, token, leadId: 7, secret })).toBe(0);
    expect(mock.update).not.toHaveBeenCalled();
  });
});
