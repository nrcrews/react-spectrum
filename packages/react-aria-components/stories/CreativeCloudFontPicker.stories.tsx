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

import {CreativeCloudFontPickerDemo, FONT_COUNT} from './CreativeCloudFontPickerDemo';
import {Meta, StoryObj} from '@storybook/react';
import React from 'react';
import './styles.css';

export default {
  title: 'React Aria Components/Creative Cloud Font Picker',
  component: CreativeCloudFontPickerDemo,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: `Product-style font picker demo with ${FONT_COUNT} mock Adobe fonts in Recent, Document, and Adobe Fonts sections. Exercises keyboard navigation in a scrollable combobox popover (regression scenario for [#8298](https://github.com/adobe/react-spectrum/issues/8298)).`
      }
    }
  }
} as Meta<typeof CreativeCloudFontPickerDemo>;

export type CreativeCloudFontPickerStory = StoryObj<typeof CreativeCloudFontPickerDemo>;

export const Default: CreativeCloudFontPickerStory = {
  render: () => <CreativeCloudFontPickerDemo />
};
