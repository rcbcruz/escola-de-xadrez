/* iOS / Android: o Stockfish roda dentro de uma WebView invisível. */
import React, { useEffect, useRef, useState } from 'react';
import { WebView } from 'react-native-webview';
import { SF19_JS, SF19_WASM, SF_URL, onEngineLine, setRestart, setTransport, setEngineFailed } from './engine';

const HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>
var SF19=${JSON.stringify(SF19_JS)}, WASM=${JSON.stringify(SF19_WASM)}, SF10=${JSON.stringify(SF_URL)};
function out(l){window.ReactNativeWebView.postMessage(String(l))}
var eng=null;
function boot(js,hash,ms,ok,fail){
  var w,done=false;
  try{w=new Worker(URL.createObjectURL(new Blob(["importScripts('"+js+"')"],{type:'text/javascript'}))+hash)}catch(e){fail();return}
  var t=setTimeout(function(){if(!done){done=true;try{w.terminate()}catch(e){}fail()}},ms);
  w.onmessage=function(e){var d=String(e.data);if(!done&&d.indexOf('uciok')>=0){done=true;clearTimeout(t);ok(w)}else if(done)out(d)};
  w.onerror=function(){if(!done){done=true;clearTimeout(t);fail()}};
  w.postMessage('uci');
}
function mainThread(){var s=document.createElement('script');s.src=SF10;
  s.onload=function(){try{var e=STOCKFISH();e.onmessage=function(l){if(typeof l==='string')out(l)};eng={postMessage:function(c){e.postMessage(c)}};out('ENGINE_READY')}catch(err){out('ENGINE_FAIL')}};
  s.onerror=function(){out('ENGINE_FAIL')};document.body.appendChild(s)}
boot(SF19,'#'+encodeURIComponent(WASM),15000,function(w){eng=w;out('ENGINE_READY')},function(){
  boot(SF10,'',12000,function(w){eng=w;out('ENGINE_READY')},mainThread)});
window.sf=function(c){if(eng)eng.postMessage(c)};
</script></body></html>`;

const WV: any = WebView;

export default function EngineHost() {
  const ref = useRef<any>(null);
  const [gen, setGen] = useState(0);
  useEffect(() => { setRestart(() => setGen(g => g + 1)); }, []);
  return (
    <WV
      key={gen}
      ref={ref}
      style={{ width: 1, height: 1, position: 'absolute', opacity: 0 }}
      originWhitelist={['*']}
      javaScriptEnabled
      source={{ html: HTML, baseUrl: 'https://localhost/' }}
      onMessage={(e: any) => {
        const d = e.nativeEvent.data;
        if (d === 'ENGINE_READY') setTransport(cmd => ref.current?.injectJavaScript(`window.sf(${JSON.stringify(cmd)});true;`));
        else if (d === 'ENGINE_FAIL') setEngineFailed();
        else onEngineLine(d);
      }}
    />
  );
}
