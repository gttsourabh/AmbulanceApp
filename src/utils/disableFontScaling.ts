/**
 * Globally disables device font scaling (Settings → Display → Font size /
 * iOS Dynamic Type) so the app's text always renders at the designed size.
 *
 * `Text.defaultProps = { allowFontScaling: false }` no longer works on
 * React 19 / RN 0.82 (defaultProps are ignored for function components),
 * so we replace the lazy `Text` / `TextInput` exports on the react-native
 * module with thin wrappers that force `allowFontScaling={false}`.
 *
 * MUST be imported before anything else in index.js.
 */
import React from 'react';

const RN = require('react-native');

const OriginalText = RN.Text;
const OriginalTextInput = RN.TextInput;

const copyStatics = (target: any, source: any) => {
    Object.getOwnPropertyNames(source).forEach(key => {
        if (['name', 'length', 'prototype', 'caller', 'arguments', 'displayName'].includes(key)) return;
        try {
            Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key)!);
        } catch {
            // ignore non-configurable statics
        }
    });
};

// React 19: `ref` is a regular prop on function components, so spreading props forwards it.
function FixedScaleText(props: any) {
    return React.createElement(OriginalText, { ...props, allowFontScaling: false });
}
FixedScaleText.displayName = 'Text';
copyStatics(FixedScaleText, OriginalText);

function FixedScaleTextInput(props: any) {
    return React.createElement(OriginalTextInput, { ...props, allowFontScaling: false });
}
FixedScaleTextInput.displayName = 'TextInput';
copyStatics(FixedScaleTextInput, OriginalTextInput);

Object.defineProperty(RN, 'Text', {
    configurable: true,
    enumerable: true,
    get: () => FixedScaleText,
});
Object.defineProperty(RN, 'TextInput', {
    configurable: true,
    enumerable: true,
    get: () => FixedScaleTextInput,
});

export {};
