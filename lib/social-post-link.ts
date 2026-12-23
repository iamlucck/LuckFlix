export function parseSocialPost(value: unknown): number | null {
 if(typeof value !== 'string' || !/^[1-9]\d{0,9}$/.test(value)) return null;
 const id=Number(value);return id<=2147483647?id:null;
}
export function socialPostLink(id: unknown): string | undefined {
 return typeof id==='number' && Number.isInteger(id) && id>0 && id<=2147483647 ? '/?socialPost='+id : undefined;
}
