// Run with: node examples/event-loop-demo.js
console.log('1. synchronous call stack');
setTimeout(() => console.log('4. timer callback queue'), 0);
Promise.resolve().then(() => console.log('3. promise microtask'));
setImmediate(() => console.log('5. setImmediate callback'));
console.log('2. synchronous work continues');
