const fs=require('node:fs'),path=require('node:path');
const dest=process.argv[2];if(!dest||fs.existsSync(dest))throw Error('Use a new output directory');
fs.mkdirSync(dest,{recursive:true});
for(const e of fs.readdirSync('.',{withFileTypes:true})){
 if(e.name.startsWith('.')||['scripts','tests','supabase','netlify','node_modules'].includes(e.name)||/\.(md|txt|toml|zip)$/i.test(e.name))continue;
 if(e.isDirectory()&&!['cms','images'].includes(e.name))continue;
 fs.cpSync(e.name,path.join(dest,e.name),{recursive:true});
}
const config=fs.readFileSync(path.join(dest,'cms/config.js'),'utf8');
if(!/url:\s*['"]https:\/\//.test(config)||! /key:\s*['"][^'"]+/.test(config))throw Error('Configure staging CMS public URL and anon key first');
if(/sb_secret_|service_role/.test(config))throw Error('Never deploy server credentials');
fs.writeFileSync(path.join(dest,'release.json'),JSON.stringify({version:'V3',commit:process.env.GITHUB_SHA||'local'}));
