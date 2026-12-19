import { describe, it, expect } from 'vitest';
import {
  accountHasNoCredits, generateRequestBody, generationPhase, historyIdFrom,
  imageContentType, isFetchablePhotoUrl, responseSaysNoCredits, resultImageUrl,
  signedUpload, TRYON_PROMPT,
} from './parse';

describe('accountHasNoCredits', () => {
  it('is empty when the balance is zero or canGenerate is false', () => {
    expect(accountHasNoCredits({ plan: 'free', email: 'a@b.c', credits: 0 })).toBe(true);
    expect(accountHasNoCredits({ data: { canGenerate: false, credits: 12 } })).toBe(true);
    expect(accountHasNoCredits({ credits: '0' })).toBe(true);
  });

  it('is not empty when credits remain', () => {
    expect(accountHasNoCredits({ plan: 'pro', credits: 20, totalCredits: 0 })).toBe(false);
  });
});

describe('responseSaysNoCredits', () => {
  it('matches a credit failure and ignores an auth failure', () => {
    expect(responseSaysNoCredits(402, { message: 'nope' })).toBe(true);
    expect(responseSaysNoCredits(400, { errorMessage: 'insufficient credits' })).toBe(true);
    expect(responseSaysNoCredits(401, { error: 'token_invalid', message: 'Malformed token' })).toBe(false);
  });
});

describe('generate request', () => {
  it('matches the OpenArt CLI image2image body', () => {
    expect(generateRequestBody({
      model: 'nano-banana-2',
      prompt: TRYON_PROMPT,
      projectId: 'proj123456',
      references: [
        { label: 'person.jpg', url: 'https://cdn.openart.ai/person.jpg' },
        { label: 'garment.jpg', url: 'https://cdn.openart.ai/garment.jpg' },
      ],
    })).toEqual({
      model: 'nano-banana-2',
      media: 'image',
      mode: 'image2image',
      projectId: 'proj123456',
      params: {
        prompt: TRYON_PROMPT,
        visualReferences: [
          { label: 'person.jpg', type: 'image', url: 'https://cdn.openart.ai/person.jpg' },
          { label: 'garment.jpg', type: 'image', url: 'https://cdn.openart.ai/garment.jpg' },
        ],
      },
    });
  });
});

describe('result parsing', () => {
  it('reads a history id and ignores reference photos when picking the result', () => {
    const body = {
      historyId: 'hist123456',
      status: 'completed',
      params: { visualReferences: [{ url: 'https://cdn.openart.ai/person.jpg' }] },
      resources: [{ url: 'https://cdn.openart.ai/out.png' }],
    };
    expect(historyIdFrom(body)).toBe('hist123456');
    expect(resultImageUrl(body)).toBe('https://cdn.openart.ai/out.png');
    expect(generationPhase(body)).toBe('ready');
    expect(generationPhase({ status: 'queued' })).toBe('pending');
    expect(generationPhase({ status: 'failed', failed_reason: 'nope' })).toBe('failed');
  });

  it('reads the signed upload pair', () => {
    expect(signedUpload({
      signURL: 'https://upload.example/put',
      accessURL: 'https://cdn.openart.ai/asset.png',
    })).toEqual({
      putUrl: 'https://upload.example/put',
      assetUrl: 'https://cdn.openart.ai/asset.png',
    });
  });
});

describe('photo checks', () => {
  it('allows the garment https url and the local demo host, not the metadata host', () => {
    expect(isFetchablePhotoUrl('https://cdn.example/shirt.jpg')).toBe(true);
    expect(isFetchablePhotoUrl('http://127.0.0.1:54321/storage/v1/object/public/a.jpg')).toBe(true);
    expect(isFetchablePhotoUrl('https://169.254.169.254/latest')).toBe(false);
    expect(isFetchablePhotoUrl('not a url')).toBe(false);
  });

  it('accepts a jpeg by magic bytes when the browser sends no type', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0x00]);
    expect(imageContentType('', jpeg)).toBe('image/jpeg');
    expect(imageContentType('image/png', jpeg)).toBe('image/png');
    expect(imageContentType('text/plain', new Uint8Array([1, 2, 3, 4]))).toBeNull();
  });
});
