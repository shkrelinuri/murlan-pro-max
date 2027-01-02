// The same server on Cloudflare. One durable object holds the tables in memory and the accounts in its own SQLite.
import { DurableObject } from "cloudflare:workers";
import Hall from "./hall.js";

export class Murlan extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const { sql } = ctx.storage;
    this.hall = Hall.create({ all: (text, ...values) => sql.exec(text, ...values).toArray(), run: (text, ...values) => { sql.exec(text, ...values); } });
  }

  // The clock only runs while someone is playing.
  wake() {
    if (this.beat) return;
    let beats = 0;
    this.beat = setInterval(() => {
      this.hall.tick();
      if (++beats % 150 === 0) this.hall.sweep();
      if (this.hall.quiet()) { clearInterval(this.beat); this.beat = null; }
    }, 200);
  }

  async fetch(request) {
    if (request.headers.get("upgrade") === "websocket") {
      const [page, socket] = Object.values(new WebSocketPair());
      socket.accept();
      const link = this.hall.connect((text) => { try { socket.send(text); } catch { /* it has just closed */ } }, (code) => { try { socket.close(code); } catch { /* closed already */ } link.gone(); });
      socket.addEventListener("message", ({ data }) => { if (typeof data === "string" && data.length <= 8192) link.hear(data); });
      socket.addEventListener("close", ({ code }) => { try { socket.close(code === 1005 || code === 1006 ? 1000 : code); } catch { /* closed already */ } link.gone(); });
      socket.addEventListener("error", link.gone);
      this.wake();
      return new Response(null, { status: 101, webSocket: page });
    }
    if (Number(request.headers.get("content-length")) > Hall.LONGEST) return new Response(null, { status: 413 });
    const { status, headers, body } = await this.hall.ask({ method: request.method, path: new URL(request.url).pathname, text: await request.text(), authorization: request.headers.get("authorization"), ip: request.headers.get("cf-connecting-ip") || "" });
    return new Response(body, { status, headers });
  }
}

export default { fetch: (request, env) => env.MURLAN.get(env.MURLAN.idFromName("murlan"), { locationHint: "eeur" }).fetch(request) };
