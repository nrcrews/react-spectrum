/*
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import {act} from '@testing-library/react';
import {
  CreativeCloudFontPickerDemo,
  FONT_ITEMS
} from '../stories/CreativeCloudFontPickerDemo';
import {pointerMap, render, within} from '@react-spectrum/test-utils-internal';
import {User} from '@react-aria/test-utils';
import userEvent from '@testing-library/user-event';
import React from 'react';

describe('CreativeCloudFontPicker', () => {
  let user;
  let testUtilUser = new User();

  beforeAll(() => {
    jest.useFakeTimers();
    user = userEvent.setup({delay: null, pointerMap});
  });

  beforeEach(() => {
    document.body.style.height = '200vh';
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  });

  afterEach(() => {
    document.body.style.height = '';
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    jest.clearAllMocks();
    act(() => jest.runAllTimers());
  });

  it('includes 150+ mock Adobe fonts across sections', () => {
    expect(FONT_ITEMS.length).toBeGreaterThanOrEqual(150);
    expect(FONT_ITEMS.some(item => item.section === 'recent')).toBe(true);
    expect(FONT_ITEMS.some(item => item.section === 'document')).toBe(true);
    expect(FONT_ITEMS.some(item => item.section === 'adobe-fonts')).toBe(true);
  });

  it('filters fonts when typing in the combobox', async () => {
    let tree = render(<CreativeCloudFontPickerDemo data-testid="creative-cloud-font-picker" />);
    let comboboxTester = testUtilUser.createTester('ComboBox', {root: tree.container});

    comboboxTester.setInteractionType('keyboard');
    await comboboxTester.open({triggerBehavior: 'focus'});

    let listbox = comboboxTester.getListbox();
    expect(listbox).toBeTruthy();
    expect(within(listbox).getAllByRole('option').length).toBeGreaterThan(10);

    await user.keyboard('minion');
    act(() => jest.runAllTimers());

    let options = within(listbox).getAllByRole('option');
    expect(options.length).toBeGreaterThan(0);
    expect(options.every(option => /minion/i.test(option.textContent || ''))).toBe(true);
  });

  it('keeps the dropdown open and does not scroll the page when arrowing past the last visible item (#8298)', async () => {
    jest.restoreAllMocks();
    jest.spyOn(window.HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function () {
      if (this.getAttribute?.('data-testid') === 'font-picker-listbox') {
        return 200;
      }
      return 300;
    });

    let tree = render(<CreativeCloudFontPickerDemo data-testid="creative-cloud-font-picker" />);
    let comboboxTester = testUtilUser.createTester('ComboBox', {root: tree.container});

    comboboxTester.setInteractionType('keyboard');
    await comboboxTester.open({triggerBehavior: 'focus'});

    let listbox = comboboxTester.getListbox();
    expect(listbox).toBeTruthy();

    let initialPageScroll = document.documentElement.scrollTop;
    let visibleOptions = within(listbox).getAllByRole('option');
    expect(visibleOptions.length).toBeGreaterThan(0);

    for (let i = 0; i < visibleOptions.length + 8; i++) {
      await user.keyboard('{ArrowDown}');
      act(() => jest.runAllTimers());
    }

    expect(comboboxTester.getListbox()).toBeTruthy();
    expect(document.documentElement.scrollTop).toBe(initialPageScroll);

    expect(tree.getByTestId('font-picker-a11y-focused').textContent).not.toBe('—');
    expect(tree.getByTestId('font-picker-a11y-open').textContent).toBe('Yes');
  });

  it('updates the accessibility review panel for open state and keyboard hints', async () => {
    let tree = render(<CreativeCloudFontPickerDemo data-testid="creative-cloud-font-picker" />);

    expect(tree.getByTestId('font-picker-a11y-open').textContent).toBe('No');
    expect(tree.getByTestId('font-picker-a11y-keyboard-hints')).toHaveTextContent('navigate options');
    expect(tree.getByTestId('font-picker-a11y-keyboard-hints')).toHaveTextContent('Type to filter fonts');

    let comboboxTester = testUtilUser.createTester('ComboBox', {root: tree.container});
    comboboxTester.setInteractionType('keyboard');
    await comboboxTester.open({triggerBehavior: 'focus'});

    expect(tree.getByTestId('font-picker-a11y-open').textContent).toBe('Yes');

    await user.keyboard('{ArrowDown}');
    act(() => jest.runAllTimers());

    expect(tree.getByTestId('font-picker-a11y-focused').textContent).not.toBe('—');
  });
});
