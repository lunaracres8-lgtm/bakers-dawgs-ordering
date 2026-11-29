import { KokoroTTS } from "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm";

const model = KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  device: "wasm",
  dtype: "q8",
}).catch(() => null);

self.onmessage = async ({ data: { text } }) => {
  try {
    const engine = await model;
    const { audio, sampling_rate } = await engine.generate(text, {
      voice: "af_heart",
      speed: 0.94,
    });
    self.postMessage({ audio, samplingRate: sampling_rate }, [audio.buffer]);
  } catch {
    self.postMessage({ failed: true });
  }
};
