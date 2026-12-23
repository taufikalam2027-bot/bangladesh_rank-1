// Server-side proxy for the user's original apartment GLB.
// Fetching Hugging Face on the server follows its signed CDN redirect,
// while the browser receives the binary from this same Vercel origin.
export default async function handler(req, res) {
  const assetUrl = "https://huggingface.co/tabibur/bangladesh-rank-one-assets/resolve/main/apartment%20building%203d%20model.glb";
  try {
    const upstream = await fetch(assetUrl, { redirect: "follow" });
    if (!upstream.ok) {
      res.status(upstream.status).json({ error: "Apartment asset fetch failed", upstreamStatus: upstream.status });
      return;
    }
    const bytes = Buffer.from(await upstream.arrayBuffer());
    if (bytes.length < 20 || bytes.toString("ascii", 0, 4) !== "glTF") {
      res.status(502).json({ error: "The asset host did not return a valid GLB file" });
      return;
    }
    res.setHeader("Content-Type", "model/gltf-binary");
    res.setHeader("Content-Length", String(bytes.length));
    res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
    res.status(200).send(bytes);
  } catch (error) {
    console.error("Apartment GLB proxy error:", error);
    res.status(502).json({ error: "Unable to retrieve apartment GLB" });
  }
}
