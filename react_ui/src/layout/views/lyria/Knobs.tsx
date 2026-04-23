/**
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React from 'react';
import {Flex, Grid} from '@/layout/geometry';
import {TabProps} from '@/layout/views';
import {usePromptStore} from '@/data/state/state';
import {Knob} from '@/components/ui/atoms/knob';
import {textPrompt} from '@/lib/utils';

const KnobsView: React.FC & TabProps = () => {
  const prompts = usePromptStore(state => state.prompts);
  const setPrompts = usePromptStore(state => state.setPrompts);

  const gridItems = Array.from({length: 12}, (_, i) => i);

  const handleTextChange = (index: number, text: string) => {
    const newPrompts = [...prompts];
    while (newPrompts.length <= index) {
      newPrompts.push(textPrompt(''));
    }
    newPrompts[index] = {...newPrompts[index], text};
    setPrompts(newPrompts);
  };

  const handleWeightChange = (index: number, weight: number) => {
    const newPrompts = [...prompts];
    while (newPrompts.length <= index) {
      newPrompts.push(textPrompt(''));
    }
    newPrompts[index] = {...newPrompts[index], weight};
    setPrompts(newPrompts);
  };

  return (
    <Flex gap="lg" className={container}>
      <Flex className={outerBox}>
        <Grid cols={4} gap="ml" className={gridStyle}>
          {gridItems.map(index => {
            const prompt = prompts[index];
            return (
              <Flex key={index} direction="col" gap="sm" className={itemStyle}>
                <Knob
                  label=""
                  min={0}
                  max={2}
                  step={0.1}
                  value={prompt?.weight ?? 0}
                  onChange={value => handleWeightChange(index, value)}
                />
                <input
                  type="text"
                  value={prompt?.text ?? ''}
                  placeholder={`Vibe #${index + 1}`}
                  onChange={e => handleTextChange(index, e.target.value)}
                  className={inputStyle}
                />
              </Flex>
            );
          })}
        </Grid>
      </Flex>
    </Flex>
  );
};
KnobsView.id = 'knobs';
KnobsView.label = 'Knobs';

const container = 'mt-0 w-full';
const outerBox = 'w-full p-6 border rounded-lg bg-card';
const gridStyle = 'w-full';
const itemStyle = 'items-center p-2';
const inputStyle = 'h-7 w-full text-xs text-center border rounded bg-transparent p-0.5';

export {KnobsView};

