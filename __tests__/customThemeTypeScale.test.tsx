import { render } from '@testing-library/react';
import { ReactNode } from 'react';
import {
  ReqoreButton,
  ReqoreContent,
  ReqoreControlGroup,
  ReqoreInput,
  ReqoreLayoutContent,
  ReqoreMessage,
  ReqorePanel,
  ReqoreSpan,
  ReqoreUIProvider,
} from '../src';
import { CONTROL_TEXT_FROM_SIZE, TEXT_FROM_SIZE } from '../src/constants/sizes';
import { IReqoreCustomTheme, IReqoreTheme, IReqoreTypeScale } from '../src/constants/theme';

// A customTheme's `typeScale` gives its text sizes to the component and to everything inside it,
// as a theme's gives them to the app: a form at size small (32px controls) draws its words at 14px
// without a second provider. Its colours stay where they were: a panel or a control group passes
// the sizes down, nothing else of its custom theme. Nothing without a typeScale changes.

const FORM_SCALE: IReqoreTypeScale = { control: { small: 14 }, text: { small: 14 } };
const FORM: IReqoreCustomTheme = { typeScale: FORM_SCALE };

const draw = (node: ReactNode, theme?: Partial<IReqoreTheme>) =>
  render(
    <ReqoreUIProvider theme={theme}>
      <ReqoreLayoutContent>
        <ReqoreContent>{node}</ReqoreContent>
      </ReqoreLayoutContent>
    </ReqoreUIProvider>
  );

const fontSizeOf = (selector: string) => {
  const element = document.querySelector(selector) as HTMLElement;

  expect([selector, !!element]).toEqual([selector, true]);

  return getComputedStyle(element).fontSize;
};

const colorOf = (selector: string) =>
  getComputedStyle(document.querySelector(selector) as HTMLElement).backgroundColor;

/** A form's controls: a button and an input in a control group, and one nested in another. */
const formControls = (
  <ReqoreControlGroup vertical>
    <ReqoreInput size='small' className='form-input' value='Order 48213' onChange={() => {}} />
    <ReqoreControlGroup>
      <ReqoreButton size='small' className='form-button'>
        Save
      </ReqoreButton>
    </ReqoreControlGroup>
    <ReqoreSpan size='small' className='form-words'>
      Saved a minute ago
    </ReqoreSpan>
  </ReqoreControlGroup>
);

describe('a custom theme with a type scale', () => {
  test('without one, the controls keep the theme’s sizes', () => {
    draw(<ReqorePanel label='Order'>{formControls}</ReqorePanel>);

    expect(fontSizeOf('input.form-input')).toBe(`${CONTROL_TEXT_FROM_SIZE.small}px`);
    expect(fontSizeOf('.form-button')).toBe(`${CONTROL_TEXT_FROM_SIZE.small}px`);
    expect(fontSizeOf('.form-words')).toBe(`${TEXT_FROM_SIZE.small}px`);
  });

  test('draws the component’s own words at its sizes', () => {
    draw(
      <ReqoreButton size='small' className='own-button' customTheme={FORM}>
        Save
      </ReqoreButton>
    );

    expect(fontSizeOf('.own-button')).toBe('14px');
  });

  test('on a panel, reaches every control inside it, nested groups included', () => {
    draw(
      <ReqorePanel label='Order' customTheme={FORM}>
        {formControls}
      </ReqorePanel>
    );

    expect(fontSizeOf('input.form-input')).toBe('14px');
    expect(fontSizeOf('.form-button')).toBe('14px');
    expect(fontSizeOf('.form-words')).toBe('14px');
  });

  test('on a control group, reaches what it holds, not only its direct children', () => {
    draw(
      <ReqoreControlGroup customTheme={FORM}>
        <div>
          <ReqoreButton size='small' className='deep-button'>
            Save
          </ReqoreButton>
        </div>
      </ReqoreControlGroup>
    );

    expect(fontSizeOf('.deep-button')).toBe('14px');
  });

  test('the sizes it leaves out keep the app theme’s', () => {
    draw(
      <ReqorePanel label='Order' customTheme={{ typeScale: { control: { small: 14 } } }}>
        {formControls}
      </ReqorePanel>,
      { typeScale: { control: { small: 11 }, text: { small: 15 } } }
    );

    expect(fontSizeOf('.form-button')).toBe('14px');
    expect(fontSizeOf('.form-words')).toBe('15px');
  });

  test('passes on the sizes only: a panel’s colour stays its own', () => {
    draw(
      <ReqorePanel label='Order' customTheme={{ main: '#7a1f1f', typeScale: FORM_SCALE }}>
        <ReqoreButton size='small' className='inside-button'>
          Save
        </ReqoreButton>
      </ReqorePanel>
    );
    const coloured = colorOf('.inside-button');
    document.body.innerHTML = '';
    draw(
      <ReqorePanel label='Order'>
        <ReqoreButton size='small' className='inside-button'>
          Save
        </ReqoreButton>
      </ReqorePanel>
    );

    expect(coloured).toBe(colorOf('.inside-button'));
  });

  test('is kept by a control with a custom theme of its own, unless it names its own', () => {
    draw(
      <ReqorePanel label='Order' customTheme={FORM}>
        <ReqoreButton size='small' className='red-button' customTheme={{ main: '#7a1f1f' }}>
          Delete
        </ReqoreButton>
        <ReqoreButton
          size='small'
          className='own-scale-button'
          customTheme={{ typeScale: { control: { small: 16 } } }}
        >
          Keep
        </ReqoreButton>
      </ReqorePanel>
    );

    expect(fontSizeOf('.red-button')).toBe('14px');
    expect(fontSizeOf('.own-scale-button')).toBe('16px');
  });

  test('is not inherited by a control that opts out of inheriting', () => {
    draw(
      <ReqorePanel label='Order' customTheme={FORM}>
        <ReqoreInput
          size='small'
          className='apart-input'
          customTheme={{ main: '#7a1f1f' }}
          inheritCustomTheme={false}
          value='Apart'
          onChange={() => {}}
        />
      </ReqorePanel>
    );

    expect(fontSizeOf('input.apart-input')).toBe(`${CONTROL_TEXT_FROM_SIZE.small}px`);
  });

  test('reaches through a component that publishes a theme of its own (a message)', () => {
    draw(
      <ReqorePanel label='Order' customTheme={FORM}>
        <ReqoreMessage>
          <ReqoreButton size='small' className='message-button'>
            Retry
          </ReqoreButton>
        </ReqoreMessage>
      </ReqorePanel>
    );

    expect(fontSizeOf('.message-button')).toBe('14px');
  });
});
