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
  FONT_COUNT,
  FONT_SECTIONS
} from '../stories/CreativeCloudFontPickerDemo';
import {pointerMap, render, within} from '@react-spectrum/test-utils-internal';
import {User} from '@react-aria/test-utils';
import userEvent from '@testing-library/user-event';

describe('Creative Cloud Font Picker', () => {
  let user;
  let testUtilUser = new User();
  let clientHeightSpy;
  let scrollHeightSpy;
  let originalScrollIntoView;

  beforeAll(() => {
    jest.useFakeTimers();
    user = userEvent.setup({delay: null, pointerMap});
    originalScrollIntoView = window.HTMLElement.prototype.scrollIntoView;
    window.HTMLElement.prototype.scrollIntoView = jest.fn();
  });

  beforeEach(() => {
    clientHeightSpy = jest
      .spyOn(window.HTMLElement.prototype, 'clientHeight', 'get')
      .mockImplementation(() => 200);
    scrollHeightSpy = jest
      .spyOn(window.HTMLElement.prototype, 'scrollHeight', 'get')
      .mockImplementation(() => 2400);
  });

  afterEach(() => {
    clientHeightSpy.mockRestore();
    scrollHeightSpy.mockRestore();
    jest.clearAllMocks();
    act(() => jest.runAllTimers());
  });

  afterAll(() => {
    window.HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
    jest.restoreAllMocks();
  });

  it('renders 150+ mock fonts across grouped sections', () => {
    expect(FONT_COUNT).toBeGreaterThanOrEqual(150);
    expect(FONT_SECTIONS.map(section => section.name)).toEqual([
      'Recent',
      'Document',
      'Adobe Fonts'
    ]);
  });

  it('keeps the dropdown open when navigating past the last visible item (#8298)', async () => {
    let tree = render(<CreativeCloudFontPickerDemo />);
    let comboboxTester = testUtilUser.createTester('ComboBox', {
      root: tree.getByTestId('font-picker-combobox')
    });

    await comboboxTester.open();
    act(() => {
      jest.runAllTimers();
    });

    let listbox = comboboxTester.getListbox();
    expect(listbox).toBeVisible();
    expect(within(listbox).getAllByRole('option').length).toBe(FONT_COUNT);

    let combobox = comboboxTester.getCombobox();
    let options = within(listbox).getAllByRole('option');
    for (let i = 0; i < 25; i++) {
      await user.keyboard('{ArrowDown}');
      act(() => {
        jest.runAllTimers();
      });
    }

    expect(comboboxTester.getListbox()).toBeVisible();
    expect(combobox).toHaveAttribute('aria-activedescendant');
    expect(
      document.getElementById(combobox.getAttribute('aria-activedescendant'))
    ).not.toBe(options[0]);
    expect(tree.getByTestId('font-picker-open-state')).toHaveTextContent('Yes');
    expect(tree.getByTestId('font-picker-focused-item')).not.toHaveTextContent('None');
  });

  it('updates the accessibility review panel while navigating with the keyboard', async () => {
    let tree = render(<CreativeCloudFontPickerDemo />);
    let comboboxTester = testUtilUser.createTester('ComboBox', {
      root: tree.getByTestId('font-picker-combobox')
    });

    expect(tree.getByTestId('font-picker-open-state')).toHaveTextContent('No');
    expect(tree.getByTestId('font-picker-focused-item')).toHaveTextContent('None');

    await comboboxTester.open();
    act(() => {
      jest.runAllTimers();
    });

    expect(tree.getByTestId('font-picker-open-state')).toHaveTextContent('Yes');

    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    act(() => {
      jest.runAllTimers();
    });

    expect(tree.getByTestId('font-picker-open-state')).toHaveTextContent('Yes');
    expect(tree.getByTestId('font-picker-focused-item').textContent).not.toBe('None');
    expect(tree.getByTestId('font-picker-focused-item').textContent.length).toBeGreaterThan(0);
    expect(tree.getByTestId('font-picker-keyboard-hints')).toHaveTextContent(
      'Arrow Up/Down to move focus. Enter to select. Escape to dismiss. Type to filter fonts.'
    );
  });

  it('filters fonts while keeping the menu open for keyboard navigation', async () => {
    let tree = render(<CreativeCloudFontPickerDemo />);
    let comboboxTester = testUtilUser.createTester('ComboBox', {
      root: tree.getByTestId('font-picker-combobox')
    });

    act(() => {
      comboboxTester.getCombobox().focus();
    });
    await user.keyboard('tra');
    act(() => {
      jest.runAllTimers();
    });

    let listbox = comboboxTester.getListbox();
    expect(listbox).toBeVisible();

    let options = within(listbox).getAllByRole('option');
    expect(options.length).toBeGreaterThan(0);
    expect(options.length).toBeLessThan(FONT_COUNT);
    expect(options.some(option => option.textContent.includes('Trajan Pro'))).toBe(true);

    for (let i = 0; i < options.length; i++) {
      await user.keyboard('{ArrowDown}');
      act(() => {
        jest.runAllTimers();
      });
    }

    expect(comboboxTester.getListbox()).toBeVisible();
    expect(tree.getByTestId('font-picker-open-state')).toHaveTextContent('Yes');
  });
});
