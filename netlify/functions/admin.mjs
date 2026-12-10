import {db,reply,staff,githubRead,githubWrite} from "./shared.mjs";
export default async (request,event)=>{
 try{
  if(request.method==="GET"&&new URL(request.url).searchParams.get("public")==="settings"){
   const c=db();const {data}=await c.from("site_settings").select("key,value");const o=Object.fromEntries((data||[]).map(x=>[x.key,x.value]));return reply(200,o);
  }
  const {client,user,role}=await staff(request);const url=new URL(request.url),action=url.searchParams.get("action");
  if(request.method==="GET"){
   if(action==="me")return reply(200,{role,email:user.email});
   if(action==="requests"){
    const {data,error}=await client.from("lowtex_requests").select("id,username,status,created_at").order("created_at",{ascending:false}).limit(200);if(error)throw error;return reply(200,{requests:data});
   }
   if(action==="users"){const d=await githubRead();return reply(200,{users:d.users})}
   if(action==="settings"){const {data,error}=await client.from("site_settings").select("key,value");if(error)throw error;return reply(200,Object.fromEntries(data.map(x=>[x.key,x.value])))}
   return reply(400,{error:"Unknown action."});
  }
  if(request.method==="POST"){
   const b=await request.json();
   if(b.action==="approve"||b.action==="reject"){
    const {data:req,error}=await client.from("lowtex_requests").select("id,username,status").eq("id",b.request_id).single();if(error||!req)throw new Error("Request not found.");
    if(req.status!=="pending")throw new Error("This request has already been reviewed.");
    if(b.action==="approve"){
     const d=await githubRead();if(!d.users.some(x=>x.toLowerCase()===req.username.toLowerCase())){d.users.push(req.username);await githubWrite(d.users,d.sha,d);}
    }
    const {error:up}=await client.from("lowtex_requests").update({status:b.action==="approve"?"approved":"rejected",reviewed_by:user.id,reviewed_at:new Date().toISOString()}).eq("id",req.id);if(up)throw up;
    return reply(200,{success:true});
   }
   if(b.action==="remove-user"){
    if(role!=="admin")return reply(403,{error:"Only admins can remove approved users."});
    const d=await githubRead(),users=d.users.filter(x=>x.toLowerCase()!==String(b.username||"").toLowerCase());
    if(users.length===d.users.length)throw new Error("Username not found in graphics.json.");
    await githubWrite(users,d.sha,d);return reply(200,{success:true});
   }
   if(b.action==="save-settings"){
    if(role!=="admin")return reply(403,{error:"Only admins can change download settings."});
    const version=String(b.version||"").trim(),apk=String(b.apk_url||"").trim();
    if(apk&&!/^https:\/\/\S+$/i.test(apk))return reply(400,{error:"APK URL must start with https://"});
    for(const [key,value] of [["version",version],["apk_url",apk]]){
     const {error}=await client.from("site_settings").upsert({key,value},{onConflict:"key"});if(error)throw error;
    }
    return reply(200,{success:true});
   }
   return reply(400,{error:"Unknown action."});
  }
  return reply(405,{error:"Method not allowed."});
 }catch(e){return reply(500,{error:e.message||"Server error."})}
};