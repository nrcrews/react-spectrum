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

import {Button} from '../src/Button';
import {classNames} from '@adobe/react-spectrum/private/utils/classNames';
import {ComboBox, ComboBoxStateContext} from '../src/ComboBox';
import {Input} from '../src/Input';
import {Keyboard} from '../src/Keyboard';
import {Label} from '../src/Label';
import {ListBox, ListBoxSection} from '../src/ListBox';
import {Popover} from '../src/Popover';
import {MyHeader, MyListBoxItem} from './utils';
import React, {useMemo, useState} from 'react';
import styles from '../example/index.css';
import {useFilter} from 'react-aria/useFilter';

/** Resolved from design-data: accent-background-color-default (dark) → rgb(64, 105, 253) */
export const ACCENT_BACKGROUND_COLOR_DEFAULT_DARK = 'rgb(64, 105, 253)';

export interface FontItem {
  id: string;
  name: string;
  section: 'recent' | 'document' | 'adobe-fonts';
}

const RECENT_FONTS = [
  'Source Sans 3',
  'Source Serif 4',
  'Source Code Pro',
  'Adobe Clean',
  'Minion Pro',
  'Myriad Pro',
  'Acumin Pro',
  'Tenor Sans',
  'Lato',
  'Montserrat',
  'Roboto',
  'Open Sans'
];

const DOCUMENT_FONTS = [
  'Minion 3',
  'Myriad Variable Concept',
  'Trajan Pro 3',
  'Adobe Garamond Pro',
  'Kozuka Gothic Pro',
  'Kozuka Mincho Pro',
  'Adobe Jenson Pro',
  'Warnock Pro',
  'Poplar Std',
  'Rosewood Std',
  'Tekton Pro',
  'Lithos Pro',
  'Mesquite Std',
  'Chaparral Pro',
  'Cronos Pro',
  'Arno Pro',
  'Birch Std',
  'Blackoak Std'
];

const ADOBE_FONTS = [
  'Acumin Variable Concept',
  'Acumin Pro Extra Condensed',
  'Acumin Pro SemiCondensed',
  'Acumin Pro Wide',
  'Adobe Caslon Pro',
  'Adobe Fan Heiti Std',
  'Adobe Fangsong Std',
  'Adobe Gothic Std',
  'Adobe Hebrew',
  'Adobe Heiti Std',
  'Adobe Kaiti Std',
  'Adobe Ming Std',
  'Adobe Myungjo Std',
  'Adobe Pi Std',
  'Adobe Song Std',
  'Adobe Text Pro',
  'Agency FB',
  'Algerian',
  'American Typewriter',
  'Antique Olive',
  'Arial Narrow',
  'Arial Rounded MT Bold',
  'Arnold Boecklin',
  'Avant Garde Gothic',
  'Baskerville Old Face',
  'Bauhaus 93',
  'Bell MT',
  'Bembo',
  'Berlin Sans FB',
  'Bernard MT Condensed',
  'Bodoni MT',
  'Book Antiqua',
  'Bookman Old Style',
  'Braggadocio',
  'Britannic Bold',
  'Broadway',
  'Brush Script MT',
  'Calibri',
  'Californian FB',
  'Calisto MT',
  'Cambria',
  'Candara',
  'Centaur',
  'Century Gothic',
  'Century Schoolbook',
  'Chiller',
  'Clarendon',
  'Colonna MT',
  'Comic Sans MS',
  'Consolas',
  'Constantia',
  'Cooper Black',
  'Copperplate Gothic',
  'Corbel',
  'Courier New',
  'Curlz MT',
  'DIN Alternate',
  'DIN Condensed',
  'Dauphin',
  'Desdemona',
  'DilleniaUPC',
  'Ebrima',
  'Edwardian Script ITC',
  'Elephant',
  'Engravers MT',
  'Eras Bold ITC',
  'Eras Demi ITC',
  'Eras Light ITC',
  'Eras Medium ITC',
  'Eurostile',
  'Felix Titling',
  'Footlight MT Light',
  'Forte',
  'Franklin Gothic Book',
  'Franklin Gothic Demi',
  'Franklin Gothic Demi Cond',
  'Franklin Gothic Heavy',
  'Franklin Gothic Medium',
  'Franklin Gothic Medium Cond',
  'Freestyle Script',
  'French Script MT',
  'Futura',
  'Gabriola',
  'Gadugi',
  'Garamond',
  'Georgia',
  'Gigi',
  'Gill Sans MT',
  'Gill Sans MT Condensed',
  'Gill Sans Ultra Bold',
  'Gill Sans Ultra Bold Condensed',
  'Gloucester MT Extra Condensed',
  'Goudy Old Style',
  'Goudy Stout',
  'Haettenschweiler',
  'Harlow Solid Italic',
  'Harrington',
  'High Tower Text',
  'Impact',
  'Imprint MT Shadow',
  'Informal Roman',
  'Jokerman',
  'Juice ITC',
  'Kristen ITC',
  'Kunstler Script',
  'Lucida Bright',
  'Lucida Calligraphy',
  'Lucida Console',
  'Lucida Fax',
  'Lucida Handwriting',
  'Lucida Sans',
  'Lucida Sans Typewriter',
  'Lucida Sans Unicode',
  'Magneto',
  'Maiandra GD',
  'Matura MT Script Capitals',
  'Mistral',
  'Modern No. 20',
  'Monotype Corsiva',
  'MS Gothic',
  'MS Mincho',
  'MS Outlook',
  'MS Reference Sans Serif',
  'MS Reference Specialty',
  'MT Extra',
  'Niagara Engraved',
  'Niagara Solid',
  'Nirmala UI',
  'OCR A Extended',
  'Old English Text MT',
  'Onyx',
  'Palace Script MT',
  'Palatino Linotype',
  'Papyrus',
  'Parchment',
  'Perpetua',
  'Perpetua Titling MT',
  'Playbill',
  'Poor Richard',
  'Pristina',
  'Rage Italic',
  'Ravie',
  'Rockwell',
  'Rockwell Condensed',
  'Rockwell Extra Bold',
  'Script MT Bold',
  'Segoe Print',
  'Segoe Script',
  'Segoe UI',
  'Segoe UI Light',
  'Segoe UI Semibold',
  'Segoe UI Symbol',
  'Showcard Gothic',
  'Snap ITC',
  'Stencil',
  'Sylfaen',
  'Symbol',
  'Tahoma',
  'Tempus Sans ITC',
  'Times New Roman',
  'Trebuchet MS',
  'Tw Cen MT',
  'Tw Cen MT Condensed',
  'Tw Cen MT Condensed Extra Bold',
  'Verdana',
  'Viner Hand ITC',
  'Vivaldi',
  'Vladimir Script',
  'Wide Latin',
  'Wingdings',
  'Wingdings 2',
  'Wingdings 3'
];

export const FONT_ITEMS: FontItem[] = [
  ...RECENT_FONTS.map((name, index) => ({
    id: `recent-${index}`,
    name,
    section: 'recent' as const
  })),
  ...DOCUMENT_FONTS.map((name, index) => ({
    id: `document-${index}`,
    name,
    section: 'document' as const
  })),
  ...ADOBE_FONTS.map((name, index) => ({
    id: `adobe-${index}`,
    name,
    section: 'adobe-fonts' as const
  }))
];

const SECTION_LABELS: Record<FontItem['section'], string> = {
  recent: 'Recent',
  document: 'Document',
  'adobe-fonts': 'Adobe Fonts'
};

function AccessibilityReviewPanel() {
  return (
    <ComboBoxStateContext.Consumer>
      {state => {
        if (!state) {
          return null;
        }

        let focusedItem = state.selectionManager.focusedKey
          ? state.collection.getItem(state.selectionManager.focusedKey)
          : null;
        let focusedName = focusedItem?.textValue ?? '—';

        return (
          <aside
            aria-label="Accessibility Review"
            data-testid="font-picker-a11y-review"
            style={{
              width: 280,
              flexShrink: 0,
              padding: 16,
              borderRadius: 8,
              background: '#1b1b1b',
              color: '#f5f5f5',
              border: '1px solid #3a3a3a',
              fontSize: 14,
              lineHeight: 1.5
            }}>
            <h2 style={{margin: '0 0 12px', fontSize: 16, fontWeight: 600}}>Accessibility Review</h2>
            <dl style={{margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 12px'}}>
              <dt style={{margin: 0, color: '#a8a8a8'}}>Dropdown open</dt>
              <dd style={{margin: 0}} data-testid="font-picker-a11y-open">
                {state.isOpen ? 'Yes' : 'No'}
              </dd>
              <dt style={{margin: 0, color: '#a8a8a8'}}>Focused item</dt>
              <dd style={{margin: 0}} data-testid="font-picker-a11y-focused">
                {focusedName}
              </dd>
            </dl>
            <div style={{marginTop: 16}}>
              <div style={{color: '#a8a8a8', marginBottom: 8}}>Keyboard</div>
              <ul
                data-testid="font-picker-a11y-keyboard-hints"
                style={{margin: 0, paddingLeft: 18, display: 'grid', gap: 6}}>
                <li>
                  <Keyboard>↑</Keyboard> / <Keyboard>↓</Keyboard> navigate options
                </li>
                <li>
                  <Keyboard>Enter</Keyboard> select font
                </li>
                <li>
                  <Keyboard>Esc</Keyboard> close menu
                </li>
                <li>Type to filter fonts</li>
              </ul>
            </div>
          </aside>
        );
      }}
    </ComboBoxStateContext.Consumer>
  );
}

export interface CreativeCloudFontPickerDemoProps {
  'data-testid'?: string;
}

export function CreativeCloudFontPickerDemo(props: CreativeCloudFontPickerDemoProps) {
  let [filterText, setFilterText] = useState('');
  let {contains} = useFilter({sensitivity: 'base'});

  let filteredItems = useMemo(() => {
    if (!filterText) {
      return FONT_ITEMS;
    }
    return FONT_ITEMS.filter(item => contains(item.name, filterText));
  }, [contains, filterText]);

  let sections = useMemo(() => {
    let recent = filteredItems.filter(item => item.section === 'recent');
    let document = filteredItems.filter(item => item.section === 'document');
    let adobeFonts = filteredItems.filter(item => item.section === 'adobe-fonts');
    return [
      {id: 'recent', label: SECTION_LABELS.recent, items: recent},
      {id: 'document', label: SECTION_LABELS.document, items: document},
      {id: 'adobe-fonts', label: SECTION_LABELS['adobe-fonts'], items: adobeFonts}
    ].filter(section => section.items.length > 0);
  }, [filteredItems]);

  return (
    <ComboBox
      aria-label="Font"
      inputValue={filterText}
      onInputChange={setFilterText}
      defaultSelectedKey={FONT_ITEMS[0]?.id}
      menuTrigger="focus"
      allowsEmptyCollection
      data-testid={props['data-testid']}
      style={{
        display: 'flex',
        gap: 24,
        alignItems: 'flex-start',
        padding: 24,
        minHeight: 360,
        background: '#141414',
        color: '#f5f5f5',
        borderRadius: 8
      }}>
      <div style={{flex: 1, minWidth: 320, maxWidth: 420}}>
        <Label style={{display: 'block', marginBottom: 8, fontWeight: 600}}>Font</Label>
        <div
          style={{
            display: 'flex',
            borderRadius: 6,
            border: '1px solid #4a4a4a',
            background: '#222',
            overflow: 'hidden'
          }}>
          <Input
            data-testid="font-picker-input"
            placeholder="Search fonts"
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              color: 'inherit',
              padding: '8px 12px',
              outline: 'none'
            }}
          />
          <Button
            data-testid="font-picker-trigger"
            style={{
              border: 'none',
              borderLeft: '1px solid #4a4a4a',
              background: ACCENT_BACKGROUND_COLOR_DEFAULT_DARK,
              color: '#fff',
              padding: '0 12px',
              borderRadius: 0
            }}>
            <span aria-hidden="true">▼</span>
          </Button>
        </div>
        <p style={{marginTop: 16, color: '#a8a8a8', fontSize: 13}}>
          Creative Cloud font picker demo with {FONT_ITEMS.length} mock Adobe fonts across Recent,
          Document, and Adobe Fonts sections.
        </p>
      </div>
      <AccessibilityReviewPanel />
      <Popover placement="bottom start" style={{width: 'var(--trigger-width)'}}>
        <ListBox
          data-testid="font-picker-listbox"
          className={styles.menu}
          style={{
            width: 'var(--trigger-width)',
            maxHeight: 200,
            overflow: 'auto',
            background: '#222',
            borderColor: '#4a4a4a',
            color: '#f5f5f5'
          }}>
          {sections.map(section => (
            <ListBoxSection key={section.id} id={section.id} className={styles.group}>
              <MyHeader style={{padding: '6px 8px', color: '#a8a8a8', fontSize: 12}}>
                {section.label}
              </MyHeader>
              {section.items.map(item => (
                <MyListBoxItem
                  key={item.id}
                  id={item.id}
                  textValue={item.name}
                  className={({isFocused, isSelected, isFocusVisible}) =>
                    classNames(styles, 'item', {
                      focused: isFocused,
                      selected: isSelected,
                      focusVisible: isFocusVisible
                    })
                  }
                  style={({isFocused, isSelected}) => ({
                    color: '#f5f5f5',
                    background:
                      isFocused || isSelected ? ACCENT_BACKGROUND_COLOR_DEFAULT_DARK : 'transparent'
                  })}>
                  {item.name}
                </MyListBoxItem>
              ))}
            </ListBoxSection>
          ))}
        </ListBox>
      </Popover>
    </ComboBox>
  );
}
