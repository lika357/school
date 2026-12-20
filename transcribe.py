"""Read 16 kHz, 16-bit mono PCM from stdin and return recognized Russian text."""
import json
import sys
from vosk import KaldiRecognizer, Model, SetLogLevel

SetLogLevel(-1)
model = Model(sys.argv[1])
recognizer = KaldiRecognizer(model, 16000)
parts = []
while audio := sys.stdin.buffer.read(8000):
    if recognizer.AcceptWaveform(audio):
        parts.append(json.loads(recognizer.Result()).get("text", ""))
parts.append(json.loads(recognizer.FinalResult()).get("text", ""))
print(json.dumps({"text": " ".join(part for part in parts if part).strip()}))
