import {reply,staff,githubRead,githubWrite} from "./shared.mjs";
export default async (request,event)=>{
 try{
  if(request.method==="GET"){
   const {role}=await staff(request);const d=await githubRead();return reply(200,{users:d.users,role});
  }
  if(request.method==="POST"){
   const {role}=await staff(request);const body=await request.json();if(role!=="admin"&&body.action==="remove-user")return reply(403,{error:"Only admins can remove approved users."});
   if(body.action!=="remove-user")return reply(400,{error:"Unknown action."});
   const username=String(body.username||"").trim();if(!username)return reply(400,{error:"Username is required."});
   const d=await githubRead();const users=d.users.filter(u=>String(u).toLowerCase()!==username.toLowerCase());
   if(users.length===d.users.length)return reply(404,{error:"That username is not in graphics.json."});
   await githubWrite(users,d.sha,d);return reply(200,{success:true});
  }
  return reply(405,{error:"Method not allowed."});
 }catch(e){return reply(e.message.includes("permission")?403:401,{error:e.message})}
};