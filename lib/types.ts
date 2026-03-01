// Shared types used across the app
export type BlockType = "heading" | "paragraph";
export type Alignment = "left" | "center" | "right";

export interface Block {
  id: string;
  type: BlockType;
  text: string;
  alignment: Alignment;
}

export interface EditOperation {
  target_id: string;
  action: "rewrite" | "align" | "change_type";
  value: string;
}

export interface AIResponse {
  operations: EditOperation[];
}