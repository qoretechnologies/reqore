import { cleanup, render } from '@testing-library/react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import * as reqore from '../src';
import { ReqoreInput, ReqorePanel, ReqoreTypeScaleScope, ReqoreUIProvider } from '../src';
import { CONTROL_TEXT_FROM_SIZE } from '../src/constants/sizes';
import { IReqoreTypeScale } from '../src/constants/theme';

const SCALE: IReqoreTypeScale = { control: { small: 14 } };

const Input = () => <ReqoreInput size='small' value='Order 48213' onChange={() => {}} />;

/* A panel with a type scale and an empty slot; the input is drawn beside it in the tree and put
   into the slot with a portal, as a form that places its own rows does. */
const PanelFilledFromElsewhere = ({ scoped }: { scoped: boolean }) => {
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <ReqorePanel label='Order' customTheme={{ typeScale: SCALE }}>
        <div className='slot' ref={setSlot} />
      </ReqorePanel>
      {slot
        ? createPortal(
            scoped ? (
              <ReqoreTypeScaleScope typeScale={SCALE}>
                <Input />
              </ReqoreTypeScaleScope>
            ) : (
              <Input />
            ),
            slot
          )
        : null}
    </>
  );
};

const inputPx = () => getComputedStyle(document.querySelector('.slot input, input')!).fontSize;

describe('ReqoreTypeScaleScope, from the public index', () => {
  afterEach(() => cleanup());

  test('is exported there', () => {
    expect(reqore.ReqoreTypeScaleScope).toBe(ReqoreTypeScaleScope);
    expect(typeof reqore.ReqoreTypeScaleScope).toBe('function');
  });

  test('gives what it holds its text sizes', () => {
    render(
      <ReqoreUIProvider>
        <ReqoreTypeScaleScope typeScale={SCALE}>
          <Input />
        </ReqoreTypeScaleScope>
      </ReqoreUIProvider>
    );
    expect(inputPx()).toBe('14px');
    cleanup();
    render(
      <ReqoreUIProvider>
        <ReqoreTypeScaleScope>
          <Input />
        </ReqoreTypeScaleScope>
      </ReqoreUIProvider>
    );
    expect(inputPx()).toBe(`${CONTROL_TEXT_FROM_SIZE.small}px`);
  });

  test('reaches rows put into a panel from outside its tree, which take nothing from the panel', () => {
    render(
      <ReqoreUIProvider>
        <PanelFilledFromElsewhere scoped={false} />
      </ReqoreUIProvider>
    );
    expect(document.querySelector('.reqore-panel .slot input')).not.toBeNull();
    expect(inputPx()).toBe(`${CONTROL_TEXT_FROM_SIZE.small}px`);
    cleanup();
    render(
      <ReqoreUIProvider>
        <PanelFilledFromElsewhere scoped />
      </ReqoreUIProvider>
    );
    expect(document.querySelector('.reqore-panel .slot input')).not.toBeNull();
    expect(inputPx()).toBe('14px');
  });
});
