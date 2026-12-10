(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AtlasLocations=factory()})(typeof window==='undefined'?globalThis:window,function(){
 function toLatLng(coords){if(!Array.isArray(coords)||coords.length!==2||!coords.every(Number.isFinite)||Math.abs(coords[0])>180||Math.abs(coords[1])>90)throw new Error('Invalid map coordinates');return [coords[1],coords[0]]}
 function groupNearby(items,project,radius){const groups=[];for(const item of items){const point=project(item);const group=groups.find(g=>g.some(other=>{const p=project(other);return Math.hypot(point.x-p.x,point.y-p.y)<radius}));if(group)group.push(item);else groups.push([item])}return groups}
 return {toLatLng,groupNearby};
});
