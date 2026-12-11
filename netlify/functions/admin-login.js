const { createClient } = require("@supabase/supabase-js");
exports.handler = async (event) => {
  const headers = {"Content-Type":"application/json","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"POST,OPTIONS"};
  if(event.httpMethod==="OPTIONS") return {statusCode:204,headers,body:""};
  if(event.httpMethod!=="POST") return {statusCode:405,headers,body:JSON.stringify({error:"Method not allowed"})};
  try {
    const {username,password}=JSON.parse(event.body||"{}");
    if(!username||!password) return {statusCode:400,headers,body:JSON.stringify({error:"Username and password are required."})};
    const expected=process.env.ADMIN_USERNAME;
    const email=process.env.ADMIN_EMAIL;
    if(!expected||!email||username!==expected) return {statusCode:401,headers,body:JSON.stringify({error:"Invalid username or password."})};
    const supabase=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_ANON_KEY);
    const {data,error}=await supabase.auth.signInWithPassword({email,password});
    if(error||!data.session) return {statusCode:401,headers,body:JSON.stringify({error:"Invalid username or password."})};
    return {statusCode:200,headers,body:JSON.stringify({session:data.session})};
  } catch(e){return {statusCode:500,headers,body:JSON.stringify({error:"Login service error."})};}
};
