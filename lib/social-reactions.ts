export const reactions = [{id:'like',emoji:'❤️',label:'Curtir'},{id:'love',emoji:'😍',label:'Amei'},{id:'haha',emoji:'😂',label:'Haha'},{id:'wow',emoji:'😮',label:'Uau'}] as const;
export type Reaction = typeof reactions[number]['id'];
export function validReaction(value: unknown): value is Reaction { return reactions.some(r=>r.id===value); }
