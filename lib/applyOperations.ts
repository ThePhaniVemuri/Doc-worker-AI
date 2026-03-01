// Applies AI-returned operations to the block array immutably
import { Block, EditOperation, Alignment, BlockType } from "./types";

export function applyOperations(blocks: Block[], operations: EditOperation[]): Block[] {
  // Clone to avoid mutation
  let updated = blocks.map((b) => ({ ...b }));

  for (const op of operations) {
    updated = updated.map((block) => {
      if (block.id !== op.target_id) return block;

      switch (op.action) {
        case "rewrite":
          return { ...block, text: op.value };

        case "align":
          return { ...block, alignment: op.value as Alignment };

        case "change_type":
          return { ...block, type: op.value as BlockType };

        default:
          return block;
      }
    });
  }

  return updated;
}