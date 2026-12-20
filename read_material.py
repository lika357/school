import io
import json
import re
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path


PAGE_LIMIT = 25
WORD_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
STRICT_WORD_NS = "{http://purl.oclc.org/ooxml/wordprocessingml/main}"


class MaterialError(Exception):
    pass


def read_pdf(data):
    sys.path.insert(0, str(Path(__file__).with_name(".material-deps")))
    try:
        from pypdf import PdfReader
    except ImportError as error:
        raise MaterialError("На сервере не установлен модуль чтения PDF.") from error

    reader = PdfReader(io.BytesIO(data))
    if reader.is_encrypted:
        raise MaterialError("PDF защищён паролем. Загрузите копию без пароля.")
    count = len(reader.pages)
    if count > PAGE_LIMIT:
        raise MaterialError(f"В PDF больше {PAGE_LIMIT} страниц. Загрузите только страницы с нужным заданием.")
    return "\n\n".join(page.extract_text() or "" for page in reader.pages)


def read_word(data):
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        info = archive.getinfo("word/document.xml")
        if info.file_size > 2_000_000:
            raise MaterialError("Текст Word слишком большой. Загрузите нужный фрагмент.")
        xml = archive.read(info).decode("utf-8-sig")
    if "<!DOCTYPE" in xml or "<!ENTITY" in xml:
        raise MaterialError("Не удалось прочитать структуру Word. Сохраните документ заново в DOCX.")

    root = ET.fromstring(xml)
    namespace = next((ns for ns in (WORD_NS, STRICT_WORD_NS) if root.tag == ns + "document"), None)
    if not namespace:
        raise MaterialError("В файле нет основного текста Word.")
    run_text = {namespace + "t": None, namespace + "tab": "\t", namespace + "br": "\n",
                namespace + "cr": "\n"}
    return "\n".join(
        "".join(node.text or "" if run_text[node.tag] is None else run_text[node.tag]
                for node in paragraph.iter() if node.tag in run_text)
        for paragraph in root.iter(namespace + "p")
    )


def read_text(data):
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):
        text = data.decode("utf-16")
    else:
        try:
            text = data.decode("utf-8-sig")
        except UnicodeDecodeError:
            text = data.decode("cp1251")
    if re.search(r"[\x00-\x08\x0b\x0e-\x1f]", text):
        raise MaterialError("Этот файл не похож на TXT. Сохраните материал как обычный текст.")
    return text


def main():
    name = sys.argv[1]
    limit = int(sys.argv[2])
    try:
        data = sys.stdin.buffer.read()
        if name == "pdf" and b"%PDF-" not in data[:1024]:
            raise MaterialError("Этот файл не похож на PDF. Проверьте формат документа.")
        extract = {"pdf": read_pdf, "docx": read_word, "txt": read_text}[name]
        text = extract(data)
        text = "\n".join(line.strip() for line in text.splitlines())
        text = re.sub(r"\n{3,}", "\n\n", text).strip()
        if not any(char.isalnum() for char in text):
            raise MaterialError(
                "В PDF нет читаемого текста. Для скана загрузите текст после распознавания."
                if name == "pdf" else "В документе нет читаемого текста."
            )
        # Match the character limit of the JavaScript textarea, including emoji and other surrogate pairs.
        encoded = text.encode("utf-16-le")
        excerpt = encoded[:limit * 2].decode("utf-16-le", errors="ignore")
        result = {"text": excerpt, "truncated": len(encoded) > limit * 2}
    except MaterialError as error:
        result = {"error": str(error)}
    except Exception:
        result = {"error": "Не удалось прочитать файл. Проверьте формат или сохраните документ заново."}
    print(json.dumps(result, ensure_ascii=True))


if __name__ == "__main__":
    main()
