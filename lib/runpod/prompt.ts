import type { Category } from '@/lib/supabase/types';

const ITEM: Record<Category, string> = {
  top: 'shirt',
  bottom: 'pants or skirt',
  dress: 'dress',
};

/** Prompt sent to the RunPod hub endpoint. Image 1 is the person, image 2 is the garment. */
export function tryOnPrompt(category: Category): string {
  return `Make the person in image 1 wear the exact ${ITEM[category]} from image 2. Preserve their face, body proportions, pose, hairstyle and background. Reproduce the exact garment color, texture, design and fit.`;
}
