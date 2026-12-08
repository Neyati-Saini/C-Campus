// Lab support: HTTP request/response lifecycle, URL, query parameters, JSON response.
import http from "node:http";
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,"http://localhost:5050");
  if(url.pathname==="/api/hello"){
    res.writeHead(200,{"Content-Type":"application/json"});
    res.end(JSON.stringify({message:"Hello from the Node HTTP module",name:url.searchParams.get("name")||"student"}));
    return;
  }
  res.writeHead(404,{"Content-Type":"application/json"});res.end(JSON.stringify({message:"Route not found"}));
});
server.listen(5050,()=>console.log("HTTP module demo: http://localhost:5050/api/hello?name=Neyati"));