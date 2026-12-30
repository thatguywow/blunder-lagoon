// server.js answers requests here without a network: the page hands them over as messages.
let handle = null;
export default { createServer: (f) => { handle = f; return { listen: (port, host, ready) => { setTimeout(ready); }, on() {} }; } };

// write gets every piece of the answer, end the status and the whole of it. Returns a function that hangs up.
export function request({ url, method = 'POST', body = '' }, { write, end } = {}) {
  let code = 200, text = ''; const closing = [];
  const req = { url, method, headers: { host: 'localhost:8064', 'content-type': 'application/json' }, setEncoding() {}, async* [Symbol.asyncIterator]() { if (body) yield body; } };
  const res = {
    headersSent: false,
    writeHead(status) { code = status; res.headersSent = true; },
    write(s) { text += write ? '' : s; write?.(s); },
    end(s = '') { text += s; end?.(code, text); },
    on(name, f) { if (name === 'close') closing.push(f); },
  };
  handle(req, res);
  return () => closing.forEach((f) => f());
}
