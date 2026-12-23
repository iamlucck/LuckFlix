/** Select a varied, bounded hero lineup without additional network requests. */
type Candidate={type:string;tmdbId?:number;backdropPath?:string};
export function heroRotation<T extends Candidate>(cinema:T[],movies:T[],series:T[],seed:number):T[]{
 const seen=new Set<string>();
 const rotate=(items:T[],offset:number)=>{const valid=items.filter(t=>t.tmdbId!=null&&t.backdropPath);const n=valid.length;if(!n)return [];const start=(seed+offset)%n;return [...valid.slice(start),...valid.slice(0,start)];};
 const result:T[]=[];
 const add=(item:T)=>{const key=`${item.type}:${item.tmdbId}`;if(seen.has(key)||result.length>=8)return;seen.add(key);result.push(item);};
 const c=rotate(cinema,0),m=rotate(movies,1),s=rotate(series,2);
 for(let i=0;i<Math.max(c.length,m.length,s.length)&&result.length<8;i++){
  if(i<3&&c[i])add(c[i]);
  if(m[i])add(m[i]);
  if(s[i])add(s[i]);
 }
 // Fill remaining slots from cinema if the personalized pools are sparse.
 for(const item of c)add(item);
 return result;
}
