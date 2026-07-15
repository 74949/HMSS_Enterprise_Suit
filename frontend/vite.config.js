import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const frontendDir=path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({mode})=>{
  const env=loadEnv(mode,path.resolve(frontendDir,'..'),'');
  const keyPath=env.HMSS_HTTPS_KEY||path.resolve(frontendDir,'../certs/hmss-key.pem');
  const certPath=env.HMSS_HTTPS_CERT||path.resolve(frontendDir,'../certs/hmss-cert.pem');
  const https=fs.existsSync(keyPath)&&fs.existsSync(certPath)?{key:fs.readFileSync(keyPath),cert:fs.readFileSync(certPath)}:undefined;
  return {plugins:[react()],server:{port:5173,host:'0.0.0.0',open:true,https,proxy:{'/api':{target:'http://127.0.0.1:5000',changeOrigin:true,secure:false},'/socket.io':{target:'http://127.0.0.1:5000',ws:true,changeOrigin:true}}}};
});
