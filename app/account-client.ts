import {demoResponse} from "./demo-data";
export function isDemo(){return typeof window!=="undefined"&&window.location.pathname.replace(/\/$/,"")==="/demonstracao";}
let account='';
export function setAccount(id:string){account=id;}
export function accountFetch(input:RequestInfo|URL,init?:RequestInit){if(isDemo())return Promise.resolve(demoResponse(input,init));const headers=new Headers(init?.headers);headers.set('x-luckflix-account',account);return fetch(input,{...init,headers,cache:'no-store'});}
export const accountStorage={getItem(key:string){if(isDemo())return null;return localStorage.getItem('lf:'+account+':'+key)??(account==='owner'?localStorage.getItem(key):null);},setItem(key:string,value:string){if(isDemo())return;localStorage.setItem('lf:'+account+':'+key,value);}};
