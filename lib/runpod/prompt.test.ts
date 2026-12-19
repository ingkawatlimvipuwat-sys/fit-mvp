import { describe, expect, it } from 'vitest';
import { tryOnPrompt } from './prompt';

describe('tryOnPrompt', () => {
  it('names the garment from the shop category', () => {
    expect(tryOnPrompt('top')).toContain('exact shirt from image 2');
    expect(tryOnPrompt('bottom')).toContain('exact pants or skirt from image 2');
    expect(tryOnPrompt('dress')).toContain('exact dress from image 2');
  });

  it('keeps the identity and garment instructions', () => {
    const prompt = tryOnPrompt('top');
    expect(prompt).toContain('Preserve their face, body proportions, pose, hairstyle and background.');
    expect(prompt).toContain('Reproduce the exact garment color, texture, design and fit.');
  });
});
