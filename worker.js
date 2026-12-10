import { marketRequest } from "./market.js";
function fault(status,message){throw Object.assign(new Error(message),{status})}
function clean(v,min,max,label){if(typeof v!=="string"||v.trim().length<min||v.trim().length>max)fault(400,"Revisa "+label+".");return v.trim()}
function dateLocal(now){return new Date(now-5*3600000).toISOString().slice(0,10)}
function validDate(d){return /^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+"T00:00:00Z"))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d}
function validate(b,now){
 if(b.role!=="negocio"&&b.role!=="estudiante")fault(400,"Selecciona un perfil.");
 if(b.consent!==true||b.adult!==true)fault(400,"Debes ser mayor de edad y aceptar el aviso de privacidad.");
 const phone=clean(b.phone,9,16,"el celular").replace(/[\s-]/g,"");if(!/^(?:\+51)?9\d{8}$/.test(phone))fault(400,"Ingresa un celular peruano válido.");
 const p={role:b.role,name:clean(b.name,2,100,"el nombre"),phone,district:clean(b.district,2,60,"el distrito"),activity:clean(b.activity,3,250,"la actividad")};
 if(b.role==="negocio"){
 const date=clean(b.date,10,10,"la fecha");if(!validDate(date)||date<dateLocal(now))fault(400,"Selecciona una fecha válida desde hoy.");
 const time=clean(b.time,5,5,"la hora");if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))fault(400,"Selecciona una hora válida.");
 if(Date.parse(date+"T"+time+":00-05:00")<=now)fault(400,"El turno debe empezar en el futuro.");
 const hours=b.hours,pay=b.pay;if(typeof hours!=="number"||hours<.5||hours>12||!Number.isInteger(hours*2)||typeof pay!=="number"||!Number.isFinite(pay)||pay<=0||pay>10000||Math.abs(pay*100-Math.round(pay*100))>.000001)fault(400,"Revisa duración y remuneración.");
 Object.assign(p,{date,time,hours,pay});
 }else p.availability=clean(b.availability,5,300,"la disponibilidad");
 return p;
}
async function operate(s,action,b,admin,now,random,hash){
 const read=id=>s.get("r:"+id);const save=r=>s.put("r:"+r.id,r);const getAssignment=id=>s.get("a:"+id);
 const assertAdmin=()=>{if(!admin)fault(401,"Acceso administrativo no autorizado.")};
 async function byCode(code){if(typeof code!=="string"||!/^[a-f0-9]{32}$/i.test(code.trim()))fault(400,"Ingresa tu código privado de 32 caracteres.");const key=await hash(code.trim().toLowerCase());const id=await s.get("t:"+key);const r=id&&await read(id);if(!r)fault(404,"No encontramos ese código.");return r}
 async function view(r){const a=r.assignment?await getAssignment(r.assignment):null;return {id:r.id,role:r.role,status:r.status,created:r.created,activity:r.activity,district:r.district,turn:a?{id:a.id,activity:a.activity,district:a.district,date:a.date,time:a.time,hours:a.hours,pay:a.pay,confirmedByYou:!!a.confirmed[r.role],bothConfirmed:!!(a.confirmed.negocio&&a.confirmed.estudiante)}:null,feedback:!!r.feedback}}
 if(action==="health"){await s.get("count");return {ok:true,version:"4.0.0",storage:"ready"}}
 if(action==="register"){
 const p=validate(b,now);const count=await s.get("count")||0;if(count>=500)fault(503,"El piloto alcanzó su capacidad. Inténtalo más adelante.");
 const code=random(),id=random(),tokenHash=await hash(code);
 const r={...p,id,tokenHash,status:"pendiente",created:new Date(now).toISOString(),consentVersion:"2026-12-v1"};
 await save(r);await s.put("t:"+tokenHash,id);await s.put("count",count+1);return {code,record:await view(r)}
 }
 if(action==="track")return {record:await view(await byCode(b.code))};
 if(action==="confirm"){
 const r=await byCode(b.code);if(r.status!=="asignado"&&r.status!=="confirmado")fault(409,"No hay una asignación pendiente de confirmación.");
 const a=await getAssignment(r.assignment);if(!a)fault(409,"Asignación no disponible.");if(a.confirmed[r.role])return {record:await view(r)};
 if(Date.parse(a.date+"T"+a.time+":00-05:00")<=now)fault(409,"El turno ya empezó. Contacta al equipo.");
 a.confirmed[r.role]=true;await s.put("a:"+a.id,a);
 if(a.confirmed.negocio&&a.confirmed.estudiante){for(const id of [a.business,a.student]){const p=await read(id);p.status="confirmado";await save(p)}}
 return {record:await view(await read(r.id))}
 }
 if(action==="cancel"){
 const r=await byCode(b.code);if(r.status!=="pendiente")fault(409,"Solo puedes cancelar un registro pendiente. Contacta al equipo para una asignación.");r.status="cancelado";await save(r);return {record:await view(r)}
 }
 if(action==="feedback"){
 const r=await byCode(b.code);if(r.status!=="completado")fault(409,"El equipo debe marcar el turno como completado.");
 if(r.feedback)fault(409,"Ya enviaste tu evaluación.");if(!Number.isInteger(b.rating)||b.rating<1||b.rating>5)fault(400,"Selecciona una valoración de 1 a 5.");
 r.feedback={rating:b.rating,comment:typeof b.comment==="string"?b.comment.trim().slice(0,400):"",created:new Date(now).toISOString()};await save(r);return {record:await view(r)}
 }
 if(action==="delete"){
 const r=await byCode(b.code);if(!["pendiente","cancelado","completado"].includes(r.status))fault(409,"Contacta al equipo para eliminar una asignación activa.");
 await s.delete("r:"+r.id);await s.delete("t:"+r.tokenHash);await s.put("count",Math.max(0,(await s.get("count")||1)-1));return {deleted:true}
 }
 if(action==="admin/list"){assertAdmin();const all=[...(await s.list({prefix:"r:",limit:500})).values()].map(({tokenHash,...r})=>r);return {records:all.sort((a,b)=>b.created.localeCompare(a.created))}}
 if(action==="admin/assign"){
 assertAdmin();const business=await read(clean(b.business,32,32,"el negocio")),student=await read(clean(b.student,32,32,"el estudiante"));
 if(!business||!student||business.role!=="negocio"||student.role!=="estudiante"||business.status!=="pendiente"||student.status!=="pendiente")fault(409,"Selecciona dos registros pendientes de perfiles compatibles.");
 if(Date.parse(business.date+"T"+business.time+":00-05:00")<=now)fault(409,"El turno ya empezó.");
 const a={id:random(),business:business.id,student:student.id,activity:business.activity,district:business.district,date:business.date,time:business.time,hours:business.hours,pay:business.pay,confirmed:{negocio:false,estudiante:false}};
 await s.put("a:"+a.id,a);for(const r of [business,student]){r.assignment=a.id;r.status="asignado";await save(r)}return {assigned:true}
 }
 if(action==="admin/resolve"){
 assertAdmin();const r=await read(clean(b.id,32,32,"el registro"));if(!r||!r.assignment||!["asignado","confirmado"].includes(r.status))fault(409,"No hay asignación activa.");
 const a=await getAssignment(r.assignment);if(!a)fault(409,"Asignación no disponible.");
 if(!["completado","cancelado"].includes(b.status))fault(400,"Estado inválido.");
 if(b.status==="completado"&&(!a.confirmed.negocio||!a.confirmed.estudiante||Date.parse(a.date+"T"+a.time+":00-05:00")+a.hours*3600000>now))fault(409,"El turno debe terminar y contar con doble confirmación.");
 for(const id of [a.business,a.student]){const p=await read(id);if(p){p.status=b.status;await save(p)}}return {updated:true}
 }
 fault(404,"Operación no encontrada.");
}
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}});
const hex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,"0")).join("");
const hash=async value=>hex(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value))));
const random=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
async function authorized(request,env){if(typeof env.ADMIN_TOKEN!=="string"||env.ADMIN_TOKEN.length<32)return false;const given=request.headers.get("Authorization")||"";const a=await hash(given),b=await hash("Bearer "+env.ADMIN_TOKEN);let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
async function parse(request){if(!(request.headers.get("Content-Type")||"").startsWith("application/json"))fault(415,"Se requiere JSON.");const reader=request.body?.getReader();if(!reader)fault(400,"Faltan datos.");let size=0,chunks=[];while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>12000){await reader.cancel();fault(413,"Datos demasiado extensos.")}chunks.push(part.value)}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}let data;try{data=JSON.parse(new TextDecoder().decode(bytes))}catch{fault(400,"JSON inválido.")}if(!data||typeof data!=="object"||Array.isArray(data))fault(400,"Datos inválidos.");return data}
export class MicroStore {
 constructor(ctx,env){this.storage=ctx.storage;this.env=env}
 async fetch(request){try{const action=new URL(request.url).pathname.slice(5);if(action.startsWith("market/"))return marketRequest(this.storage,request,this.env,parse,json);const ready=typeof this.env.ADMIN_TOKEN==="string"&&this.env.ADMIN_TOKEN.length>=32;
 if(action==="health"){if(request.method!=="GET")fault(405,"Método no permitido.");const result=await operate(this.storage,action,{},false,Date.now(),random,hash);return json({...result,accepting:ready})}
 if(request.method!=="POST")fault(405,"Método no permitido.");
 const admin=await authorized(request,this.env);if(action.startsWith("admin/")&&!admin)fault(401,"Acceso administrativo no autorizado.");
 if(action==="register")fault(410,"Crea una cuenta en la nueva plataforma.");
 const b=await parse(request),now=Date.now(),ip=request.headers.get("CF-Connecting-IP")||"unknown";const rateKey="limit:"+await hash(ip);
 await this.storage.transaction(async t=>{const old=await t.get(rateKey),v=old&&now-old.start<3600000?old:{start:now,n:0};if(v.n>=(admin?300:60))fault(429,"Demasiados intentos. Intenta más tarde.");v.n++;await t.put(rateKey,v);const last=await t.get("rate-clean")||0;if(now-last>86400000){const entries=await t.list({prefix:"limit:",limit:1000});for(const [key,value] of entries)if(now-value.start>86400000)await t.delete(key);await t.put("rate-clean",now)}});
 const result=await this.storage.transaction(t=>operate(t,action,b,admin,now,random,hash));return json(result,action==="register"?201:200)
 }catch(e){return json({error:e.status?e.message:"Error temporal del servicio. Intenta nuevamente."},e.status||500)}}
}
export default {async fetch(request,env){try{const url=new URL(request.url);if(url.pathname.startsWith("/api/")){const origin=request.headers.get("Origin");if(origin&&origin!==url.origin)return json({error:"Origen no autorizado."},403);return await env.DB.get(env.DB.idFromName("pilot-v1")).fetch(request)}const response=await env.ASSETS.fetch(request);const headers=new Headers(response.headers);headers.set("X-Content-Type-Options","nosniff");headers.set("Referrer-Policy","no-referrer");headers.set("X-Frame-Options","DENY");headers.set("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");return new Response(response.body,{status:response.status,statusText:response.statusText,headers})}catch{return json({error:"Servicio no disponible."},503)}}};
