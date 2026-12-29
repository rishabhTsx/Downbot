import {execFileSync} from 'node:child_process'
import ffmpeg from '@ffmpeg-installer/ffmpeg'

execFileSync(ffmpeg.path, [
  '-loglevel','error','-y','-i','visual.mp4','-i','mix.wav',
  '-map','0:v:0','-map','1:a:0','-codec:v','copy','-codec:a','aac',
  '-b:a','256k','-ar','48000','-movflags','+faststart',
  '-metadata','title=Downbot | Your space to think',
  'Downbot.ready.mp4'
], {stdio: 'inherit'})
