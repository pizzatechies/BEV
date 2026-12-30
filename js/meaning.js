// A small AI language model (all-MiniLM-L6-v2) that runs in the visitor's browser. It turns a
// sentence into a list of numbers; sentences that mean the same get nearly the same numbers. The
// assistant uses it to find the question in js/asks.js closest to the one typed.
// It runs as a worker, so the page stays smooth, and sends nothing anywhere. The model's files are
// in model/, made by tools/pack-model.py (the model) and tools/teach.js (the known questions).
(function (root) {
  function createModel(buffer, vocabText) {
    const [wordBits, otherBits, group, words, layers, width, inner, heads, longest] = new Uint32Array(buffer, 0, 9);
    const vocab = new Map(vocabText.split('\n').map((word, i) => [word, i]));
    let at = 36;

    const floats = (count) => {
      const list = new Float32Array(buffer, at, count);
      at += count * 4;
      return list;
    };
    // Weights are stored in 4 or 8 bits, in groups that share a scale. `read` unpacks some of them.
    const packed = (count, bits) => {
      const scale = floats(count / group);
      const small = bits === 8 ? new Int8Array(buffer, at, count) : new Uint8Array(buffer, at, count / 2);
      at += small.length;
      return (start, length) => {
        const out = new Float32Array(length);
        for (let i = 0; i < length; i++) {
          const j = start + i;
          const value = bits === 8 ? small[j] : ((small[j >> 1] >> ((j & 1) * 4)) & 15) - 8;
          out[i] = value * scale[(j / group) | 0];
        }
        return out;
      };
    };
    const dense = (from, to) => ({ from, to, weight: packed(from * to, otherBits)(0, from * to), bias: floats(to) });
    const norm = () => ({ weight: floats(width), bias: floats(width) });

    const wordNumbers = packed(words * width, wordBits);
    const places = floats(longest * width);
    const firstNorm = norm();
    const blocks = Array.from({ length: layers }, () => ({
      query: dense(width, width), key: dense(width, width), value: dense(width, width), join: dense(width, width),
      grow: dense(width, inner), shrink: dense(inner, width), norm1: norm(), norm2: norm(),
    }));

    function apply({ from, to, weight, bias }, x) {
      const rows = x.length / from;
      const out = new Float32Array(rows * to);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < to; c++) {
          let a = 0, b = 0, d = 0, e = 0;
          for (let i = r * from, w = c * from, end = i + from; i < end; i += 4, w += 4) {
            a += x[i] * weight[w]; b += x[i + 1] * weight[w + 1]; d += x[i + 2] * weight[w + 2]; e += x[i + 3] * weight[w + 3];
          }
          out[r * to + c] = a + b + d + e + bias[c];
        }
      }
      return out;
    }
    function normalise(x, { weight, bias }) {
      for (let r = 0; r < x.length; r += width) {
        let mean = 0, spread = 0;
        for (let i = 0; i < width; i++) mean += x[r + i] / width;
        for (let i = 0; i < width; i++) spread += (x[r + i] - mean) ** 2 / width;
        const by = 1 / Math.sqrt(spread + 1e-12);
        for (let i = 0; i < width; i++) x[r + i] = (x[r + i] - mean) * by * weight[i] + bias[i];
      }
      return x;
    }
    const add = (x, y) => {
      for (let i = 0; i < x.length; i++) x[i] += y[i];
      return x;
    };
    // GELU, with the usual approximation of the error function.
    function bend(x) {
      for (let i = 0; i < x.length; i++) {
        const z = Math.abs(x[i]) * Math.SQRT1_2;
        const t = 1 / (1 + 0.3275911 * z);
        const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
        x[i] *= 0.5 * (1 + (x[i] < 0 ? -erf : erf));
      }
      return x;
    }
    function attend(x, { query, key, value, join }) {
      const [q, k, v] = [query, key, value].map((part) => apply(part, x));
      const rows = x.length / width;
      const size = width / heads;
      const out = new Float32Array(x.length);
      const share = new Float32Array(rows);
      for (let h = 0; h < width; h += size) {
        for (let r = 0; r < rows; r++) {
          let total = 0;
          for (let s = 0; s < rows; s++) {
            let sum = 0;
            for (let i = h; i < h + size; i++) sum += q[r * width + i] * k[s * width + i];
            total += share[s] = Math.exp(sum / Math.sqrt(size));
          }
          for (let s = 0; s < rows; s++) {
            for (let i = h; i < h + size; i++) out[r * width + i] += (share[s] / total) * v[s * width + i];
          }
        }
      }
      return apply(join, out);
    }

    // Words the model doesn't know are split into the longest pieces it does.
    function pieces(text) {
      const found = [];
      const plain = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");
      for (const word of plain.match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) || []) {
        const parts = [];
        for (let start = 0; start < word.length;) {
          let end = word.length;
          while (end > start && !vocab.has((start ? '##' : '') + word.slice(start, end))) end--;
          if (end === start) {
            parts.splice(0, Infinity, vocab.get('[UNK]'));
            break;
          }
          parts.push(vocab.get((start ? '##' : '') + word.slice(start, end)));
          start = end;
        }
        found.push(...parts);
      }
      return [vocab.get('[CLS]'), ...found.slice(0, longest - 2), vocab.get('[SEP]')];
    }

    return function embed(text) {
      const ids = pieces(text);
      let x = new Float32Array(ids.length * width);
      ids.forEach((id, r) => x.set(wordNumbers(id * width, width), r * width));
      x = normalise(add(x, places.subarray(0, x.length)), firstNorm);
      for (const block of blocks) {
        x = normalise(add(attend(x, block), x), block.norm1);
        x = normalise(add(apply(block.shrink, bend(apply(block.grow, x))), x), block.norm2);
      }
      const sum = new Float32Array(width);
      for (let i = 0; i < x.length; i++) sum[i % width] += x[i];
      const length = Math.hypot(...sum);
      return sum.map((n) => n / length);
    };
  }

  // `known` lists the questions as [topic, question], and `numbers` holds theirs, one after another.
  // Returns how alike each topic is to a question: about 1 for the same question, under 0.4 for no match.
  function createSearch(embed, known, numbers) {
    const width = numbers.length / known.length;
    const lengths = known.map((_, i) => Math.hypot(...numbers.subarray(i * width, (i + 1) * width)));
    return function search(text) {
      const asked = embed(text);
      const scores = {};
      known.forEach(([topic], i) => {
        let sum = 0;
        for (let j = 0; j < width; j++) sum += asked[j] * numbers[i * width + j];
        (scores[topic] ||= []).push(sum / lengths[i]);
      });
      // The closest question decides, and other close ones on the same topic add a little.
      return Object.fromEntries(Object.entries(scores).map(([topic, list]) => {
        const [first, second = 0, third = 0] = list.sort((a, b) => b - a);
        return [topic, (first + 0.25 * second + 0.1 * third) / 1.35];
      }));
    };
  }

  Object.assign(root, { createModel, createSearch });

  if (typeof root.WorkerGlobalScope === 'undefined') return;
  const file = async (name, as) => {
    const response = await fetch(new URL(`../model/${name}`, root.location.href));
    if (!response.ok) throw new Error(`${name}: ${response.status}`);
    return response[as]();
  };
  Promise.all([file('model.bin', 'arrayBuffer'), file('vocab.txt', 'text'), file('known.json', 'json'), file('known.bin', 'arrayBuffer')])
    .then(([model, vocab, known, numbers]) => {
      const search = createSearch(createModel(model, vocab), known, new Int8Array(numbers));
      root.onmessage = ({ data: { id, question } }) => root.postMessage({ id, meant: search(question) });
      root.postMessage({ ready: true });
    })
    .catch(() => root.postMessage({ ready: false }));
})(globalThis);
