// Lab support: Node core modules (path, fs, events), Buffer, Streams, EventEmitter.
import path from "node:path";
import fs from "node:fs";
import {EventEmitter} from "node:events";
import {Readable,Writable} from "node:stream";
import {fileURLToPath} from "node:url";
const here=path.dirname(fileURLToPath(import.meta.url));
const sample=path.join(here,"sample.txt");
fs.writeFileSync(sample,"C.Campus Node.js core module demonstration\\n");
console.log("Path basename:",path.basename(sample));
console.log("File contents:",fs.readFileSync(sample,"utf8"));
const buffer=Buffer.from("C.Campus");
console.log("Buffer:",buffer,"decoded:",buffer.toString());
const bus=new EventEmitter();bus.on("campus-event",message=>console.log("EventEmitter:",message));bus.emit("campus-event","A student joined C.Campus");
const readable=Readable.from(["Readable ","stream ","example"]);
const writable=new Writable({write(chunk,_encoding,callback){process.stdout.write(chunk);callback();}});
readable.pipe(writable);