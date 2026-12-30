"""Packs all-MiniLM-L6-v2 into model/model.bin and model/vocab.txt for js/meaning.js.

Only needed to change the model itself. To teach the assistant new questions, run `npm run teach`.
Usage: python3 tools/pack-model.py <folder with model.safetensors and vocab.txt> <bits for words> <bits for the rest> [out folder]
Source: https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2 (Apache-2.0)
"""
import json, struct, sys
from pathlib import Path
import numpy as np

source, word_bits, bits, out = Path(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), Path(sys.argv[4] if len(sys.argv) > 4 else 'model')
GROUP = 32  # numbers that share one scale
raw = (source / 'model.safetensors').read_bytes()
size = struct.unpack('<Q', raw[:8])[0]
head = json.loads(raw[8:8 + size])

def tensor(name):
    start, end = head[name]['data_offsets']
    return np.frombuffer(raw[8 + size + start:8 + size + end], '<f4').reshape(head[name]['shape'])

# Numbers, plain Latin words and word pieces: the site is in English.
vocab = (source / 'vocab.txt').read_text(encoding='utf8').split('\n')
keep = [i for i, w in enumerate(vocab) if w in ('[UNK]', '[CLS]', '[SEP]') or (w.isascii() and w.removeprefix('##').isalnum()) or (len(w) == 1 and w.isascii())]

body = bytearray()
def small(a):  # float32
    body.extend(np.ascontiguousarray(a, '<f4').tobytes())
def packed(a, bits):  # 4 or 8 bits each, in groups that share a scale
    top = 2 ** (bits - 1) - 1
    g = a.reshape(-1, GROUP)
    # The scale that loses least: a little below the largest number is often better than exact.
    largest = np.maximum(np.abs(g).max(axis=1, keepdims=True) / top, 1e-9)
    scale, least = largest, np.full((len(g), 1), np.inf)
    for share in np.linspace(0.6, 1.15, 23):
        lost = ((np.clip(np.round(g / (largest * share)), -top, top) * largest * share - g) ** 2).sum(axis=1, keepdims=True)
        scale, least = np.where(lost < least, largest * share, scale), np.minimum(lost, least)
    q = np.clip(np.round(g / scale), -top, top).astype(np.int8).reshape(-1)
    body.extend(scale.astype('<f4').tobytes())
    if bits == 8:
        body.extend(q.tobytes())
    else:
        q = (q + 8).astype(np.uint8)
        body.extend((q[0::2] | (q[1::2] << 4)).tobytes())

LAYERS, WIDTH, INNER, HEADS, LONGEST = 6, 384, 1536, 12, 96
packed(tensor('embeddings.word_embeddings.weight')[keep], word_bits)
small(tensor('embeddings.position_embeddings.weight')[:LONGEST] + tensor('embeddings.token_type_embeddings.weight')[0])
small(tensor('embeddings.LayerNorm.weight')); small(tensor('embeddings.LayerNorm.bias'))
for n in range(LAYERS):
    at = f'encoder.layer.{n}.'
    for part in ('attention.self.query', 'attention.self.key', 'attention.self.value', 'attention.output.dense', 'intermediate.dense', 'output.dense'):
        packed(tensor(at + part + '.weight'), bits); small(tensor(at + part + '.bias'))
    for part in ('attention.output.LayerNorm', 'output.LayerNorm'):
        small(tensor(at + part + '.weight')); small(tensor(at + part + '.bias'))
out.mkdir(parents=True, exist_ok=True)
(out / 'model.bin').write_bytes(struct.pack('<9I', word_bits, bits, GROUP, len(keep), LAYERS, WIDTH, INNER, HEADS, LONGEST) + body)
(out / 'vocab.txt').write_text('\n'.join(vocab[i] for i in keep), encoding='utf8')
print(len(keep), 'words,', len(body) // 1000, 'kB')
