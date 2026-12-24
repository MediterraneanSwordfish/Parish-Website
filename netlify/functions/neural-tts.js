// Azure Speech neural TTS proxy. Keep subscription key on Netlify only.
const escapeXml = text => text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
exports.handler=async event=>{
  if(event.httpMethod!=='POST')return {statusCode:405,body:'Method not allowed'};
  const key=process.env.AZURE_SPEECH_KEY,region=process.env.AZURE_SPEECH_REGION;
  if(!key||!region)return {statusCode:503,body:'Neural voice not configured'};
  if(!/^[a-z0-9-]{2,40}$/i.test(region))return {statusCode:500,body:'Invalid region configuration'};
  try{
    if(Buffer.byteLength(event.body||'')>3500)return {statusCode:413,body:'Request too large'};
    const {text,locale}=JSON.parse(event.body||'{}');
    if(typeof text!=='string'||!text.trim()||text.length>500||!['vi-VN','en-US'].includes(locale))return {statusCode:400,body:'Invalid request'};
    const voice=locale==='vi-VN'?'vi-VN-HoaiMyNeural':'en-US-JennyNeural';
    const ssml=`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${locale}"><voice name="${voice}"><prosody rate="-5%">${escapeXml(text)}</prosody></voice></speak>`;
    const response=await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:'POST',headers:{'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'ParishWebsite'},body:ssml,signal:AbortSignal.timeout(12000)});
    if(!response.ok)return {statusCode:502,body:'Speech provider unavailable'};
    const audio=Buffer.from(await response.arrayBuffer());
    return {statusCode:200,isBase64Encoded:true,headers:{'Content-Type':'audio/mpeg','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'},body:audio.toString('base64')};
  }catch{return {statusCode:500,body:'Speech synthesis failed'}};
};
