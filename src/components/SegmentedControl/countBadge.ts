// Copyright 2026 Qore Technologies, s.r.o.

import type { TReqoreBadge } from '../Button';
import type { IReqoreTagProps } from '../Tag';

const shortCount = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumSignificantDigits: 2,
});
const fullCount = new Intl.NumberFormat('en-US');
// English compact notation stops at trillions. Keep larger counts short as well (9e15).
const scientificCount = new Intl.NumberFormat('en-US', {
  notation: 'scientific',
  maximumFractionDigits: 0,
});

const formatBadge = (badge: TReqoreBadge): TReqoreBadge => {
  const props: IReqoreTagProps = typeof badge === 'object' ? badge : { label: badge };
  const { label } = props;
  const isCount =
    typeof label === 'number'
      ? Number.isInteger(label) && label >= 0
      : typeof label === 'string' && /^\d+$/.test(label);
  if (!isCount) {
    return badge;
  }
  const value = BigInt(label!);
  const className = `${props.className ?? 'reqore-button-badge'} reqore-segment-count`;
  if (value < 1000) return { ...props, className };

  const exact = fullCount.format(value);
  const compact = shortCount.format(value).replace(/K$/, 'k');
  // Retain a caller's tooltip (including rich content and placement) and name alongside the count.
  const tooltip = typeof props.tooltip === 'string' ? { content: props.tooltip } : props.tooltip;
  return {
    ...props,
    className,
    label: compact.length <= 4 ? compact : scientificCount.format(value).replace('E', 'e'),
    'aria-label': [props['aria-label'], exact].filter(Boolean).join(' '),
    tooltip: tooltip
      ? { ...tooltip, title: [tooltip.title, exact].filter(Boolean).join(' ') }
      : exact,
  };
};

export const segmentCountBadge = (badge?: TReqoreBadge | TReqoreBadge[]) => {
  if (badge == null) return badge;
  if (!Array.isArray(badge)) return formatBadge(badge);
  const formatted = badge.map(formatBadge);
  return formatted.some((value, i) => value !== badge[i]) ? formatted : badge;
};
