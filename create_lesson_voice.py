import array
import base64
import json
import re
import sys
import xml.sax.saxutils as xml

import torch


RATE = 24000
VOICES = {"pik": "aidar", "lea": "xenia", "mir": "eugene"}
ONES = "ноль один два три четыре пять шесть семь восемь девять".split()
TEENS = "десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать".split()
TENS = "двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто".split()
HUNDREDS = "сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот".split()
SCALES = [
    ("тысяча", "тысячи", "тысяч"),
    ("миллион", "миллиона", "миллионов"),
    ("миллиард", "миллиарда", "миллиардов"),
    ("триллион", "триллиона", "триллионов"),
]
UNITS = {
    "м/с²": ("метр", "метра", "метров"),
    "м/с": ("метр", "метра", "метров"),
    "м": ("метр", "метра", "метров"),
    "кг": ("килограмм", "килограмма", "килограммов"),
    "Н": ("ньютон", "ньютона", "ньютонов"),
    "°C": ("градус", "градуса", "градусов"),
    "%": ("процент", "процента", "процентов"),
}
NUMBER = re.compile(r"(\d+)(?:[,.](\d+))?(?:\s*(м/с²|м/с|кг|м|Н|°C|%)(?!\w))?")


def plural(value, forms):
    if 11 <= value % 100 <= 14:
        return forms[2]
    return forms[0] if value % 10 == 1 else forms[1] if 2 <= value % 10 <= 4 else forms[2]


def integer_words(digits):
    value = int(digits)
    if not value:
        return ONES[0]
    if value >= 1000 ** (len(SCALES) + 1):
        return " ".join(ONES[int(digit)] for digit in digits)
    groups = []
    scale = 0
    while value:
        value, group = divmod(value, 1000)
        if group:
            words = []
            hundreds, tail = divmod(group, 100)
            if hundreds:
                words.append(HUNDREDS[hundreds - 1])
            if 10 <= tail < 20:
                words.append(TEENS[tail - 10])
            else:
                tens, ones = divmod(tail, 10)
                if tens:
                    words.append(TENS[tens - 2])
                if ones:
                    words.append({1: "одна", 2: "две"}.get(ones, ONES[ones]) if scale == 1 else ONES[ones])
            if scale:
                words.append(plural(group, SCALES[scale - 1]))
            groups.append(" ".join(words))
        scale += 1
    return " ".join(reversed(groups))


def number_words(match):
    whole, fraction, unit = match.groups()
    words = integer_words(whole)
    if fraction:
        words += " запятая " + " ".join(ONES[int(digit)] for digit in fraction)
    if unit:
        words += " " + (UNITS[unit][1] if fraction else plural(int(whole), UNITS[unit]))
        if unit in {"м/с", "м/с²"}:
            words += " в секунду"
            if unit == "м/с²":
                words += " в квадрате"
    return words


def pronounce(text):
    text = re.sub(r"мрр+", "мур", text, flags=re.IGNORECASE)
    text = re.sub(r"(\d+)\s*/\s*(\d+)", r"\1 делённое на \2", text)
    text = re.sub(r"(\d+)\s*([−–-])\s*(\d+)",
                  lambda match: match[1] + (" минус " if match[2] == "−" else " — ") + match[3], text)
    text = re.sub(r"(?<!\w)[−-](?=\d)", "минус ", text)
    text = NUMBER.sub(number_words, text)
    text = text.translate(str.maketrans({"=": " равно ", ">": " больше ", "<": " меньше ", "+": " плюс ", "×": " умножить на ", "÷": " разделить на "}))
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
