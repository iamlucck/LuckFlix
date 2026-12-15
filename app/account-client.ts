let account='';
export function setAccount(id:string){account=id;}
export function accountFetch(input:RequestInfo|URL,init?:RequestInit){const headers=new Headers(init?.headers);headers.set('x-luckflix-account',account);return fetch(input,{...init,headers,cache:'no-store'});}
export const accountStorage={getItem(key:string){return localStorage.getItem('lf:'+account+':'+key)??(account==='owner'?localStorage.getItem(key):null);},setItem(key:string,value:string){localStorage.setItem('lf:'+account+':'+key,value);}};
