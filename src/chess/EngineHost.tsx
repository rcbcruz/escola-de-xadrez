/* iOS / Android: o Stockfish roda dentro de uma WebView invisível. */
import React, { useRef } from 'react';
import { WebView } from 'react-native-webview';
import { SF_URL, onEngineLine, setTransport, setEngineFailed } from './engine';

const HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script>
var SF=${JSON.stringify(SF_URL)};
function out(l){window.ReactNativeWebView.postMessage(String(l))}
var eng=null,ok=false,started=false;
function useMain(){if(started)return;started=true;var s=document.createElement('script');s.src=SF;
  s.onload=function(){try{var e=STOCKFISH();e.onmessage=function(l){if(typeof l==='string')out(l)};eng={postMessage:function(c){e.postMessage(c)}};out('ENGINE_READY')}catch(err){out('ENGINE_FAIL')}};
  s.onerror=function(){out('ENGINE_FAIL')};document.body.appendChild(s)}
try{
  var w=new Worker(URL.createObjectURL(new Blob(["importScripts('"+SF+"')"],{type:'text/javascript'})));
  w.onmessage=function(e){var d=String(e.data);if(!ok&&d.indexOf('uciok')>=0){ok=true;eng=w;out('ENGINE_READY')}else if(ok)out(d)};
  w.onerror=function(){if(!ok)useMain()};
  w.postMessage('uci');
  setTimeout(function(){if(!ok){try{w.terminate()}catch(e){}useMain()}},12000);
}catch(e){useMain()}
window.sf=function(c){if(eng)eng.postMessage(c)};
</script></body></html>`;

const WV: any = WebView;

export default function EngineHost() {
  const ref = useRef<any>(null);
  return (
    <WV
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
