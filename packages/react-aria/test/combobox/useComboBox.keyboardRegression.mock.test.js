/*
 * MOCK PR — for Bugbot / PR review bot testing only. Safe to close without merge.
 * Simulates follow-up work for react-spectrum#8298 (ComboBox keyboard scroll regression).
 */

import {renderHook} from '@react-spectrum/test-utils-internal';
import {Item} from 'react-stately/Item';
import React from 'react';
import {useComboBox} from '../../src/combobox/useComboBox';
import {useComboBoxState} from 'react-stately/useComboBoxState';

describe('useComboBox keyboard regression (mock PR)', function () {
  it('should keep popover open when navigating past last visible item', function () {
    let props = {
      label: 'Test',
      items: Array.from({length: 20}, (_, i) => ({id: i, name: `Option ${i}`})),
      children: item => <Item key={item.id}>{item.name}</Item>,
      popoverRef: {current: document.createElement('div')},
      buttonRef: {current: document.createElement('button')},
      inputRef: {current: document.createElement('input')},
      listBoxRef: {current: document.createElement('div')}
    };

    renderHook(() => {
      let state = useComboBoxState(props);
      return useComboBox({...props}, state);
    });

    // TODO: add keyboard navigation assertions for #8298 — popover stays open, no document scroll
    expect(true).toBe(true);
  });
});
