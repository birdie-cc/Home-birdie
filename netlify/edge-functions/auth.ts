export default async (request: Request, context: any) => {
  const url = new URL(request.url);
  const password = Netlify.env.get("HOME_PASSWORD");
  const secret = Netlify.env.get("SESSION_SECRET");
  if (!password || !secret) return new Response("Site configuration incomplete.", { status: 503 });

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign","verify"]);
  const sign = async (value:string) => {
    const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
    return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  };
  const verify = async (value:string, sig:string) => {
    try { return await crypto.subtle.verify("HMAC", key, Uint8Array.from(atob(sig.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)), enc.encode(value)); } catch { return false; }
  };

  if (url.pathname === "/gate" && request.method === "POST") {
    const form = await request.formData();
    const supplied = String(form.get("password") || "");
    if (supplied !== password) return Response.redirect(new URL("/?wrong=1", request.url), 303);
    const expires = Math.floor(Date.now()/1000) + 60*60*24*30;
    const payload = String(expires);
    const token = payload + "." + await sign(payload);
    return new Response(null,{status:303,headers:{
      "Location":"/?welcome=1",
      "Set-Cookie":"home_session="+token+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=2592000"
    }});
  }

  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\\s*)home_session=([^;]+)/);
  let authenticated = false;
  if (match) {
    const [expires,sig] = decodeURIComponent(match[1]).split(".");
    authenticated = !!expires && Number(expires) > Math.floor(Date.now()/1000) && await verify(expires,sig || "");
  }

  // Only the password screen and its stylesheet are public. The content-bearing app.js is protected.
  if (url.pathname === "/" || url.pathname === "/index.html" || url.pathname === "/styles.css") return context.next();
  if (url.pathname === "/app.js" && authenticated) return context.next();
  if (url.pathname === "/favicon.ico") return new Response(null,{status:204});
  return Response.redirect(new URL("/", request.url), 302);
};
