import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHmac } from 'node:crypto';
import ts from 'typescript';
import { defaultDesertBookingMode, priceDesertBooking, validateDesertSelection } from '../lib/desert-pricing.ts';
import { bookNowDepartureChoices, bookNowDepartureError } from '../lib/trip-departures.ts';
import { DESERT_JOURNEYS, DESERT_CARD_JOURNEYS, WHITE_DESERT_JOURNEY } from '../content/desert-journeys.ts';
import { paymobChargeBreakdown } from '../lib/paymob/fee.ts';
import { cairoDateFromTimestamp, nextWeeklyDepartureDates, isValidConfiguredDepartureChoice, isValidWeeklyDepartureDate } from '../lib/weekly-departures.ts';

const now = Date.parse('2026-11-28T12:00:00Z');
assert.equal(defaultDesertBookingMode('siwa-oasis', false, false), 'group');
assert.equal(defaultDesertBookingMode('white-desert-2-days', false, false), 'private');
assert.equal(defaultDesertBookingMode('white-desert-2-days', true, false), 'group');
assert.equal(defaultDesertBookingMode('white-desert-2-days', true, true), 'private');
const draftDates = [{id:'empty',label:'',detail:''},{id:'valid',label:'',detail:'',scheduledAt:'2027-01-07T10:00:00+02:00'}];
assert.deepEqual(bookNowDepartureChoices(draftDates).map(choice=>choice.id), ['valid']);
assert.equal(bookNowDepartureError(bookNowDepartureChoices(draftDates)), null);
assert.ok(bookNowDepartureError(bookNowDepartureChoices([{id:'partial',label:'25 January 2027',detail:''}])));
assert.ok(bookNowDepartureError([{id:'return-before',label:'',detail:'',scheduledAt:'2027-01-07T10:00:00+02:00',returnAt:'2027-01-07T09:00:00+02:00'}]));
const configuredDates = [{id:'thursday-1',scheduledAt:'2026-12-10T02:00:00+02:00'},{id:'closed',scheduledAt:'2026-12-17T02:00:00+02:00',soldOut:true}];
assert.equal(cairoDateFromTimestamp(configuredDates[0].scheduledAt),'2026-12-10');
assert.equal(isValidConfiguredDepartureChoice('2026-12-10','thursday-1',configuredDates,now),true);
assert.equal(isValidConfiguredDepartureChoice('2026-12-10','closed',configuredDates,now),false);
assert.equal(isValidConfiguredDepartureChoice('2026-12-11','thursday-1',configuredDates,now),false);
assert.equal(isValidConfiguredDepartureChoice('2026-12-18','missing',configuredDates,now),false);
assert.deepEqual(paymobChargeBreakdown(300000), { basePiasters: 300000, feePiasters: 7500, totalPiasters: 307500 });
assert.deepEqual(paymobChargeBreakdown(1), { basePiasters: 1, feePiasters: 0, totalPiasters: 1 });
assert.deepEqual(paymobChargeBreakdown(20), { basePiasters: 20, feePiasters: 1, totalPiasters: 21 });
assert.throws(() => paymobChargeBreakdown(-1), /valid payment amount/);
assert.throws(() => paymobChargeBreakdown(Number.MAX_SAFE_INTEGER + 1), /valid payment amount/);
assert.deepEqual(DESERT_CARD_JOURNEYS.map(journey => journey.slug), ['dune-siwa', 'white-desert', 'siwa-oasis']);
assert.deepEqual(WHITE_DESERT_JOURNEY.variants?.map(variant => variant.slug), ['white-desert-2-days', 'white-desert-3-days']);
assert.deepEqual(nextWeeklyDepartureDates('thursday', 3, new Date(now)), ['2026-12-03', '2026-12-10', '2026-12-17']);
assert.equal(isValidWeeklyDepartureDate('2026-12-03', 'thursday', new Date(now)), true);
assert.equal(isValidWeeklyDepartureDate('2026-12-04', 'thursday', new Date(now)), false);
const selection = { slug:'white-desert-3-days', mode:'group', departureId:'test-only', requestedDate:'', travelers:4, tier:'camp', rooms:[{occupancy:2,count:2}], cairoTransfer:false, safariTravelers:0, djaraVehicles:0, payment:'full' };
const offer = {version:'test-v1',confirmed:true,departureId:'test-only',departureAt:'2099-01-01T10:00:00Z',validUntil:'2098-12-01T00:00:00Z',capacity:8,rates:[{tier:'camp',occupancy:2,perPerson:680000}],transportIncluded:false,cairoTransfer:90000,safari:null,djara:{perVehicle:700000,capacity:4,confirmed:true},depositPercent:30,policy:'Test policy only'};
assert.equal(priceDesertBooking(selection,offer,now).total,2720000);
let quote=priceDesertBooking({...selection,cairoTransfer:true,djaraVehicles:1,payment:'deposit'},offer,now);
assert.equal(quote.total,3780000);assert.equal(quote.dueNow,1134000);assert.equal(quote.remaining,2646000);
assert.equal(quote.lines.find(l=>l.unit==='vehicle').amount,700000);
assert.throws(()=>priceDesertBooking({...selection,cairoTransfer:true},{...offer,transportIncluded:true},now),/already included/);
assert.throws(()=>priceDesertBooking(selection,{...offer,confirmed:false},now),/confirmation/);
assert.throws(()=>priceDesertBooking(selection,{...offer,validUntil:'2026-01-01'},now),/confirmation/);
assert.throws(()=>priceDesertBooking(selection,{...offer,departureAt:'invalid'},now),/confirmation/);
assert.throws(()=>priceDesertBooking(selection,{...offer,capacity:3},now),/enough places/);
assert.throws(()=>priceDesertBooking({...selection,rooms:[{occupancy:3,count:1}]},offer,now),/occupancy/);
assert.throws(()=>priceDesertBooking({...selection,travelers:3,rooms:[{occupancy:3,count:1}],djaraVehicles:1},offer,now),/at least 4/);
assert.throws(()=>priceDesertBooking({...selection,slug:'white-desert-2-days',djaraVehicles:1},offer,now),/3-day/);
assert.throws(()=>priceDesertBooking({...selection,djaraVehicles:1},{...offer,djara:{...offer.djara,capacity:3}},now),/capacity/);
assert.throws(()=>priceDesertBooking({...selection,djaraVehicles:1},{...offer,djara:{...offer.djara,confirmed:false}},now),/capacity/);
assert.throws(()=>priceDesertBooking({...selection,payment:'deposit'},{...offer,depositPercent:null},now),/deposit policy/);
assert.throws(()=>priceDesertBooking(selection,{...offer,rates:[{...offer.rates[0],perPerson:-1}]},now),/invalid/);
assert.throws(()=>priceDesertBooking(selection,{...offer,rates:[offer.rates[0],offer.rates[0]]},now),/confirmed rate/);
assert.throws(()=>priceDesertBooking({...selection,safariTravelers:1},offer,now),/Siwa/);
assert.ok(validateDesertSelection({...selection,travelers:4.5},now));
assert.ok(validateDesertSelection({...selection,mode:'private',requestedDate:'2026-01-01'},now));
assert.equal(validateDesertSelection({...selection,mode:'private',requestedDate:'2027-01-01'},now),null);
const siwa={...selection,slug:'siwa-oasis',tier:'seliyaa-standard',travelers:5,rooms:[{occupancy:2,count:1},{occupancy:3,count:1}],safariTravelers:2};
const siwaGroupRequest={...siwa,mode:'group',departureId:'',requestedDate:'2026-12-03',travelers:2,rooms:[{occupancy:2,count:1}]};
assert.equal(validateDesertSelection(siwaGroupRequest,now),null);
assert.ok(validateDesertSelection({...siwaGroupRequest,requestedDate:'2026-11-27'},now));
assert.ok(validateDesertSelection({...selection,departureId:'',requestedDate:'2026-12-03'},now));
assert.throws(()=>priceDesertBooking(siwaGroupRequest,offer,now),/confirmation/);
assert.equal(priceDesertBooking(siwa,{...offer,capacity:8,rates:[{tier:siwa.tier,occupancy:2,perPerson:790000},{tier:siwa.tier,occupancy:3,perPerson:780000}],safari:150000},now).total,4220000);
for(let n=1;n<=40;n++) {
  const q=priceDesertBooking({...selection,travelers:n,rooms:[{occupancy:1,count:n}],payment:'deposit'},{...offer,capacity:40,rates:[{tier:'camp',occupancy:1,perPerson:12345}],depositPercent:33},now);
  assert.equal(q.total,12345*n); assert.equal(q.total,q.dueNow+q.remaining); assert.ok(q.dueNow>=q.total*.33);
}
// Run the actual HMAC implementation without its framework-only boundary marker.
const hmacSource=fs.readFileSync(new URL('../lib/paymob/hmac.ts',import.meta.url),'utf8').replace('import "server-only";','');
const compiled=ts.transpileModule(hmacSource,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const hmac=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const transaction={amount_cents:10000,created_at:'2026-11-28T12:00:00',currency:'EGP',error_occured:false,has_parent_transaction:false,id:42,integration_id:7,is_3d_secure:true,is_auth:false,is_capture:false,is_refunded:false,is_standalone_payment:true,is_voided:false,order:{id:99},owner:5,pending:false,source_data:{pan:'1234',sub_type:'Visa',type:'card'},success:true};
const source='100002026-11-28T12:00:00EGPfalsefalse427truefalsefalsefalsetruefalse995false1234Visacardtrue';
assert.equal(hmac.paymobTransactionHmacSource(transaction),source);
const signature=createHmac('sha512','fake-test-secret').update(source).digest('hex');
assert.equal(hmac.verifyPaymobTransactionHmac(transaction,signature,'fake-test-secret'),true);
assert.equal(hmac.verifyPaymobTransactionHmac({...transaction,amount_cents:1},signature,'fake-test-secret'),false);
assert.equal(hmac.verifyPaymobTransactionHmac(transaction,'x'.repeat(128),'fake-test-secret'),false);
assert.equal(hmac.verifyPaymobTransactionHmac(transaction,signature,'wrong-secret'),false);
// Exercise the actual HTTP handler with fake local configuration and an in-memory RPC.
let routeSource=fs.readFileSync(new URL('../app/api/payments/paymob/webhook/route.ts',import.meta.url),'utf8');
routeSource=routeSource.replace(/import type[^;]+;/g,'')
  .replace(/import \{ getPaymobConfig \}[^;]+;/,'const getPaymobConfig=()=>({hmacSecret:"fake-test-secret",cardIntegrationId:7,walletIntegrationId:null});')
  .replace(/import \{ verifyPaymobTransactionHmac \}[^;]+;/,`import {verifyPaymobTransactionHmac} from "data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}";`)
  .replace(/import \{ createServiceClient \}[^;]+;/,'export const rpcCalls=[]; let rpcReply={data:"succeeded",error:null}; export const setRpcReply=(reply)=>{rpcReply=reply;}; const createServiceClient=()=>({rpc:async(...args)=>{rpcCalls.push(args);return rpcReply;}});');
const routeCompiled=ts.transpileModule(routeSource,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const route=await import(`data:text/javascript;base64,${Buffer.from(routeCompiled).toString('base64')}`);
async function post(obj=transaction,{hmacOverride,body,headers={}}={}) {
 const sig=hmacOverride??createHmac('sha512','fake-test-secret').update(hmac.paymobTransactionHmacSource(obj)).digest('hex');
 const url=new URL('https://test.invalid/webhook?hmac='+sig);
 const req=new Request(url,{method:'POST',headers,body:body??JSON.stringify({obj})});Object.defineProperty(req,'nextUrl',{value:url});
 return route.POST(req);
}
assert.equal((await post(transaction,{hmacOverride:'0'.repeat(128)})).status,401);assert.equal(route.rpcCalls.length,0);
assert.equal((await post(transaction,{body:'invalid json'})).status,400);
assert.equal((await post(transaction,{headers:{'content-length':'1000001'}})).status,413);
assert.equal((await post(transaction,{body:' '.repeat(1000001)})).status,413);
assert.equal((await post({...transaction,integration_id:8})).status,202);
assert.equal((await post({...transaction,is_refund:true})).status,202);
assert.equal((await post({...transaction,is_voided:true})).status,202);
assert.equal((await post({...transaction,is_auth:true})).status,202);
assert.equal((await post({...transaction,is_standalone_payment:false})).status,202);
assert.equal((await post({...transaction,amount_cents:100.5})).status,400);assert.equal(route.rpcCalls.length,0);
assert.equal((await post()).status,200);assert.equal(route.rpcCalls.length,1);
assert.equal(route.rpcCalls[0][1].p_amount,100);assert.equal(route.rpcCalls[0][1].p_order_id,'99');
route.setRpcReply({data:'retry',error:null});assert.equal((await post()).status,503);
route.setRpcReply({data:'rejected',error:null});assert.equal((await post()).status,422);
route.setRpcReply({data:null,error:{message:'test database failure'}});assert.equal((await post()).status,500);
for(const j of DESERT_JOURNEYS){assert.equal(j.days.length,Number(j.duration[0]));for(const path of [j.hero,...j.gallery.map(f=>'/media/dune/destinations/'+f+'.webp')]){const bytes=fs.readFileSync(new URL('../public'+path,import.meta.url));assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');}}
console.log('Passed: pricing, mixed occupancy, deposits, transport deduplication, Djara rules/capacity, safari quantities, tampering, HMAC and all journey photo files. No external payment or live data calls.');
