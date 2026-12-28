// 마이크 소리를 화면과 따로 도는 오디오 스레드에서 모아 보낸다. 화면이 바빠도 녹음이 끊기지 않는다
registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(1024); this.n = 0; }
  process([input]) {
    const x = input[0]; if (!x) return true;
    this.buf.set(x, this.n); this.n += x.length;
    if (this.n >= 1024) { this.port.postMessage(this.buf); this.buf = new Float32Array(1024); this.n = 0; }
    return true;
  }
});
