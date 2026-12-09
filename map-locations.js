(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.AtlasLocations=factory()})(typeof window==='undefined'?globalThis:window,function(){
 function toLatLng(coords){if(!Array.isArray(coords)||coords.length!==2||!coords.every(Number.isFinite)||Math.abs(coords[0])>180||Math.abs(coords[1])>90)throw new Error('Invalid map coordinates');return [coords[1],coords[0]]}
 return {toLatLng};
});
