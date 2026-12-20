import array
import base64
import json
import re
import sys
import xml.sax.saxutils as xml

import torch


RATE = 24000
VOICES = {"pik": "aidar", "lea": "xenia", "mir": "eugene"}


def pronounce(text):
    text = re.sub(r"мрр+", "мур", text, flags=re.IGNORECASE)
    text = re.sub(r"(?<!\w)([1-9])\s*/\s*([2-9])(?!\w)", r"\1 из \2", text)
    return text.replace("…", ".")


def main():
    model_path, encoder_path = sys.argv[1:3]
    sys.path.insert(0, encoder_path)
    import lameenc

    torch.set_num_threads(3)
    model = torch.package.PackageImporter(model_path).load_pickle("tts_models", "model")
    lines = json.load(sys.stdin)
    clips = []
    with torch.inference_mode():
        for line in lines:
            actor, text, emotion = line["speaker"], line["text"], line["emotion"]
            lively = emotion in {"surprised", "joyful", "confident"}
            pitch = "high" if actor == "pik" or emotion in {"surprised", "joyful"} else "medium"
            tempo = "fast" if actor == "pik" and lively else "medium"
            markup = f'<speak><prosody rate="{tempo}" pitch="{pitch}">{xml.escape(pronounce(text))}</prosody></speak>'
            signal = model.apply_tts(ssml_text=markup, speaker=VOICES[actor], sample_rate=RATE).cpu().float()
            active = torch.where(signal.abs() > 0.006)[0]
            if not active.numel():
                raise ValueError("Empty recording")
            signal = signal[max(0, active[0].item() - 1150):min(len(signal), active[-1].item() + 1800)]
            signal = signal * min(3.0, 0.82 / max(signal.abs().max().item(), 0.01))
            encoder = lameenc.Encoder()
            encoder.set_bit_rate(56)
            encoder.set_in_sample_rate(RATE)
            encoder.set_channels(1)
            encoder.set_quality(3)
            pcm = array.array("h", (signal * 32767).clamp(-32767, 32767).short().tolist()).tobytes()
            audio = encoder.encode(pcm) + encoder.flush()
            clips.append({"speaker": actor, "text": text, "mime": "audio/mpeg",
                          "base64": base64.b64encode(audio).decode("ascii")})
    print(json.dumps(clips, ensure_ascii=True))


if __name__ == "__main__":
    main()
