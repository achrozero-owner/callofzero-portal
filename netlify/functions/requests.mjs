import crypto from "node:crypto";
import {db,reply,githubRead} from "./shared.mjs";
const hash=s=>crypto.createHash("sha256").update(s).digest("hex");
export default async (request)=>{
 try{
  const client=db();
  if(request.method==="POST"){
   const body=await request.json();const username=String(body.username||"").trim();
   if(!/^[A-Za-z0-9_]{2,32}$/.test(username))return reply(400,{error:"Use 2–32 letters, numbers, or underscores."});
   const gh=await githubRead();
   if(gh.users.some(u=>String(u).toLowerCase()===username.toLowerCase()))return reply(409,{error:"This username is already approved for LowTex."});
   const {data:existing}=await client.from("lowtex_requests").select("id").eq("username_lower",username.toLowerCase()).eq("status","pending").maybeSingle();
   if(existing)return reply(409,{error:"You already have a pending request for this username."});
   const code=crypto.randomBytes(18).toString("hex");
   const {data,error}=await client.from("lowtex_requests").insert({username,username_lower:username.toLowerCase(),status:"pending",lookup_hash:hash(code)}).select("id").single();
   if(error)throw error;
   return reply(200,{request_id:data.id,lookup_code:code});
  }
  if(request.method==="GET"){
   const id=request.headers.get("x-request-id"),code=request.headers.get("x-lookup-code");
   if(!id||!code)return reply(400,{error:"Request ID and tracking code are required."});
   const {data,error}=await client.from("lowtex_requests").select("username,status,moderator_note").eq("id",id).eq("lookup_hash",hash(code)).maybeSingle();
   if(error||!data)return reply(404,{error:"Request not found. Check your ID and tracking code."});
   return reply(200,{username:data.username,status:data.status,note:data.moderator_note||""});
  }
  return reply(405,{error:"Method not allowed."});
 }catch(e){return reply(500,{error:e.message||"Server error."})}
};