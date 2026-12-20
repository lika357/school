class MirrorPCM extends AudioWorkletProcessor {
  constructor() {
    super();
    this.block = new Float32Array(4096);
    this.used = 0;
    this.port.onmessage = ({ data }) => {
      if (data === 'stop') {
        this.stopped = true;
        this.send();
        this.port.postMessage('done');
      }
    };
  }
  send() {
    if (!this.used) return;
    const frame = this.block.slice(0, this.used);
    this.port.postMessage(frame, [frame.buffer]);
    this.used = 0;
  }
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (!channel || this.stopped) return true;
    for (const sample of channel) {
      this.block[this.used++] = sample;
      if (this.used === this.block.length) this.send();
    }
    return true;
  }
}
registerProcessor('mirror-pcm', MirrorPCM);
