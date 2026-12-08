// Node.js core modules: path, os, fs, events, Buffer and streams.
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { EventEmitter } from 'node:events';
import { Readable, Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const sample=path.join(here,'sample.txt');
fs.writeFileSync(sample,'C.Campus Node.js core module demonstration\n');
console.log('Path basename:',path.basename(sample));
console.log('Operating system:',os.platform(),os.arch(),'CPU cores:',os.cpus().length);
console.log('File contents:',fs.readFileSync(sample,'utf8'));
const buffer=Buffer.from('C.Campus');console.log('Buffer:',buffer,'decoded:',buffer.toString());
const bus=new EventEmitter();bus.on('campus-event',message=>console.log('EventEmitter:',message));bus.emit('campus-event','A student joined C.Campus');
const readable=Readable.from(['Readable ','stream ','example']);
const writable=new Writable({write(chunk,_encoding,callback){process.stdout.write(chunk);callback();}});
readable.pipe(writable);
