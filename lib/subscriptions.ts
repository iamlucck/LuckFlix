export const streamingServices=['Netflix','Prime Video','Disney+','Max','Globoplay','Apple TV','Paramount+','Crunchyroll','MUBI'] as const;
export const streamingLabel=(name:string)=>name==='Max'?'HBO Max':name==='Apple TV'?'Apple TV+':name;
