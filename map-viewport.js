(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AtlasViewport=factory()})(typeof window==='undefined'?globalThis:window,function(){
 const W=600,H=245;const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 function pan(v,dx,dy){return {x:clamp(v.x+dx,0,W-v.w),y:clamp(v.y+dy,0,H-v.h),w:v.w,h:v.h}}
 function zoom(v,factor,cx=v.x+v.w/2,cy=v.y+v.h/2){const w=clamp(v.w/factor,W/16,W),h=w*H/W;return pan({x:cx-(cx-v.x)*w/v.w,y:cy-(cy-v.y)*h/v.h,w,h},0,0)}
 return {pan,zoom};
});
