import { Fragment, memo, ReactNode } from 'react';
import { SEARCH_EMPTY_FOR, SEARCH_EMPTY_HINT } from '../../constants/emptyState';
import { TSizes } from '../../constants/sizes';
import { getOneLessSize } from '../../helpers/utils';
import ReqoreButton from '../Button';
import ReqoreControlGroup from '../ControlGroup';

export interface IReqoreSearchEmptyProps {
  /** The list's own class (`reqore-table`, `reqore-collection`): every part is named after it. */
  classPrefix: string;
  /** What emptied the list, each said as the reader typed it (in quotes). */
  searches: { key: string; says: ReactNode }[];
  /**
   * The host gave its own empty message, said before this as it is: the searches follow it on their own,
   * without "Nothing to show for:" and without the hint, which would say it twice.
   */
  hostSaysItself?: boolean;
  /** The way to clear the searches, when the list has one. */
  clear?: { label: ReactNode; onClick: () => void };
  size?: TSizes;
}

/**
 * What a list a search emptied says under its icon, the same in a table, a key-value table and a collection:
 * one sentence naming what emptied it and how to get the items back ("Nothing to show for: “invoices”. Try another
 * search, or fewer filters."), on one line where it fits, and the way to clear the searches on a line of its own
 * under it, a size smaller than the list's controls, a small gap away. The sentence and its hint used to take a
 * line each.
 */
export const ReqoreSearchEmpty = memo(
  ({ classPrefix, searches, hostSaysItself, clear, size = 'normal' }: IReqoreSearchEmptyProps) => (
    <ReqoreControlGroup vertical gapSize='small' className={`${classPrefix}-empty-searches`}>
      <span className={`${classPrefix}-empty-says`}>
        <span className={`${classPrefix}-empty-for`}>
          {hostSaysItself ? null : `${SEARCH_EMPTY_FOR} `}
          {searches.map(({ key, says }, index) => (
            <Fragment key={key}>
              {index ? ', ' : null}
              <span>{says}</span>
            </Fragment>
          ))}
        </span>
        {hostSaysItself ? null : (
          <>
            {'. '}
            <span className={`${classPrefix}-empty-hint`}>{SEARCH_EMPTY_HINT}</span>
          </>
        )}
      </span>
      {clear ? (
        <ReqoreButton
          size={getOneLessSize(size)}
          minimal
          fixed
          icon='CloseLine'
          className={`${classPrefix}-empty-clear`}
          onClick={clear.onClick}
        >
          {clear.label}
        </ReqoreButton>
      ) : null}
    </ReqoreControlGroup>
  )
);
