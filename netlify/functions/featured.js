const crypto=require('crypto');
const https = require('https');
const repo=process.env.PARISH_GITHUB_REPO, token=process.env.PARISH_GITHUB_TOKEN, password=process.env.PARISH_ADMIN_PASSWORD;
function github(method,path,payload){return new Promise((resolve,reject)=>{const data=payload?JSON.stringify(payload):null;const req=https.request({hostname:'api.github.com',path:'/repos/'+repo+'/contents/'+path,method,headers:{'User-Agent':'Parish-CMS','Accept':'application/vnd.github+json','Authorization':'Bearer '+token,'X-GitHub-Api-Version':'2022-11-28',...(data?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(data)}:{})}},res=>{let s='';res.on('data',c=>s+=c);res.on('end',()=>{let j;try{j=JSON.parse(s)}catch{j={}};if(res.statusCode>=400)reject(new Error('GitHub HTTP '+res.statusCode));else resolve(j)})});req.on('error',reject);req.setTimeout(8000,()=>req.destroy(new Error('Timeout')));if(data)req.write(data);req.end()})}
function secureEquals(a,b){const x=crypto.createHash('sha256').update(a).digest();const y=crypto.createHash('sha256').update(b).digest();return crypto.timingSafeEqual(x,y)}
exports.handler=async event=>{
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 if(!repo||!token)return {statusCode:503,headers,body:JSON.stringify({error:'CMS chưa cấu hình'})};
 if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo))return {statusCode:503,headers,body:JSON.stringify({error:'Cấu hình repo không hợp lệ'})};
 if(!['GET','POST'].includes(event.httpMethod))return{statusCode:405,headers,body:'{}'};
 if(event.httpMethod==='POST'){
  const origin=event.headers.origin;const host=event.headers.host;
  if(origin){let originHost;try{originHost=new URL(origin).host}catch{}if(originHost!==host)return {statusCode:403,headers,body:JSON.stringify({error:'Origin không hợp lệ'})}}
  if(!password||!secureEquals(event.headers['x-admin-password']||'',password))return{statusCode:401,headers,body:JSON.stringify({error:'Sai mật khẩu quản trị'})};
  if((event.body||'').length>25000)return{statusCode:413,headers,body:'{}'};
 }
 try{
  const file=await github('GET','featured-message.json');
  if(event.httpMethod==='GET')return{statusCode:200,headers,body:Buffer.from(file.content,'base64').toString('utf8')};
  const data=JSON.parse(event.body||'{}');const out={};
  for(const key of ['kicker','title','body','signature','date','image']){if(typeof data[key]!=='string'||data[key].length>(key==='body'?12000:600))throw new Error('Nội dung không hợp lệ');out[key]=data[key]}
  if(!/^[a-zA-Z0-9_./-]+$/.test(out.image)||out.image.includes('..'))throw new Error('Đường dẫn ảnh không hợp lệ');
  if(typeof data.enabled!=='boolean')throw new Error('Trạng thái không hợp lệ');out.enabled=data.enabled;
  await github('PUT','featured-message.json',{message:'Update parish featured message',content:Buffer.from(JSON.stringify(out,null,2)+'\n').toString('base64'),sha:file.sha});
  return{statusCode:200,headers,body:JSON.stringify({ok:true,notice:'Đã lưu vào GitHub. Website tĩnh sẽ cập nhật sau khi Netlify deploy.'})};
 }catch(e){return{statusCode:400,headers,body:JSON.stringify({error:e.message})}}
};
