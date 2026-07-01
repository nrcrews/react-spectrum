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

import {classNames} from '@adobe/react-spectrum/private/utils/classNames';
import {Button} from '../src/Button';
import {Collection} from 'react-aria/Collection';
import {ComboBox, ComboBoxStateContext} from '../src/ComboBox';
import {Group} from '../src/Group';
import {Header} from '../src/Header';
import {Input} from '../src/Input';
import {Label} from '../src/Label';
import {ListBox, ListBoxItem, ListBoxSection} from '../src/ListBox';
import {Popover} from '../src/Popover';
import React, {useContext, useMemo, useState} from 'react';
import styles from '../example/index.css';
import {useFilter} from 'react-aria/useFilter';
import './styles.css';

/**
 * Resolved via @adobe/design-data-mcp `design-data-resolve`:
 * property=accent-background-color-default, colorScheme=dark
 */
export const ACCENT_BACKGROUND_COLOR_DEFAULT = 'rgb(64, 105, 253)';

/**
 * Resolved via @adobe/design-data-mcp `design-data-resolve`:
 * property=accent-background-color-hover, colorScheme=dark
 */
export const ACCENT_BACKGROUND_COLOR_HOVER = 'rgb(52, 91, 248)';

export interface FontItem {
  id: string;
  name: string;
}

export interface FontSection {
  id: string;
  name: string;
  children: FontItem[];
}

const RECENT_FONT_NAMES = [
  'Source Sans 3',
  'Minion Pro',
  'Myriad Pro',
  'Adobe Clean',
  'Acumin Pro',
  'Proxima Nova'
];

const DOCUMENT_FONT_NAMES = [
  'Times New Roman',
  'Arial',
  'Helvetica Neue',
  'Georgia',
  'Courier New',
  'Trebuchet MS',
  'Palatino Linotype',
  'Verdana',
  'Tahoma',
  'Gill Sans',
  'Futura PT',
  'Brandon Grotesque'
];

const ADOBE_FONT_NAMES = [
  'Adobe Garamond Pro',
  'Adobe Caslon Pro',
  'Adobe Jenson Pro',
  'Adobe Text Pro',
  'Adobe Handwriting',
  'Acumin Variable Concept',
  'Acumin Pro Wide',
  'Acumin Pro Condensed',
  'Acumin Pro Extra Condensed',
  'Alda',
  'Alverata',
  'Ambroise',
  'Amelia',
  'Anisette',
  'Antique Olive',
  'Apercu',
  'Arno Pro',
  'Athelas',
  'Avenir Next',
  'Avenir Next Condensed',
  'Baskerville URW',
  'Bely Display',
  'Bickham Script Pro',
  'Birra',
  'Brandon Text',
  'Bree',
  'Brevia',
  'Brioso Pro',
  'Burlingame',
  'Caecilia',
  'Calcite Pro',
  'Caliban',
  'Cantarell',
  'Cardea',
  'Carol Gothic',
  'Carter Sans',
  'Celeste',
  'Chaparral Pro',
  'Cholla',
  'Clarendon URW',
  'Coquette',
  'Cronos Pro',
  'Cronos Pro Display',
  'Cutive Mono',
  'DIN Next',
  'DIN Next Rounded',
  'DIN Next Stencil',
  'Dolly',
  'Eccentric Std',
  'Europa',
  'Fairplex',
  'Felt Tip Roman',
  'Felt Tip Woman',
  'Filosofia',
  'Flood',
  'Folio',
  'Fresco',
  'Friz Quadrata',
  'Futura',
  'Garamond Premier Pro',
  'Garamond Premier Pro Display',
  'Gastromond',
  'Gimlet Display',
  'Gimlet Text',
  'Gotham',
  'Gotham Narrow',
  'Gotham Rounded',
  'Granjon',
  'Graphik',
  'Guardian Egyptian',
  'Guardian Sans',
  'Gyst',
  'Halyard Display',
  'Halyard Micro',
  'Halyard Text',
  'Harriet Display',
  'Harriet Text',
  'Helvetica',
  'Hypatia Sans Pro',
  'Ibis Display',
  'Ibis Text',
  'Ingeborg',
  'Ingleby',
  'Iskra',
  'ITC Avant Garde Gothic',
  'ITC Berkeley Oldstyle',
  'ITC Bodoni Seventytwo',
  'ITC Cheltenham',
  'ITC Clearface',
  'ITC Franklin Gothic',
  'ITC Galliard',
  'ITC Garamond',
  'ITC Kabel',
  'ITC Legacy Serif',
  'ITC Lubalin Graph',
  'ITC New Baskerville',
  'ITC Novarese',
  'ITC Officina Sans',
  'ITC Officina Serif',
  'ITC Stone Humanist',
  'ITC Stone Informal',
  'ITC Stone Sans',
  'ITC Stone Serif',
  'ITC Zapf Chancery',
  'ITC Zapf Dingbats',
  'JAF Facit',
  'JAF Herb',
  'JAF Lapture',
  'JAF Mashine',
  'JAF Peacock',
  'JAF Zalamander',
  'Jenson',
  'Joanna',
  'Jubilat',
  'Kade',
  'Kazimir',
  'Kepler Std',
  'Kievit',
  'Kinesis Pro',
  'Kis',
  'Korolev',
  'Lapture',
  'Le Monde Courrier',
  'Le Monde Journal',
  'Le Monde Livre',
  'Le Monde Sans',
  'Lexia',
  'Liza',
  'Lubalin Graph',
  'Lusta',
  'Magma',
  'Mallory',
  'Mandevilla',
  'Marselis',
  'Mason Sans',
  'Mason Serif',
  'Mata Hari',
  'Meno Banner',
  'Meno Display',
  'Meno Text',
  'Mercury Display',
  'Mercury Text',
  'Meta',
  'Milo',
  'Museo',
  'Museo Sans',
  'Museo Slab',
  'Neue Haas Grotesk',
  'Neue Haas Unica',
  'Neue Kabel',
  'Neue Swift',
  'Neuzeit Grotesk',
  'Nimrod',
  'Nueva Std',
  'Nunito Sans',
  'OCR-A',
  'OCR-B',
  'Orpheus Pro',
  'Orpheus Pro Small Caps',
  'Oswald',
  'Palatino',
  'Parka',
  'Perpetua',
  'Poppl-Laudatio',
  'Poppl-Pontifex',
  'Poppl-Residenz',
  'Prestige Elite',
  'Prestige Elite Std',
  'Quire Sans',
  'Raleigh',
  'Rongel',
  'Rosewood',
  'Rotis Sans Serif',
  'Rotis Serif',
  'Sabon Next',
  'Sanvito Pro',
  'Serifa',
  'Serlio',
  'Shinn',
  'Soho',
  'Soho Gothic',
  'Source Code Pro',
  'Source Han Sans',
  'Source Han Serif',
  'Source Serif 4',
  'Stratos',
  'Sweet Sans',
  'Sweet Sans Pro',
  'Sylph',
  'Tekton Pro',
  'Tenon',
  'Thesis',
  'Trade Gothic',
  'Trade Gothic Next',
  'Trajan Pro',
  'Triumvirate',
  'Utopia',
  'Utopia Std',
  'VAG Rounded',
  'Walbaum',
  'Warnock Pro',
  'Whitney',
  'Wilma',
  'Winco',
  'Woodland',
  'Yoga Sans',
  'Zapfino Extra LT Pro',
  'Zeitung',
  'Zilla Slab'
];

function toFontItems(names: string[], prefix: string): FontItem[] {
  return names.map(name => ({
    id: `${prefix}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name
  }));
}

export function getFontSections(): FontSection[] {
  return [
    {
      id: 'recent',
      name: 'Recent',
      children: toFontItems(RECENT_FONT_NAMES, 'recent')
    },
    {
      id: 'document',
      name: 'Document',
      children: toFontItems(DOCUMENT_FONT_NAMES, 'document')
    },
    {
      id: 'adobe-fonts',
      name: 'Adobe Fonts',
      children: toFontItems(ADOBE_FONT_NAMES, 'adobe')
    }
  ];
}

export const FONT_SECTIONS = getFontSections();
export const FONT_COUNT = FONT_SECTIONS.reduce((sum, section) => sum + section.children.length, 0);

const panelStyle: React.CSSProperties = {
  background: 'linear-gradient(180deg, #2c2c2c 0%, #232323 100%)',
  border: '1px solid #3f3f3f',
  borderRadius: 12,
  boxShadow: '0 16px 48px rgba(0, 0, 0, 0.35)',
  color: '#f5f5f5',
  display: 'grid',
  gap: 24,
  gridTemplateColumns: 'minmax(320px, 1fr) 280px',
  maxWidth: 920,
  padding: 24,
  width: '100%'
};

const reviewPanelStyle: React.CSSProperties = {
  background: '#171717',
  border: '1px solid #404040',
  borderRadius: 10,
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  padding: 16
};

const reviewRowStyle: React.CSSProperties = {
  display: 'grid',
  gap: 4
};

const reviewLabelStyle: React.CSSProperties = {
  color: '#9b9b9b',
  fontSize: 11,
  fontWeight: 600,
  letterSpacing: '0.08em',
  textTransform: 'uppercase'
};

const reviewValueStyle: React.CSSProperties = {
  color: '#ffffff',
  fontSize: 14,
  lineHeight: 1.4
};

const previewStyle: React.CSSProperties = {
  background: '#111111',
  border: '1px solid #3a3a3a',
  borderRadius: 8,
  color: '#ffffff',
  fontSize: 28,
  lineHeight: 1.2,
  minHeight: 96,
  padding: 20
};

const triggerGroupStyle: React.CSSProperties = {
  alignItems: 'center',
  background: '#111111',
  border: '1px solid #5c5c5c',
  borderRadius: 8,
  display: 'flex',
  gap: 4,
  minWidth: 280,
  padding: '4px 8px 4px 12px'
};

const inputStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#ffffff',
  flex: 1,
  fontSize: 14,
  minWidth: 0,
  outline: 'none',
  padding: '8px 0'
};

const buttonStyle: React.CSSProperties = {
  background: ACCENT_BACKGROUND_COLOR_DEFAULT,
  border: `1px solid ${ACCENT_BACKGROUND_COLOR_HOVER}`,
  borderRadius: 6,
  color: '#ffffff',
  fontSize: 12,
  minHeight: 32,
  minWidth: 32,
  padding: 0
};

const sectionHeaderStyle: React.CSSProperties = {
  color: '#6e6e6e',
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.08em',
  padding: '8px 12px 4px',
  textTransform: 'uppercase'
};

const listBoxStyle: React.CSSProperties = {
  maxHeight: 200,
  overflow: 'auto',
  width: 'var(--trigger-width)'
};

const popoverStyle: React.CSSProperties = {
  background: '#2b2b2b',
  border: '1px solid #4a4a4a',
  borderRadius: 8,
  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
  color: '#ffffff',
  marginTop: 6
};

function FontListBoxItem(props: {id: string; textValue: string; children: React.ReactNode}) {
  return (
    <ListBoxItem
      {...props}
      className={({isFocused, isSelected, isHovered, isFocusVisible}) =>
        classNames(styles, 'item', {
          focused: isFocused,
          selected: isSelected,
          hovered: isHovered,
          focusVisible: isFocusVisible
        })
      }
      style={({isFocused, isSelected, isHovered}) => ({
        wordBreak: 'break-word',
        minWidth: 'max-content',
        borderRadius: 6,
        ...(isFocused || isSelected
          ? {
              background: ACCENT_BACKGROUND_COLOR_DEFAULT,
              color: '#ffffff'
            }
          : isHovered
            ? {background: 'rgba(64, 105, 253, 0.18)'}
            : undefined)
      })}>
      {props.children}
    </ListBoxItem>
  );
}

function AccessibilityReviewPanel(): React.ReactElement {
  let state = useContext(ComboBoxStateContext);
  let focusedKey = state?.selectionManager.focusedKey ?? null;
  let focusedName = 'None';

  if (focusedKey != null && state) {
    let item = state.collection.getItem(focusedKey);
    focusedName = item?.textValue ?? String(focusedKey);
  }

  return (
    <aside
      aria-label="Accessibility Review"
      data-testid="font-picker-a11y-panel"
      style={reviewPanelStyle}>
      <div>
        <div style={{fontSize: 16, fontWeight: 700}}>Accessibility Review</div>
        <div style={{color: '#9b9b9b', fontSize: 12, marginTop: 4}}>
          Live state for keyboard and screen reader review
        </div>
      </div>

      <div style={reviewRowStyle}>
        <div style={reviewLabelStyle}>Dropdown open</div>
        <div data-testid="font-picker-open-state" style={reviewValueStyle}>
          {state?.isOpen ? 'Yes' : 'No'}
        </div>
      </div>

      <div style={reviewRowStyle}>
        <div style={reviewLabelStyle}>Focused item</div>
        <div
          data-testid="font-picker-focused-item"
          style={{...reviewValueStyle, color: ACCENT_BACKGROUND_COLOR_DEFAULT}}>
          {focusedName}
        </div>
      </div>

      <div style={reviewRowStyle}>
        <div style={reviewLabelStyle}>Keyboard hints</div>
        <div data-testid="font-picker-keyboard-hints" style={reviewValueStyle}>
          Arrow Up/Down to move focus. Enter to select. Escape to dismiss. Type to filter fonts.
        </div>
      </div>
    </aside>
  );
}

export interface CreativeCloudFontPickerDemoProps {
  defaultSelectedKey?: string;
}

export function CreativeCloudFontPickerDemo({
  defaultSelectedKey = 'recent-source-sans-3'
}: CreativeCloudFontPickerDemoProps): React.ReactElement {
  let [filterText, setFilterText] = useState('');
  let {contains} = useFilter({sensitivity: 'base'});
  let filteredSections = useMemo(() => {
    return FONT_SECTIONS.map(section => ({
      ...section,
      children: section.children.filter(item => contains(item.name, filterText))
    })).filter(section => section.children.length > 0);
  }, [contains, filterText]);

  let [selectedFont, setSelectedFont] = useState('Source Sans 3');

  return (
    <div
      data-testid="creative-cloud-font-picker"
      style={{
        background: 'radial-gradient(circle at top, #3a3a3a 0%, #1f1f1f 55%, #141414 100%)',
        minHeight: '100vh',
        padding: 32
      }}>
      <ComboBox
        aria-label="Font family"
        data-testid="font-picker-combobox"
        defaultSelectedKey={defaultSelectedKey}
        inputValue={filterText}
        items={filteredSections}
        menuTrigger="focus"
        onInputChange={setFilterText}
        onSelectionChange={key => {
          if (key == null) {
            return;
          }

          for (let section of FONT_SECTIONS) {
            let match = section.children.find(item => item.id === key);
            if (match) {
              setSelectedFont(match.name);
              break;
            }
          }
        }}>
        <div style={panelStyle}>
          <section style={{display: 'grid', gap: 20}}>
            <div>
              <div
                style={{
                  color: '#b3b3b3',
                  fontSize: 12,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase'
                }}>
                Creative Cloud
              </div>
              <h1 style={{fontSize: 28, fontWeight: 700, margin: '8px 0 0'}}>Font Picker</h1>
              <p style={{color: '#b3b3b3', fontSize: 14, lineHeight: 1.5, margin: '8px 0 0'}}>
                Searchable font family picker with grouped sections and a scrollable menu for
                keyboard review.
              </p>
            </div>

            <div>
              <Label style={{color: '#d4d4d4', display: 'block', fontSize: 13, marginBottom: 8}}>
                Font family
              </Label>
              <Group style={triggerGroupStyle}>
                <Input style={inputStyle} />
                <Button aria-label="Show font list" style={buttonStyle}>
                  <span aria-hidden="true">▾</span>
                </Button>
              </Group>
            </div>

            <Popover data-testid="font-picker-popover" style={popoverStyle}>
              <ListBox
                className={styles.menu}
                data-testid="font-picker-listbox"
                style={listBoxStyle}>
                {section => (
                  <ListBoxSection className={styles.group}>
                    <Header style={sectionHeaderStyle}>{section.name}</Header>
                    <Collection items={section.children}>
                      {item => (
                        <FontListBoxItem id={item.id} textValue={item.name}>
                          <span style={{fontFamily: 'system-ui, sans-serif'}}>{item.name}</span>
                        </FontListBoxItem>
                      )}
                    </Collection>
                  </ListBoxSection>
                )}
              </ListBox>
            </Popover>

            <div>
              <div style={{color: '#9b9b9b', fontSize: 12, marginBottom: 8}}>Preview</div>
              <div
                data-testid="font-picker-preview"
                style={{...previewStyle, fontFamily: selectedFont}}>
                The quick brown fox jumps over the lazy dog.
              </div>
            </div>
          </section>

          <AccessibilityReviewPanel />
        </div>
      </ComboBox>
    </div>
  );
}
