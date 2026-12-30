# The assistant's AI model

`model.bin` and `vocab.txt` are [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)
by the Sentence Transformers authors, under the Apache License 2.0 (see `LICENSE`).

Changed from the original by `tools/pack-model.py`: the weights are rounded to 4 bits, and words outside plain
English letters are left out, to make the download smaller.

`known.json` and `known.bin` are this site's own questions and the model's numbers for them. `npm run teach` makes them.
