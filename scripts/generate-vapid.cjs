async function main(){const {generateKeyPairSync}=await import('node:crypto');
const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});const j=privateKey.export({format:'jwk'});console.log('LUCKFLIX_VAPID_PUBLIC_KEY='+Buffer.concat([Buffer.from([4]),Buffer.from(j.x,'base64url'),Buffer.from(j.y,'base64url')]).toString('base64url'));console.log('LUCKFLIX_VAPID_PRIVATE_KEY='+j.d);console.log('LUCKFLIX_VAPID_SUBJECT=mailto:SEU_EMAIL');}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
