import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
// Run as a separate process with local Auth (9099) and Firestore (8180).
// No real Firebase project, email transport or Stripe network is used.
import {mock} from 'node:test';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
for(const key of Object.keys(process.env))if(!['HOME','PATH','NODE_ENV'].includes(key))delete process.env[key];
const require=createRequire(root+'package.json');
Object.assign(process.env,{VERCEL_ENV:'preview',VERCEL_URL:'preview.invalid',FIRESTORE_EMULATOR_HOST:'127.0.0.1:8180',FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099',FIREBASE_PROJECT_ID:'demo-kenji',FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify({project_id:'demo-kenji',private_key:randomUUID()})});
require('firebase-admin/app').initializeApp({projectId:'demo-kenji'});
const db=require('firebase-admin/firestore').getFirestore();
async function submit(route,body){
 const handler=(await import(pathToFileURL(root+'api/'+route+'.js'))).default;
 const res={setHeader(){},status(v){this.code=v;return this},json(b){this.body=b}};
 await handler({method:'POST',headers:{origin:'https://preview.invalid',host:'preview.invalid','content-type':'application/json','x-vercel-forwarded-for':'192.0.2.'+body.network},body},res);
 console.log(route,res.code,res.body.error||res.body.id);
 return res
}
const seed=Math.floor(Math.random()*210);for(const [i,language] of ['en','zh-CN','zh-TW','es','ms','th'].entries()){
const ticket={network:seed+i+1,action:'ticket',consent:true,message:'QA demo ticket',contact:'qa@example.invalid'};
const feedback={network:seed+i+1,action:'public_submit',rating:4,comment:'QA demo feedback',contactConsent:false,contact:'',topic:'Existing tools',device:'mobile',id:randomUUID(),language};
for(const [name,body,collection] of [['kenji-support',ticket,'supportTickets'],['member-feedback',feedback,'memberFeedback']]){
 const bad=await submit(name,{...body,consent:false,rating:0});assert.equal(bad.code,400);
 const r=await submit(name,body);assert.equal(r.code,201);
 const doc=await db.collection('billing_test_'+collection).doc(r.body.id).get();
 assert.equal(doc.data().message||doc.data().comment,body.message||body.comment);
 if(name==='member-feedback'){assert.equal((await submit(name,body)).body.id,body.id);assert.equal(doc.data().language,language)}
}
}
const Stripe=require('stripe');
const uid=randomUUID(), orderId=randomUUID(), sid='cs_test_'+randomUUID();
await require('firebase-admin/auth').getAuth().createUser({uid,email:uid+'@example.invalid',emailVerified:true});
await db.collection('billing_test_billingOrders').doc(orderId).create({
 uid,type:'credit_pack',packId:'mini',credits:10000,amount:500,currency:'usd',stripeCheckoutSessionId:sid
});
const balance=db.collection('billing_test_users').doc(uid).collection('billing_test').doc('current');
const session={id:sid,livemode:false,metadata:{orderId,firebaseUID:uid,packId:'mini',purchaseType:'credit_pack'},payment_status:'paid',payment_intent:'pi_demo',mode:'payment',currency:'usd',amount_total:500};
process.env.STRIPE_SECRET_KEY='sk_test_local_only';
process.env.STRIPE_WEBHOOK_SECRET=randomUUID();
const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
const fake={webhooks:stripe.webhooks,checkout:{sessions:{retrieve:async id=>{assert.equal(id,sid);return session}}},
 paymentIntents:{retrieve:async()=>({livemode:false,latest_charge:{id:'ch_demo',livemode:false,amount:500,currency:'usd',payment_intent:'pi_demo'}})}};
mock.module('stripe',{defaultExport:class {constructor(){return fake}}});
const handler=(await import('../../api/stripe-webhook.js')).default;
async function deliver(id,secret=process.env.STRIPE_WEBHOOK_SECRET){
 const payload=JSON.stringify({id,livemode:false,type:'checkout.session.completed',created:Math.floor(Date.now()/1000),data:{object:session}});
 const header=stripe.webhooks.generateTestHeaderString({payload,secret});
 const res={setHeader(){},status(v){this.code=v;return this},json(v){this.data=v;return this}};
 await handler({method:'POST',headers:{'stripe-signature':header},rawBody:Buffer.from(payload)},res);
 console.log('webhook',res.code,res.data);
 return res.code;
}
const event='evt_'+randomUUID();
assert.equal(await deliver(event,'wrong'),400);
assert.equal((await balance.get()).exists,false);
for(const id of [event,event,'evt_'+randomUUID()]){
 assert.equal(await deliver(id),200);
 assert.equal((await balance.get()).data().creditBalance,10000);
}
console.log('signed local webhook + replay: 10000');
await db.terminate();
