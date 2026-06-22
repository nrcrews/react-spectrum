/*
 * Copyright 2020 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import {actHook as act, renderHook} from '@react-spectrum/test-utils-internal';
import {Item} from 'react-stately/Item';
import React from 'react';
import {useComboBox} from '../../src/combobox/useComboBox';
import {useComboBoxState} from 'react-stately/useComboBoxState';

describe('useComboBox', function () {
  let preventDefault = jest.fn();
  let stopPropagation = jest.fn();
  let openSpy = jest.fn();
  let toggleSpy = jest.fn();
  let event = e => ({
    ...e,
    nativeEvent: {
      isComposing: false
    },
    preventDefault,
    stopPropagation
  });

  let defaultProps = {
    items: [{id: 1, name: 'one'}],
    children: props => <Item>{props.name}</Item>
  };

  let props = {
    label: 'test label',
    popoverRef: {
      current: document.createElement('div')
    },
    buttonRef: {
      current: document.createElement('button')
    },
    inputRef: {
      current: document.createElement('input')
    },
    listBoxRef: {
      current: document.createElement('div')
    }
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should not infinite loop when children is an inline function', function () {
    let {result} = renderHook(() => {
      let inlineProps = {
        items: [
          {id: 'a', name: 'Option A'},
          {id: 'b', name: 'Option B'}
        ],
        children: item => (
          <Item key={item.id} textValue={item.name}>
            {item.name}
          </Item>
        ),
        placeholder: 'Select...',
        allowsCustomValue: true,
        menuTrigger: 'focus'
      };
      let state = useComboBoxState(inlineProps);
      return useComboBox({...inlineProps, ...props}, state);
    });
    expect(result.current.inputProps).toBeDefined();
    expect(result.current.inputProps.role).toBe('combobox');
  });

  it('should return default props for all the button group elements', function () {
    let {result} = renderHook(() => useComboBox(props, useComboBoxState(defaultProps)));
    let {buttonProps, inputProps, listBoxProps, labelProps} = result.current;

    expect(labelProps.id).toBeTruthy();
    expect(labelProps.htmlFor).toBe(inputProps.id);
    expect(inputProps.id).toBeTruthy();
    expect(inputProps['aria-labelledby']).toBe(labelProps.id);
    expect(inputProps.role).toBe('combobox');
    expect(inputProps['aria-autocomplete']).toBe('list');
    expect(inputProps['aria-controls']).toBeFalsy();
    expect(inputProps['aria-activedescendant']).toBeFalsy();
    expect(listBoxProps.id).toBeTruthy();
    expect(listBoxProps['aria-labelledby']).toBe(`${listBoxProps.id} ${labelProps.id}`);
    expect(buttonProps.id).toBeTruthy();
    expect(buttonProps.excludeFromTabOrder).toBeTruthy();
    expect(buttonProps['aria-haspopup']).toBeTruthy();
    expect(buttonProps['aria-expanded']).toBeFalsy();
    expect(buttonProps['aria-controls']).toBeFalsy();
    expect(buttonProps['onPress']).toBeTruthy();
    expect(buttonProps['onPressStart']).toBeTruthy();
    expect(buttonProps['onKeyDown']).toBeTruthy();
  });

  it('should prevent default on Enter if isOpen', function () {
    let {result: state} = renderHook(props => useComboBoxState(props), {
      initialProps: {...props, allowsEmptyCollection: true}
    });
    act(() => {
      // set combobox state to open
      state.current.open();
    });

    let {result, rerender} = renderHook(props => useComboBox(props, state.current), {
      initialProps: props
    });
    let {inputProps} = result.current;

    act(() => {
      inputProps.onKeyDown(event({key: 'Enter'}));
    });

    expect(preventDefault).toHaveBeenCalledTimes(1);

    act(() => {
      // set combobox state to close
      state.current.close();
    });

    // Rerender so updated state value is propagated to useComboBox
    rerender(props);
    result.current.inputProps.onKeyDown(event({key: 'Enter'}));
    expect(preventDefault).toHaveBeenCalledTimes(1);
  });

  it('should only call commit on Tab when the menu is open', function () {
    let commitSpy = jest.fn();
    let {result: state} = renderHook(props => useComboBoxState(props), {initialProps: props});
    let closedState = {...state.current, isOpen: false, commit: commitSpy};
    let {result: closedResult} = renderHook(props => useComboBox(props, closedState), {
      initialProps: props
    });
    act(() => {
      closedResult.current.inputProps.onKeyDown(event({key: 'Tab'}));
    });
    expect(commitSpy).toHaveBeenCalledTimes(0);
    let openState = {...state.current, isOpen: true, commit: commitSpy};
    let {result: openResult} = renderHook(props => useComboBox(props, openState), {
      initialProps: props
    });
    act(() => {
      openResult.current.inputProps.onKeyDown(event({key: 'Tab'}));
    });
    expect(commitSpy).toHaveBeenCalledTimes(1);
  });

  it('calls open and toggle with the expected parameters when arrow down/up/trigger button is pressed', function () {
    let {result: state} = renderHook(props => useComboBoxState(props), {initialProps: props});
    state.current.open = openSpy;
    state.current.toggle = toggleSpy;

    let {result} = renderHook(props => useComboBox(props, state.current), {initialProps: props});
    let {inputProps, buttonProps} = result.current;
    inputProps.onKeyDown(event({key: 'ArrowDown'}));
    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(openSpy).toHaveBeenLastCalledWith('first', 'manual');
    expect(toggleSpy).toHaveBeenCalledTimes(0);
    inputProps.onKeyDown(event({key: 'ArrowUp'}));
    expect(openSpy).toHaveBeenCalledTimes(2);
    expect(openSpy).toHaveBeenLastCalledWith('last', 'manual');
    expect(toggleSpy).toHaveBeenCalledTimes(0);
    buttonProps.onPress(event({pointerType: 'touch'}));
    expect(openSpy).toHaveBeenCalledTimes(2);
    expect(toggleSpy).toHaveBeenCalledTimes(1);
    expect(toggleSpy).toHaveBeenLastCalledWith(null, 'manual');
    buttonProps.onPressStart(event({pointerType: 'mouse'}));
    expect(openSpy).toHaveBeenCalledTimes(2);
    expect(toggleSpy).toHaveBeenCalledTimes(2);
    expect(toggleSpy).toHaveBeenLastCalledWith(null, 'manual');
  });

  it('should call onBlur when no button provided and you leave the field', function () {
    let onBlurMock = jest.fn();
    let initialProps = {...props, buttonRef: {current: null}, onBlur: onBlurMock};
    let {result: state} = renderHook(props => useComboBoxState(props), {initialProps});
    let {result} = renderHook(props => useComboBox(props, state.current), {initialProps});
    let {inputProps} = result.current;

    inputProps.onBlur(event({relatedTarget: null}));

    expect(onBlurMock).toHaveBeenCalledTimes(1);
  });

  it.each`
    Name          | componentProps
    ${'disabled'} | ${{isDisabled: true}}
    ${'readonly'} | ${{isReadOnly: true}}
  `(
    "press and keyboard events on the button doesn't toggle the menu if $Name",
    function ({componentProps}) {
      let additionalProps = {
        ...props,
        ...componentProps
      };

      let {result: state} = renderHook(props => useComboBoxState(props), {
        initialProps: additionalProps
      });
      state.current.open = openSpy;
      state.current.toggle = toggleSpy;

      let {result} = renderHook(props => useComboBox(props, state.current), {
        initialProps: additionalProps
      });
      let {buttonProps} = result.current;
      buttonProps.onKeyDown(event({key: 'ArrowDown'}));
      expect(openSpy).toHaveBeenCalledTimes(0);
      expect(toggleSpy).toHaveBeenCalledTimes(0);
      buttonProps.onKeyDown(event({key: 'ArrowUp'}));
      expect(openSpy).toHaveBeenCalledTimes(0);
      expect(toggleSpy).toHaveBeenCalledTimes(0);
      expect(buttonProps.isDisabled).toBeTruthy();
    }
  );

  describe('keyboard navigation in scrollable popover', function () {
    let scrollIntoViewSpy;
    let originalScrollTop;

    beforeEach(() => {
      scrollIntoViewSpy = jest.fn();
      window.HTMLElement.prototype.scrollIntoView = scrollIntoViewSpy;
      originalScrollTop = document.documentElement.scrollTop;
      document.documentElement.scrollTop = 0;
    });

    afterEach(() => {
      jest.restoreAllMocks();
      document.documentElement.scrollTop = originalScrollTop;
    });

    it('should keep dropdown open when navigating past last visible item in scrollable list', function () {
      let items = Array.from({length: 20}, (_, i) => ({
        id: i + 1,
        name: `Item ${i + 1}`
      }));

      let scrollableProps = {
        ...props,
        items,
        children: item => <Item key={item.id}>{item.name}</Item>
      };

      let {result: state} = renderHook(propsArg => useComboBoxState(propsArg), {
        initialProps: scrollableProps
      });

      act(() => {
        state.current.open('first', 'manual');
      });

      let {result, rerender} = renderHook(propsArg => useComboBox(propsArg, state.current), {
        initialProps: scrollableProps
      });

      expect(state.current.isOpen).toBe(true);
      let {inputProps} = result.current;
      expect(inputProps['aria-expanded']).toBe(true);

      // Navigate down through multiple items
      for (let i = 0; i < 15; i++) {
        act(() => {
          state.current.selectionManager.setFocusedKey((i + 1).toString());
        });
        rerender(scrollableProps);
      }

      // Verify dropdown is still open after navigating past visible items
      expect(state.current.isOpen).toBe(true);
      expect(result.current.inputProps['aria-expanded']).toBe(true);
    });

    it('should not change document scrollTop when navigating through scrollable list', function () {
      let items = Array.from({length: 20}, (_, i) => ({
        id: i + 1,
        name: `Item ${i + 1}`
      }));

      let scrollableProps = {
        ...props,
        items,
        children: item => <Item key={item.id}>{item.name}</Item>
      };

      let {result: state} = renderHook(propsArg => useComboBoxState(propsArg), {
        initialProps: scrollableProps
      });

      act(() => {
        state.current.open('first', 'manual');
      });

      let {result, rerender} = renderHook(propsArg => useComboBox(propsArg, state.current), {
        initialProps: scrollableProps
      });

      let initialScrollTop = document.documentElement.scrollTop;
      let initialWindowScrollY = window.scrollY;

      // Navigate through items
      for (let i = 0; i < 10; i++) {
        act(() => {
          state.current.selectionManager.setFocusedKey((i + 1).toString());
        });
        rerender(scrollableProps);
      }

      // Verify document scroll position hasn't changed
      expect(document.documentElement.scrollTop).toBe(initialScrollTop);
      expect(window.scrollY).toBe(initialWindowScrollY);
    });

    it('should maintain aria-expanded=true when arrow keying beyond visible items', function () {
      let items = Array.from({length: 15}, (_, i) => ({
        id: i + 1,
        name: `Option ${i + 1}`
      }));

      let scrollableProps = {
        ...props,
        items,
        children: item => <Item key={item.id}>{item.name}</Item>
      };

      let {result: state} = renderHook(propsArg => useComboBoxState(propsArg), {
        initialProps: scrollableProps
      });

      act(() => {
        state.current.open('first', 'manual');
      });

      let {result, rerender} = renderHook(propsArg => useComboBox(propsArg, state.current), {
        initialProps: scrollableProps
      });

      // Start from first item
      act(() => {
        state.current.selectionManager.setFocusedKey('1');
      });
      rerender(scrollableProps);

      expect(result.current.inputProps['aria-expanded']).toBe(true);
      expect(state.current.isOpen).toBe(true);

      // Navigate to middle items
      act(() => {
        state.current.selectionManager.setFocusedKey('8');
      });
      rerender(scrollableProps);

      expect(result.current.inputProps['aria-expanded']).toBe(true);
      expect(state.current.isOpen).toBe(true);

      // Navigate to last items
      act(() => {
        state.current.selectionManager.setFocusedKey('15');
      });
      rerender(scrollableProps);

      expect(result.current.inputProps['aria-expanded']).toBe(true);
      expect(state.current.isOpen).toBe(true);
    });

    it('should keep aria-controls set during keyboard navigation in scrollable list', function () {
      let items = Array.from({length: 25}, (_, i) => ({
        id: i + 1,
        name: `Item ${i + 1}`
      }));

      let scrollableProps = {
        ...props,
        items,
        children: item => <Item key={item.id}>{item.name}</Item>
      };

      let {result: state} = renderHook(propsArg => useComboBoxState(propsArg), {
        initialProps: scrollableProps
      });

      let {result, rerender} = renderHook(propsArg => useComboBox(propsArg, state.current), {
        initialProps: scrollableProps
      });

      let listBoxId = result.current.listBoxProps.id;

      act(() => {
        state.current.open('first', 'manual');
      });
      rerender(scrollableProps);

      expect(result.current.inputProps['aria-controls']).toBe(listBoxId);

      // Navigate through many items
      for (let i = 1; i <= 20; i++) {
        act(() => {
          state.current.selectionManager.setFocusedKey(i.toString());
        });
        rerender(scrollableProps);
        expect(result.current.inputProps['aria-controls']).toBe(listBoxId);
      }
    });

    it('should update aria-activedescendant correctly while navigating scrollable list', function () {
      let items = Array.from({length: 30}, (_, i) => ({
        id: i + 1,
        name: `Entry ${i + 1}`
      }));

      let scrollableProps = {
        ...props,
        items,
        children: item => <Item key={item.id}>{item.name}</Item>
      };

      let {result: state} = renderHook(propsArg => useComboBoxState(propsArg), {
        initialProps: scrollableProps
      });

      act(() => {
        state.current.open('first', 'manual');
      });

      let {result, rerender} = renderHook(propsArg => useComboBox(propsArg, state.current), {
        initialProps: scrollableProps
      });

      let listBoxId = result.current.listBoxProps.id;

      // Navigate to various items in the scrollable list
      let testKeys = ['1', '5', '10', '15', '20', '25', '30'];

      for (let key of testKeys) {
        act(() => {
          state.current.selectionManager.setFocusedKey(key);
        });
        rerender(scrollableProps);

        let expectedId = `${listBoxId}-option-${key}`;
        expect(result.current.inputProps['aria-activedescendant']).toBe(expectedId);
        expect(state.current.isOpen).toBe(true);
      }
    });
  });
});
