(function(){
const overlay=document.getElementById("intro-overlay");if(!overlay)return;
const cfg=(window.BRO&&window.BRO.CONFIG)||{};
overlay.innerHTML="";
overlay.style.cssText="position:fixed;inset:0;z-index:100;background:rgba(2,14,12,.16);overflow:hidden;display:block;color:white";
const canvas=document.createElement("canvas");canvas.style.cssText="position:absolute;inset:0;width:100%;height:100%;opacity:.46";overlay.appendChild(canvas);
const ctx=canvas.getContext("2d");
const top=document.createElement("div");top.textContent="BRO   •   BANGLADESH RANK ONE                                      OPEN WORLD";
top.style.cssText="position:absolute;top:5%;left:5%;right:5%;font:800 12px Arial;letter-spacing:3px;text-shadow:0 2px 12px #000";overlay.appendChild(top);
const copy=document.createElement("div");copy.style.cssText="position:absolute;left:8%;bottom:17%;text-shadow:0 3px 18px #000;max-width:85%;padding:18px 22px;border-radius:14px;background:rgba(3,18,15,.36);backdrop-filter:blur(3px)";overlay.appendChild(copy);
const kicker=document.createElement("div"),title=document.createElement("div"),sub=document.createElement("div");
kicker.style.cssText="font:bold 12px Arial;letter-spacing:4px;color:#f6d27b;margin-bottom:12px";
title.style.cssText="font:900 clamp(32px,6vw,82px) Arial;line-height:1.08";
sub.style.cssText="font:16px Arial;color:#e2eee5;margin-top:14px";
copy.append(kicker,title,sub);
const bottom=document.createElement("div");bottom.textContent="PRESS PLAY • EXPLORE BANGLADESH";
bottom.style.cssText="position:absolute;left:5%;bottom:5%;font:bold 10px Arial;letter-spacing:2px;text-shadow:0 2px 8px #000";overlay.appendChild(bottom);
const bar=document.createElement("div");bar.style.cssText="position:absolute;bottom:0;left:0;right:0;height:4px;background:#ffffff25";overlay.appendChild(bar);
const fill=document.createElement("div");fill.style.cssText="height:100%;width:0;background:linear-gradient(90deg,#006a4e,#f42a41,#f6d27b)";bar.appendChild(fill);
const scenes=[
["THE SPIRIT OF BANGLADESH","আমার বাংলাদেশ","একটি দেশ • এক অদম্য গল্প","flag",1000],
["RURAL LIFE","বাংলার গ্রাম","মাটির ঘর • সবুজ গাছ • আপন মানুষ","village",1000],
["GREEN FIELDS","সবুজ ফসলের মাঠ","ধানক্ষেতের বুকজুড়ে বাংলার সৌন্দর্য","fields",1000],
["RIVER LIFE","নদী ও নৌকা","নদীমাতৃক বাংলাদেশের চিরচেনা দৃশ্য","ghat",1000],
["WILDLIFE","সুন্দরবনের বাঘ","বাংলাদেশের বন্য প্রকৃতির ঐশ্বর্য","tiger",1000],
["NATURE","বাংলার ফুল ও ফল","শাপলা • সবুজ প্রকৃতি • প্রাণের দেশ","nature",1000],
["VILLAGE ROADS","গ্রামের পথ","গাছঘেরা রাস্তা • বাংলাদেশের যাত্রা","road",1000],
["LOCAL LIFE","গ্রামীণ হাট","মানুষ • দোকান • গ্রামের ব্যস্ততা","bazar",1000],
["RAILWAY JOURNEY","বাংলার রেলপথ","ট্রেনের জানালায় ছুটে চলে বাংলাদেশ","train",1000],
["RIVER CROSSING","সেতু ও নদী","নতুন পথে এগিয়ে চলে বাংলাদেশ","bridge",1000]
];
let W=0,H=0,D=1,index=0,start=0,raf=0;
function resize(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0)}
addEventListener("resize",resize);resize();
function sky(a,b){let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
function sun(x,y,r){let g=ctx.createRadialGradient(x,y,2,x,y,r*3);g.addColorStop(0,"#ffe8b0");g.addColorStop(1,"#f5b86a00");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*3,0,7);ctx.fill();ctx.fillStyle="#ffe0a0";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function hill(y,c,a,t){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W+10;x+=10)ctx.lineTo(x,y+Math.sin(x*.006+t)*a+Math.sin(x*.015+t*2)*a*.2);ctx.lineTo(W,H);ctx.fill()}
function tree(x,y,s,c){ctx.fillStyle="#493d2c";ctx.fillRect(x-s*.06,y-s*.2,s*.12,s*.55);ctx.fillStyle=c||"#174b32";for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(x+Math.sin(i*8+x)*s*.08,y-s*.25-i*s*.1,s*.29,0,7);ctx.fill()}}
function hut(x,y,s){ctx.fillStyle="#8b6847";ctx.fillRect(x-s*.4,y-s*.55,s*.8,s*.55);ctx.fillStyle="#584332";ctx.beginPath();ctx.moveTo(x-s*.52,y-s*.5);ctx.lineTo(x,y-s);ctx.lineTo(x+s*.53,y-s*.5);ctx.fill();ctx.fillStyle="#d5b780";ctx.fillRect(x-s*.07,y-s*.3,s*.17,s*.3);ctx.fillStyle="#253d35";ctx.fillRect(x-s*.3,y-s*.38,s*.14,s*.13)}
function flag(t){sky("#548aa0","#e7b77c");sun(W*.78,H*.23,42);hill(H*.72,"#557b50",35,t*.0002);ctx.fillStyle="#c8c7b9";ctx.fillRect(W*.2,H*.16,7,H*.7);let x=W*.207,y=H*.2,w=Math.min(W*.44,530),h=w*.6;ctx.save();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y+5);ctx.lineTo(x+w,y+h+5);ctx.lineTo(x,y+h);ctx.clip();for(let k=0;k<w;k+=3){let wave=Math.sin(t*.003-k*.025)*8+Math.sin(t*.0017-k*.012)*5;ctx.fillStyle="#006a4e";ctx.fillRect(x+k,y+wave,4,h)}ctx.fillStyle="#f42a41";ctx.beginPath();ctx.arc(x+w*.45,y+h*.51,h*.22,0,7);ctx.fill();ctx.restore();for(let i=0;i<8;i++)tree(i*W/7,H*.88,45+i%3*12)}
function village(t){sky("#6a9eae","#e8c28b");sun(W*.8,H*.2,35);hill(H*.62,"#628c54",30,t*.0002);ctx.fillStyle="#64884c";ctx.fillRect(0,H*.7,W,H*.3);for(let i=0;i<7;i++)tree(i*W/6,H*.8,75+i%3*18);hut(W*.25,H*.79,125);hut(W*.49,H*.8,100);hut(W*.74,H*.79,135);ctx.strokeStyle="#c9a878";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,H*.93);ctx.quadraticCurveTo(W*.4,H*.82,W,H*.94);ctx.stroke()}
function fields(t){sky("#5b91a0","#f2c987");sun(W*.8,H*.22,42);hill(H*.6,"#899955",18,t*.0002);hill(H*.68,"#5b8542",22,t*.0003);ctx.fillStyle="#4b783d";ctx.fillRect(0,H*.67,W,H*.33);for(let r=0;r<13;r++){let y=H*(.68+r*.027);ctx.strokeStyle=r%2?"#a1a950":"#d0b95e";ctx.lineWidth=2+r*.18;ctx.beginPath();for(let x=0;x<W;x+=10){let yy=y+Math.sin(x*.025+t*.001+r)*3;if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy)}ctx.stroke()}}
function ghat(t){sky("#6495a5","#e9c18d");sun(W*.76,H*.2,38);hill(H*.56,"#416b4c",24,t*.0002);let g=ctx.createLinearGradient(0,H*.56,0,H);g.addColorStop(0,"#4a8990");g.addColorStop(1,"#173e4a");ctx.fillStyle=g;ctx.fillRect(0,H*.56,W,H*.44);for(let i=0;i<34;i++){let x=(i*97+t*.02)%W,y=H*(.6+(i%8)*.045);ctx.strokeStyle="#d4e1c755";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+35,y);ctx.stroke()}ctx.fillStyle="#76583c";ctx.beginPath();ctx.moveTo(W*.08,H*.56);ctx.lineTo(W*.37,H*.56);ctx.lineTo(W*.48,H);ctx.lineTo(W*.17,H);ctx.fill();let bx=W*(.58+Math.sin(t*.0004)*.07),by=H*.69;ctx.fillStyle="#493a2b";ctx.beginPath();ctx.moveTo(bx-95,by);ctx.quadraticCurveTo(bx,by+34,bx+110,by);ctx.lineTo(bx+75,by+18);ctx.lineTo(bx-70,by+18);ctx.fill();ctx.fillStyle="#b99969";ctx.fillRect(bx-12,by-50,5,50);tree(W*.08,H*.64,85);tree(W*.93,H*.64,95)}
function tiger(t){sky("#477d70","#d4ad78");hill(H*.58,"#315d45",34,t*.0002);for(let i=0;i<14;i++)tree((i*W/12)%W,H*.8,60+i%4*13,"#174832");let x=W*.56+Math.sin(t*.0005)*W*.025,y=H*.69,s=Math.min(W,H)*.24;ctx.save();ctx.translate(x,y);ctx.fillStyle="#d58a35";ctx.beginPath();ctx.ellipse(0,0,s*.95,s*.37,0,0,7);ctx.arc(s*.83,-s*.16,s*.27,0,7);ctx.fill();ctx.fillStyle="#f0d8a9";ctx.beginPath();ctx.ellipse(s*.9,-s*.03,s*.17,s*.13,0,0,7);ctx.fill();ctx.fillStyle="#1b211d";for(let i=0;i<10;i++){let xx=-s*.65+i*s*.14;ctx.beginPath();ctx.moveTo(xx,-s*.3);ctx.lineTo(xx+s*.12,-s*.28);ctx.lineTo(xx-s*.02,s*.3);ctx.fill()}ctx.fillStyle="#f6ead1";for(let i=0;i<4;i++)ctx.fillRect(-s*.65+i*s*.48,s*.16,s*.12,s*.34);ctx.strokeStyle="#d58a35";ctx.lineWidth=s*.12;ctx.beginPath();ctx.moveTo(-s*.8,0);ctx.quadraticCurveTo(-s*1.5,-s*.25,-s*1.25,-s*.65+Math.sin(t*.003)*5);ctx.stroke();ctx.restore()}
function nature(t){sky("#6b9b9a","#e8bd83");sun(W*.78,H*.2,38);hill(H*.7,"#3e7149",30,t*.0002);ctx.fillStyle="#4d7845";ctx.fillRect(0,H*.72,W,H*.28);let cx=W*.34,cy=H*.72,s=Math.min(W,H)*.22;ctx.fillStyle="#267b63";ctx.beginPath();ctx.ellipse(cx,cy+s*.42,s*.72,s*.18,-.12,0,7);ctx.fill();for(let i=0;i<8;i++){ctx.save();ctx.translate(cx,cy);ctx.rotate(i*Math.PI/4+t*.00015);ctx.fillStyle=i%2?"#f5f0d4":"#fff9e9";ctx.beginPath();ctx.ellipse(0,-s*.48,s*.14,s*.49,0,0,7);ctx.fill();ctx.restore()}ctx.fillStyle="#e9c54e";ctx.beginPath();ctx.arc(cx,cy,s*.16,0,7);ctx.fill();let fx=W*.7,fy=H*.7,fs=Math.min(W,H)*.16;ctx.fillStyle="#648c30";ctx.beginPath();ctx.ellipse(fx,fy,fs*.72,fs*.95,-.35,0,7);ctx.fill();ctx.strokeStyle="#9eb34d";for(let i=-4;i<=4;i++){ctx.beginPath();ctx.moveTo(fx+i*fs*.12,fy-fs*.7);ctx.lineTo(fx+i*fs*.1,fy+fs*.7);ctx.stroke()}for(let i=0;i<65;i++){let a=i*2.4,r=(i%10)/10*fs*.8;ctx.fillStyle="#3e6325";ctx.beginPath();ctx.arc(fx+Math.cos(a)*r,fy+Math.sin(a)*r,2,0,7);ctx.fill()}}
function road(t){
 sky("#6fa5b1","#efc991");sun(W*.82,H*.19,34);hill(H*.56,"#4e7b4b",22,t*.0002);
 ctx.fillStyle="#477a43";ctx.fillRect(0,H*.63,W,H*.37);
 ctx.fillStyle="#666b6b";ctx.beginPath();ctx.moveTo(W*.42,H*.48);ctx.lineTo(W*.58,H*.48);ctx.lineTo(W*.92,H);ctx.lineTo(W*.08,H);ctx.fill();
 ctx.strokeStyle="#eee6bd";ctx.lineWidth=5;ctx.setLineDash([24,22]);ctx.beginPath();ctx.moveTo(W*.5,H*.5);ctx.lineTo(W*.5,H);ctx.stroke();ctx.setLineDash([]);
 for(let i=0;i<9;i++){tree(i*W/8,H*.67,48+i%3*12);if(i%2===0)hut(i*W/8+W*.05,H*.72,48)}
 // A small colorful local bus on the village road.
 const bx=W*.56+Math.sin(t*.001)*W*.025,by=H*.72,bw=Math.min(W*.25,210),bh=bw*.37;
 ctx.fillStyle="#006a4e";ctx.fillRect(bx-bw/2,by-bh,bw,bh*.72);ctx.fillStyle="#f4f0d9";ctx.fillRect(bx-bw*.42,by-bh*.9,bw*.84,bh*.42);
 ctx.fillStyle="#253d35";for(let i=0;i<4;i++)ctx.fillRect(bx-bw*.38+i*bw*.21,by-bh*.83,bw*.16,bh*.27);
 ctx.fillStyle="#242424";ctx.beginPath();ctx.arc(bx-bw*.3,by-bh*.05,bh*.18,0,7);ctx.arc(bx+bw*.3,by-bh*.05,bh*.18,0,7);ctx.fill();
}
function bazar(t){
 sky("#78a7b0","#e8c58f");hill(H*.58,"#577c4c",20,t*.0002);ctx.fillStyle="#6d914d";ctx.fillRect(0,H*.64,W,H*.36);
 for(let i=0;i<5;i++){let x=W*(.08+i*.19),y=H*(.68+(i%2)*.03),w=W*.14;
  ctx.fillStyle="#8a6244";ctx.fillRect(x,y-H*.17,w,H*.17);ctx.fillStyle=["#c84d3a","#e3b84f","#2f7d69","#b85a37","#d7d2ae"][i];
  ctx.beginPath();ctx.moveTo(x-W*.01,y-H*.17);ctx.lineTo(x+w*.5,y-H*.29);ctx.lineTo(x+w+W*.01,y-H*.17);ctx.fill();
  ctx.fillStyle="#e8d6af";for(let j=0;j<3;j++)ctx.fillRect(x+w*(.12+j*.27),y-H*.11,w*.17,H*.08);
 }
 for(let i=0;i<8;i++){let x=W*(.08+i*.12),y=H*.83;ctx.fillStyle="#473a2e";ctx.beginPath();ctx.arc(x,y-H*.12,Math.min(W,H)*.018,0,7);ctx.fill();ctx.fillRect(x-Math.min(W,H)*.012,y-H*.1,Math.min(W,H)*.024,H*.1)}
 tree(W*.94,H*.69,75);
}
function train(t){
 sky("#6b9eaf","#e9c38d");sun(W*.83,H*.2,34);hill(H*.58,"#537c4a",24,t*.0002);ctx.fillStyle="#6a9149";ctx.fillRect(0,H*.64,W,H*.36);
 const y=H*.68;ctx.strokeStyle="#4a4a45";ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,y+H*.17);ctx.lineTo(W,y+H*.17);ctx.moveTo(0,y+H*.25);ctx.lineTo(W,y+H*.25);ctx.stroke();
 for(let i=0;i<22;i++){let x=i*W/21;ctx.strokeStyle="#6c5138";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+H*.12);ctx.lineTo(x,y+H*.30);ctx.stroke()}
 const tx=W*.48+Math.sin(t*.0005)*W*.015,ty=y-W*.02,tw=Math.min(W*.56,480),th=H*.13;
 ctx.fillStyle="#17634c";ctx.fillRect(tx-tw*.5,ty-th,tw*.84,th*.72);ctx.fillStyle="#e7dfca";ctx.fillRect(tx+tw*.28,ty-th*1.22,tw*.22,th*.94);
 ctx.fillStyle="#9dc4c4";for(let i=0;i<5;i++)ctx.fillRect(tx-tw*.43+i*tw*.15,ty-th*.86,tw*.1,th*.35);
 ctx.fillStyle="#242424";for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(tx-tw*.38+i*tw*.12,ty-th*.1,th*.17,0,7);ctx.fill()}
}
function bridge(t){
 sky("#6b9eaf","#e8c18e");sun(W*.82,H*.19,36);hill(H*.53,"#4b764b",24,t*.0002);
 let water=ctx.createLinearGradient(0,H*.62,0,H);water.addColorStop(0,"#4b9295");water.addColorStop(1,"#205461");ctx.fillStyle=water;ctx.fillRect(0,H*.62,W,H*.38);
 ctx.fillStyle="#777b78";ctx.beginPath();ctx.moveTo(0,H*.48);ctx.lineTo(W,H*.48);ctx.lineTo(W,H*.58);ctx.lineTo(0,H*.58);ctx.fill();
 ctx.fillStyle="#c9c5b5";for(let i=0;i<9;i++){let x=i*W/8;ctx.fillRect(x,H*.47,6,H*.12)}
 ctx.strokeStyle="#e2d8bd";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,H*.46);ctx.lineTo(W,H*.46);ctx.stroke();
 for(let i=0;i<24;i++){let x=(i*83+t*.025)%W,y=H*(.68+(i%7)*.04);ctx.strokeStyle="#c4e2dc77";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+30,y);ctx.stroke()}
 let bx=W*.34+Math.sin(t*.0004)*W*.04,by=H*.77;ctx.fillStyle="#523c2c";ctx.beginPath();ctx.moveTo(bx-65,by);ctx.quadraticCurveTo(bx,by+22,bx+72,by);ctx.lineTo(bx+48,by+14);ctx.lineTo(bx-48,by+14);ctx.fill();ctx.fillStyle="#c2a16b";ctx.fillRect(bx-4,by-38,4,38);
}

function draw(key,t){ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(-((t-start)*.01%25),0);if(key==="flag")flag(t);else if(key==="village")village(t);else if(key==="fields")fields(t);else if(key==="ghat")ghat(t);else if(key==="tiger")tiger(t);else if(key==="road")road(t);else if(key==="bazar")bazar(t);else if(key==="train")train(t);else if(key==="bridge")bridge(t);else nature(t);ctx.restore();let g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,"#ffffff08");g.addColorStop(1,"#00000018");ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
function setScene(i){index=i;start=performance.now();let s=scenes[i];kicker.textContent=s[0];title.textContent=s[1];sub.textContent=s[2];copy.style.animation="none";void copy.offsetWidth;copy.style.animation="broIn .8s both"}
const style=document.createElement("style");style.textContent="@keyframes broIn{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}";document.head.appendChild(style);
let introStart=0;
function finishIntro(){
 cancelAnimationFrame(raf);
 kicker.textContent="THE WORLD IS OPEN";
 title.textContent="BANGLADESH RANK ONE";
 sub.textContent="গেমের 3D মডেলগুলো ব্যাকগ্রাউন্ডে লোড হতে থাকবে।";
 bottom.textContent="WELCOME TO THE OPEN WORLD";
 let hud=document.getElementById("hud");if(hud)hud.style.display="block";
 overlay.style.transition="transform .7s cubic-bezier(.76,0,.24,1)";
 overlay.style.transform="translateY(105%)";
 setTimeout(()=>{overlay.style.display="none"},720);
}
function frame(now){
 const elapsed=now-introStart;
 const next=Math.min(scenes.length-1,Math.floor(elapsed/1000));
 if(next!==index)setScene(next);
 const s=scenes[index]||scenes[0];
 try {
   draw(s[3],now);
 } catch(error) {
   // Keep the intro alive even if one scene's canvas drawing fails.
   console.error("[Intro] Scene render failed:",error);
   ctx.setTransform(D,0,0,D,0,0);
   ctx.fillStyle="#397b62";ctx.fillRect(0,0,W,H);
   ctx.fillStyle="#ffffff";ctx.textAlign="center";
   ctx.font="bold 32px Arial";ctx.fillText("BANGLADESH RANK ONE",W/2,H/2-12);
   ctx.font="16px Arial";ctx.fillText("বাংলাদেশের পথে যাত্রা শুরু হচ্ছে...",W/2,H/2+28);
 }
 fill.style.width=(Math.min(100,elapsed/10000*100))+"%";
 const stream=window.BRO&&window.BRO.AssetStreaming;
 if(stream)bottom.textContent="3D ASSETS • "+stream.ready+" READY • "+stream.active+" LOADING • "+stream.failed+" FAILED";
 if(elapsed<10000)raf=requestAnimationFrame(frame);else finishIntro();
}
function play(){
 introStart=performance.now();
 index=-1;
 raf=requestAnimationFrame(frame);
}
play();
})();