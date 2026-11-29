// Scale the whole device uniformly instead of shortening its viewport.
function fitDevice(){
 const scale=Math.min(1,Math.max(0.1,(window.innerWidth-48)/420),Math.max(0.1,(window.innerHeight-48)/892));
 document.documentElement.style.setProperty('--device-scale',String(scale));
}
fitDevice();
window.addEventListener('resize',fitDevice);
window.addEventListener('orientationchange',fitDevice);
