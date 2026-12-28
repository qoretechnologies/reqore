import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ReqoreUIProvider, useReqoreProperty } from '../src/index';

const AddButton = (props: any) => {
  const addNotification = useReqoreProperty('addNotification');

  return (
    <button
      id='add-notification'
      onClick={() =>
        addNotification?.({
          title: 'Test Notification',
          content: 'I am a notification in tests',
          duration: 3000,
          id: props.id,
          ...props,
        })
      }
    >
      Add Notification
    </button>
  );
};

const UpdateButton = (props: any) => {
  const addNotification = useReqoreProperty('addNotification');

  return (
    <button
      id='update-notification'
      onClick={() =>
        addNotification?.({
          title: 'Updated Notification',
          content: 'I am an updated notification in tests',
          duration: 5000,
          ...props,
        })
      }
    >
      Update Notification
    </button>
  );
};

beforeAll(() => {
  vi.useFakeTimers();
});

test('Adds notifications and dismisses them automatically', async () => {
  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));

  expect(document.querySelectorAll('.reqore-notification').length).toBe(5);

  act(() => vi.runAllTimers());

  expect(document.querySelectorAll('.reqore-notification').length).toBe(0);
});

test('Adds a notification and updates it', async () => {
  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' />
        <UpdateButton id='test' />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));

  act(() => vi.advanceTimersByTime(1000));

  expect(document.querySelectorAll('.reqore-notification').length).toBe(1);

  fireEvent.click(screen.getByText('Update Notification'));

  expect(document.querySelectorAll('.reqore-notification').length).toBe(1);

  act(() => vi.runAllTimers());

  expect(document.querySelectorAll('.reqore-notification').length).toBe(0);
});

test('Notification has a click event', async () => {
  const clickFn = vi.fn();

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' onClick={clickFn} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));

  act(() => vi.advanceTimersByTime(1000));

  fireEvent.click(document.querySelector('.reqore-notification'));

  expect(clickFn).toHaveBeenCalledWith('test');
});

test('Notification has a close event', async () => {
  const closeFn = vi.fn();
  const finishFn = vi.fn();

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' onClose={closeFn} onFinish={finishFn} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));

  act(() => vi.advanceTimersByTime(1000));

  fireEvent.click(document.querySelector('.reqore-notification-close'));

  expect(closeFn).toHaveBeenCalledWith('test');
  expect(finishFn).toHaveBeenCalledTimes(0);
});

test('Notification has a finish event', async () => {
  const finishFn = vi.fn();

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' onFinish={finishFn} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));

  act(() => vi.runAllTimers());

  expect(finishFn).toHaveBeenCalledWith('test');
});

test('Maximum of 5 notifications is shown at once', async () => {
  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.click(screen.getByText('Add Notification'));

  expect(document.querySelectorAll('.reqore-notification').length).toBe(5);
});

test('The compact form renders under its class, with a close and neither line nor actions', async () => {
  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' compact duration={3000} actions={[{ label: 'Open' }]} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));

  act(() => vi.advanceTimersByTime(500));

  expect(document.querySelectorAll('.reqore-notification-compact').length).toBe(1);
  expect(document.querySelectorAll('.reqore-notification-close').length).toBe(1);
  expect(document.querySelectorAll('.reqore-notification-progress').length).toBe(0);
  expect(document.querySelectorAll('.reqore-notification-actions').length).toBe(0);
});

test('An action runs and closes the notification', async () => {
  const openFn = vi.fn();
  const closeFn = vi.fn();

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' onClose={closeFn} actions={[{ label: 'Open', onClick: openFn }]} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));

  act(() => vi.advanceTimersByTime(500));

  expect(document.querySelectorAll('.reqore-notification-actions button').length).toBe(1);

  fireEvent.click(document.querySelector('.reqore-notification-actions button'));

  expect(openFn).toHaveBeenCalledTimes(1);
  expect(closeFn).toHaveBeenCalledWith('test');

  act(() => vi.advanceTimersByTime(1000));

  expect(document.querySelectorAll('.reqore-notification').length).toBe(0);
});

test('The timer line shows with a duration and holds while hovered', async () => {
  const finishFn = vi.fn();

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' duration={3000} onFinish={finishFn} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));

  act(() => vi.advanceTimersByTime(1000));

  expect(document.querySelectorAll('.reqore-notification-progress').length).toBe(1);

  fireEvent.mouseEnter(document.querySelector('.reqore-notification'));

  act(() => vi.advanceTimersByTime(10000));

  expect(finishFn).toHaveBeenCalledTimes(0);

  fireEvent.mouseLeave(document.querySelector('.reqore-notification'));

  act(() => vi.advanceTimersByTime(2500));

  expect(finishFn).toHaveBeenCalledWith('test');
});

test("A finger's tap holds no timer: the mouseenter emulated after it is no hover", async () => {
  const finishFn = vi.fn();

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' duration={3000} onFinish={finishFn} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));
  const notification = document.querySelector('.reqore-notification') as HTMLElement;
  fireEvent.pointerEnter(notification, { pointerType: 'touch', buttons: 1 });
  fireEvent.pointerDown(notification, { pointerType: 'touch', buttons: 1 });
  fireEvent.pointerUp(notification, { pointerType: 'touch', buttons: 0 });
  fireEvent.mouseEnter(notification);

  act(() => vi.advanceTimersByTime(3500));

  expect(finishFn).toHaveBeenCalledWith('test');
});

test('A leave no hover came before restarts no timer', async () => {
  const finishFn = vi.fn();

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' duration={3000} onFinish={finishFn} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));
  act(() => vi.advanceTimersByTime(1000));
  // a tap elsewhere: the mouseleave a browser emulates for the tap before it
  fireEvent.mouseLeave(document.querySelector('.reqore-notification') as HTMLElement);
  act(() => vi.advanceTimersByTime(1500));

  // 2.5s of its 3s: still up, not cut to the beat a hover's leave leaves
  expect(finishFn).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1000));
  expect(finishFn).toHaveBeenCalledWith('test');
});

test('pauseOnHover false keeps the timer running while hovered', async () => {
  const finishFn = vi.fn();

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='test' duration={3000} pauseOnHover={false} onFinish={finishFn} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));
  fireEvent.mouseEnter(document.querySelector('.reqore-notification'));

  act(() => vi.advanceTimersByTime(3500));

  expect(finishFn).toHaveBeenCalledWith('test');
});

test('Provider defaults apply under a notification’s own props', async () => {
  act(() => {
    render(
      <ReqoreUIProvider options={{ notifications: { compact: true } }}>
        <AddButton id='defaulted' />
        <AddButton id='own' compact={false} />
      </ReqoreUIProvider>
    );
  });

  const buttons = screen.getAllByText('Add Notification');
  fireEvent.click(buttons[0]);
  fireEvent.click(buttons[1]);

  act(() => vi.advanceTimersByTime(500));

  expect(document.querySelectorAll('.reqore-notification').length).toBe(2);
  expect(document.querySelectorAll('.reqore-notification-compact').length).toBe(1);
});

test('an intent tints the shadow the toast throws, so it reads as lifted', () => {
  // Reported as the toasts not looking like they float.
  //
  // Floating is two dark layers: a tight contact shadow directly under the
  // card so its edge has somewhere to sit, plus a wide ambient one that gives
  // it height. A single wide blur reads as a smudge behind the card. On top of
  // that, a toast that already has something to say says it in the light it
  // casts — so an intent adds a third, coloured layer.
  //
  // Asserted on the computed shadow rather than on the class, because a class
  // differs between intents for reasons that have nothing to do with the
  // shadow and such a test passes whether or not this works.
  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='neutral' />
        <AddButton id='danger' intent='danger' />
      </ReqoreUIProvider>
    );
  });

  const buttons = screen.getAllByText('Add Notification');
  fireEvent.click(buttons[0]);
  fireEvent.click(buttons[1]);

  act(() => vi.advanceTimersByTime(500));

  const [neutral, danger] = Array.from(
    document.querySelectorAll('.reqore-notification')
  ) as HTMLElement[];

  const neutralShadow = getComputedStyle(neutral).boxShadow;
  const dangerShadow = getComputedStyle(danger).boxShadow;

  // The lift every toast gets: ambient + contact.
  for (const shadow of [neutralShadow, dangerShadow]) {
    expect(shadow).toContain('0 2px 6px -1px');
    expect(shadow).toContain('0 18px 36px -12px');
  }

  // A neutral toast throws no coloured light...
  const colouredLayers = (shadow: string) =>
    shadow.split(/,(?![^(]*\))/).filter(
      (layer) => /rgba?\(/.test(layer) && !/rgba?\(\s*0\s*,\s*0\s*,\s*0/.test(layer) && !layer.includes('inset')
    );

  expect(colouredLayers(neutralShadow)).toHaveLength(0);
  // ...and an intent one throws exactly one, in its own colour.
  expect(colouredLayers(dangerShadow)).toHaveLength(1);
  expect(colouredLayers(dangerShadow)[0]).toContain('168,42,42');
});

test('a notification with lift={false} keeps its surface and throws no shadow', () => {
  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='lifted' intent='danger' />
        <AddButton id='inline' intent='danger' lift={false} />
      </ReqoreUIProvider>
    );
  });

  const buttons = screen.getAllByText('Add Notification');
  fireEvent.click(buttons[0]);
  fireEvent.click(buttons[1]);

  act(() => vi.advanceTimersByTime(500));

  const [lifted, inline] = Array.from(
    document.querySelectorAll('.reqore-notification')
  ) as HTMLElement[];

  const liftedShadow = getComputedStyle(lifted).boxShadow;
  const inlineShadow = getComputedStyle(inline).boxShadow;

  // the toast floats: contact + ambient + the light its intent casts
  expect(liftedShadow).toContain('0 2px 6px -1px');
  expect(liftedShadow).toContain('0 18px 36px -12px');
  expect(liftedShadow).toContain('168,42,42');

  // the inline one sits on the page: no drop shadow, no cast light...
  expect(inlineShadow).not.toContain('0 2px 6px -1px');
  expect(inlineShadow).not.toContain('0 18px 36px -12px');
  expect(inlineShadow).not.toContain('168,42,42');
  // ...but the raised edge, which is chrome, stays
  expect(inlineShadow).toContain('inset');
  // and the surface itself is untouched
  expect(getComputedStyle(inline).backgroundColor).toBe(getComputedStyle(lifted).backgroundColor);
});

/**
 * An action is quiet unless it sets its own intent: a failure toast's "Copy details" was drawn red, as the toast's
 * first action took its intent.
 */
test("A notification's actions are quiet unless they set their own intent", async () => {
  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton
          id='failed'
          intent='danger'
          actions={[
            { label: 'Copy details' },
            { label: 'Show log' },
            { label: 'Roll back', intent: 'danger' },
          ]}
        />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));
  act(() => vi.advanceTimersByTime(500));

  const [copy, log, rollBack] = Array.from(
    document.querySelectorAll<HTMLElement>('.reqore-notification-actions button')
  ).map((button) => getComputedStyle(button).color);
  // the first action is drawn as the second, not in the toast's danger
  expect(copy).toBe(log);
  // an action with its own intent still has it
  expect(rollBack).not.toBe(copy);
});

/** On the frosted surface a flat action had almost no edge left and read as loose text. */
test("A notification's action has an outline, unless it asks for none", () => {
  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='outlined' actions={[{ label: 'Show log' }, { label: 'Later', flat: true }]} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));
  act(() => vi.advanceTimersByTime(500));

  const [log, later] = Array.from(
    document.querySelectorAll<HTMLElement>('.reqore-notification-actions button')
  ).map((button) => getComputedStyle(button));
  expect(log.borderTopWidth).toBe('1px');
  expect(log.borderTopStyle).toBe('solid');
  expect(parseFloat(later.borderTopWidth) || 0).toBe(0);
});

/** With no padding under it, an action's outline lay on the notification's bottom edge. */
test("A notification's actions keep the gap over them under them where it has no padding there", () => {
  const marginsFor = (props: Record<string, unknown>) => {
    act(() => {
      render(
        <ReqoreUIProvider>
          <AddButton id='padding' title='Saved' actions={[{ label: 'Open' }]} {...props} />
        </ReqoreUIProvider>
      );
    });
    fireEvent.click(screen.getByText('Add Notification'));
    act(() => vi.advanceTimersByTime(500));
    const { style } = document.querySelector<HTMLElement>('.reqore-notification-actions')!;
    const margins = [parseFloat(style.marginTop), parseFloat(style.marginBottom) || 0];
    cleanup();

    return margins;
  };

  for (const padded of [false, 'horizontal']) {
    const [above, below] = marginsFor({ padded });
    // and the 2px the notification leaves between its lines
    expect(below).toBe(above + 2);
  }

  for (const padded of [true, 'vertical', undefined]) {
    expect(marginsFor({ padded })[1]).toBe(0);
  }
});

test('Notification draws an image icon from iconProps', async () => {
  const logo = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E';

  act(() => {
    render(
      <ReqoreUIProvider>
        <AddButton id='logo' icon='SparklingLine' iconProps={{ image: logo }} />
      </ReqoreUIProvider>
    );
  });

  fireEvent.click(screen.getByText('Add Notification'));

  act(() => vi.advanceTimersByTime(1000));

  // the image replaces the named icon, inside the toast's icon slot
  expect(document.querySelector('.reqore-notification-icon img')).toHaveAttribute('src', logo);
});
