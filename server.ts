import { file } from "bun";

Bun.serve({
  port: 3000,
  idleTimeout: 0,
  routes: {
    "/": (req) => {
      return new Response(file("index.html"), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    },
    "/another": async () => {
      return new Response(file("another.html"), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    },
    "/sse": () => {
      console.log("SSE connection established");

      const enc = new TextEncoder();

      let interval;

      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(enc.encode("data: connected\n\n"));

          interval = setInterval(() => {
            const data = `data: ${new Date().toISOString()}\n\n`;
            controller.enqueue(enc.encode(data));
          }, 1000);
        },
        cancel() {
          console.log("SSE connection closed");
          clearInterval(interval);
        },
      });

      return new Response(stream, {
        status: 200,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "text/event-stream;charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        },
      });
    },
  },
});

console.log("http://localhost:3000");
