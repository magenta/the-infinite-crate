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

import React, {useState, useRef, useCallback} from 'react';
import {Flex} from '@/layout/geometry';
import {TabProps} from '@/layout/views';
import {usePromptStore} from '@/data/state/state';
import {textPrompt} from '@/lib/utils';

const XYPadView: React.FC & TabProps = () => {
  const prompts = usePromptStore(state => state.prompts);
  const setPrompts = usePromptStore(state => state.setPrompts);
  
  // State for Pad 1 (Prompts)
  const [pad1Pos, setPad1Pos] = useState({x: 0.5, y: 0.5});
  const pad1Ref = useRef<HTMLDivElement>(null);
  const isDraggingPad1 = useRef(false);

  const handlePad1Move = useCallback((clientX: number, clientY: number) => {
    if (!pad1Ref.current) return;
    const rect = pad1Ref.current.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    setPad1Pos({x, y});
    
    // Calculate weights
    const wTL = (1 - x) * (1 - y);
    const wTR = x * (1 - y);
    const wBL = (1 - x) * y;
    const wBR = x * y;

    // Update prompts
    const newPrompts = [...prompts];
    while (newPrompts.length < 4) {
      newPrompts.push(textPrompt(''));
    }
    newPrompts[0] = {...newPrompts[0], weight: wTL * 2};
    newPrompts[1] = {...newPrompts[1], weight: wTR * 2};
    newPrompts[2] = {...newPrompts[2], weight: wBL * 2};
    newPrompts[3] = {...newPrompts[3], weight: wBR * 2};
    setPrompts(newPrompts);
  }, [prompts, setPrompts]);

  const handlePointerDownPad1 = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingPad1.current = true;
    handlePad1Move(e.clientX, e.clientY);
    window.addEventListener('pointermove', onPointerMovePad1);
    window.addEventListener('pointerup', onPointerUpPad1);
  };

  const onPointerMovePad1 = (e: globalThis.PointerEvent) => {
    if (isDraggingPad1.current) {
      handlePad1Move(e.clientX, e.clientY);
    }
  };

  const onPointerUpPad1 = () => {
    isDraggingPad1.current = false;
    window.removeEventListener('pointermove', onPointerMovePad1);
    window.removeEventListener('pointerup', onPointerUpPad1);
  };

  const handleTextChange = (index: number, text: string) => {
    const newPrompts = [...prompts];
    while (newPrompts.length <= index) {
      newPrompts.push(textPrompt(''));
    }
    newPrompts[index] = {...newPrompts[index], text};
    setPrompts(newPrompts);
  };

  return (
    <Flex gap="lg" className={container}>
      <Flex justify="center" className="w-full">
        {/* Pad 1: Prompts */}
        <Flex direction="col" gap="sm" className={boxStyle}>
          <div className={titleStyle}>Prompts Pad</div>
          <div 
            ref={pad1Ref}
            onPointerDown={handlePointerDownPad1}
            className={padContainer}
          >
            {/* Puck */}
            <div 
              className={puckStyle}
              style={{left: `${pad1Pos.x * 100}%`, top: `${pad1Pos.y * 100}%`}}
            />
            {/* Corners */}
            <input
              type="text"
              value={prompts[0]?.text ?? ''}
              placeholder="Vibe #1"
              onChange={e => handleTextChange(0, e.target.value)}
              className={inputTL}
            />
            <input
              type="text"
              value={prompts[1]?.text ?? ''}
              placeholder="Vibe #2"
              onChange={e => handleTextChange(1, e.target.value)}
              className={inputTR}
            />
            <input
              type="text"
              value={prompts[2]?.text ?? ''}
              placeholder="Vibe #3"
              onChange={e => handleTextChange(2, e.target.value)}
              className={inputBL}
            />
            <input
              type="text"
              value={prompts[3]?.text ?? ''}
              placeholder="Vibe #4"
              onChange={e => handleTextChange(3, e.target.value)}
              className={inputBR}
            />
          </div>
        </Flex>
      </Flex>
    </Flex>
  );
};
XYPadView.id = 'xypad';
XYPadView.label = 'XYPad';

const container = 'mt-0 w-full';
const padContainer = 'relative w-[900px] h-[500px] bg-muted border rounded cursor-crosshair';

const boxStyle = 'p-4 border rounded-lg bg-card items-center';
const titleStyle = 'text-lg font-medium mb-2';
const puckStyle = 'absolute w-4 h-4 bg-primary rounded-full -translate-x-1/2 -translate-y-1/2';

const inputTL = 'absolute top-1 left-1 h-6 min-w-24 text-lg text-center border rounded bg-background p-0.5';
const inputTR = 'absolute top-1 right-1 h-6 min-w-24 text-lg text-center border rounded bg-background p-0.5';
const inputBL = 'absolute bottom-1 left-1 h-6 min-w-24 text-lg text-center border rounded bg-background p-0.5';
const inputBR = 'absolute bottom-1 right-1 h-6 min-w-24 text-lg text-center border rounded bg-background p-0.5';

export {XYPadView};
