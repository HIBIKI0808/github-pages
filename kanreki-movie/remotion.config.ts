import { Config } from '@remotion/cli/config';
Config.setEntryPoint('src/index.ts');
Config.setVideoImageFormat('jpeg');
// この作業環境ではブラウザを自動ダウンロードできないので、入っている Chromium を使う（手元のPCでは不要なら消してOK）
import fs from 'fs';
const LOCAL_SHELL = '/opt/pw-browsers/chromium_headless_shell';
if (fs.existsSync(LOCAL_SHELL)) Config.setBrowserExecutable(LOCAL_SHELL);
// GPU のない環境でも Three.js（WebGL）を描けるように、ソフトウェア描画を使う
Config.setChromiumOpenGlRenderer('swangle');
