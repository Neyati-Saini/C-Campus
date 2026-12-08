// CommonJS module format (contrast with the ESM imports used by the API).
const path = require('node:path');
const { EventEmitter } = require('node:events');
const events = new EventEmitter();
events.on('campus:ready', message => console.log(message));
events.emit('campus:ready', `CommonJS path basename: ${path.basename(__filename)}`);
module.exports = { description: 'CommonJS demonstration' };
