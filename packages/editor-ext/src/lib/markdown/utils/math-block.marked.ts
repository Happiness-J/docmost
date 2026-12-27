import { Token, TokenizerThis } from 'marked';
import { findInParagraph } from './find-in-paragraph';

interface MathBlockToken {
  type: 'mathBlock';
  text: string;
  raw: string;
  escaped: true;
}

export const mathBlockExtension = {
  name: 'mathBlock',
  level: 'block',
  start(this: TokenizerThis, src: string) {
    return findInParagraph(this, src, /\$\$/);
  },
  tokenizer(src: string): MathBlockToken | undefined {
    const rule = /^\$\$(?!(\$))([\s\S]+?)\$\$/;
    const match = rule.exec(src);

    if (match) {
      return {
        type: 'mathBlock',
        raw: match[0],
        text: match[2]?.trim(),
        // marked escapes extension HTML again unless the token opts out
        escaped: true,
      };
    }
  },
  renderer(token: Token) {
    const mathBlockToken = token as MathBlockToken;
    // The old markdown parse wrapped the formula in a paragraph, so the
    // stored text kept its trailing newline.
    return `<div data-type="${mathBlockToken.type}" data-katex="true">${mathBlockToken.text}\n</div>`;
  },
};
