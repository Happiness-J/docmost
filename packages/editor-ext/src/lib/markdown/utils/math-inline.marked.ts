import { Token } from 'marked';

interface MathInlineToken {
  type: 'mathInline';
  text: string;
  raw: string;
  escaped: true;
}

const inlineMathRegex = /^\$(?!\s)(.+?)(?<!\s)\$(?!\d)/;

export const mathInlineExtension = {
  name: 'mathInline',
  level: 'inline',
  start(src: string) {
    // marked ends text at a line break itself
    const line = src.split('\n', 1)[0];
    if (!line.includes('$')) return;

    // if the first "$" that can open a formula finds no end, no later one on the line does
    for (const match of line.matchAll(/(?:^|(?<= ))\$(?!\s).*/g)) {
      if (inlineMathRegex.test(match[0])) return match.index;
    }
  },
  tokenizer(src: string): MathInlineToken | undefined {
    const match = inlineMathRegex.exec(src);

    if (match) {
      return {
        type: 'mathInline',
        raw: match[0],
        text: match[1]?.trim(),
        // marked escapes extension HTML again unless the token opts out
        escaped: true,
      };
    }
  },
  renderer(token: Token) {
    const mathInlineToken = token as MathInlineToken;
    // The old markdown parse wrapped the formula in a paragraph, so the
    // stored text kept its trailing newline.
    return `<span data-type="${mathInlineToken.type}" data-katex="true">${mathInlineToken.text}\n</span>`;
  },
};
