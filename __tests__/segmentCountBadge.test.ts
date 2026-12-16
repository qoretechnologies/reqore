// Copyright 2026 Qore Technologies, s.r.o.

import { describe, expect, it } from 'vitest';
import { segmentCountBadge } from '../src/components/SegmentedControl/countBadge';

describe('numeric segment badges', () => {
  it.each([
    [1200, '1.2k', '1,200'],
    [15000, '15k', '15,000'],
    [1200000, '1.2M', '1,200,000'],
    ['9007199254740993', '9e15', '9,007,199,254,740,993'],
  ] as const)('keeps the exact count behind %s', (value, label, exact) => {
    expect(segmentCountBadge(value)).toMatchObject({ label, tooltip: exact, 'aria-label': exact });
  });

  it('retains the other badges, intent, name and tooltip supplied by the caller', () => {
    const note = { label: 'New' };
    const counted = {
      label: 12345,
      intent: 'danger' as const,
      'aria-label': 'Queued',
      tooltip: { title: 'Requests', content: 'Waiting for a connection' },
    };
    expect(segmentCountBadge([note, counted])).toEqual([
      note,
      expect.objectContaining({
        label: '12k',
        intent: 'danger',
        'aria-label': 'Queued 12,345',
        tooltip: { title: 'Requests 12,345', content: 'Waiting for a connection' },
      }),
    ]);
  });
});
