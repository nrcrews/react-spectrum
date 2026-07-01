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

import {CreativeCloudFontPickerDemo} from './CreativeCloudFontPickerDemo';
import {Meta, StoryObj} from '@storybook/react';
import React from 'react';

export default {
  title: 'React Aria Components/Creative Cloud Font Picker',
  component: CreativeCloudFontPickerDemo,
  parameters: {
    layout: 'padded',
    description: {
      component:
        'Creative Cloud font picker demo using ComboBox with searchable sections, a scrollable popover, and a live accessibility review panel. Accent styling uses the Spectrum `accent-background-color-default` token resolved for dark mode.'
    }
  }
} as Meta<typeof CreativeCloudFontPickerDemo>;

export type CreativeCloudFontPickerStory = StoryObj<typeof CreativeCloudFontPickerDemo>;

export const FontPicker: CreativeCloudFontPickerStory = {
  render: () => <CreativeCloudFontPickerDemo data-testid="creative-cloud-font-picker" />,
  parameters: {
    description: {
      story:
        'Open the font picker, type to filter, and use arrow keys to move past the last visible item. The dropdown should stay open and the page should not scroll. The Accessibility Review panel reflects open state and keyboard focus.'
    }
  }
};
