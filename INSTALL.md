# Installation guide (Ubuntu 26.04 LTS)

This project has two parts:
1. A static frontend (plain HTML/JS, no build step) — [index.html](index.html) + [src/](src/)
2. A local LLM server exposing an OpenAI-compatible `/v1/chat/completions` API on `http://localhost:8080`

> **Note:** the original [README.md](README.md) uses `mlx_lm.server`, which only runs on Apple Silicon Macs (MLX is Apple's framework). On Ubuntu, use `llama-cpp-python`'s server instead — it exposes the same API shape on the same port, so no frontend code changes are needed.

## 1. Prerequisites

### select the python version
```bash
pyenv local 3.12
```


```bash
sudo apt update
sudo apt install -y git python3.12 python3.12-venv build-essential cmake curl
```

- `build-essential` + `cmake` are needed to compile `llama-cpp-python`'s C++ backend.
- If you have an NVIDIA GPU and want acceleration, install the CUDA toolkit first (`sudo apt install -y nvidia-cuda-toolkit`) — otherwise the server will run on CPU, which is slower but works.

## 2. Clone the repository

```bash
git clone git@github.com:laurentgrenier/myself-project.git
cd myself-project
```

## 3. Set up the Python environment (LLM server)

```bash
python3.12 -m venv pyenv
source pyenv/bin/activate
pip install --upgrade pip

# CPU-only (simplest):
pip install 'llama-cpp-python[server]'

# OR, with NVIDIA GPU acceleration instead of the line above:
CMAKE_ARGS="-DGGML_CUDA=on" pip install 'llama-cpp-python[server]' --force-reinstall --no-cache-dir
```

## 4. Download a chat model (GGUF format)

`mlx_lm` models (like the `Qwen3.5-9B-MLX-4bit` folder in [models/](models)) don't work here — you need a **GGUF** version instead.

```bash
pip install huggingface_hub
mkdir -p models
hf auth login --token # see .secret
hf download Qwen/Qwen3.5-9B --local-dir models/Qwen3.5-9B
```

Feel free to substitute any other GGUF chat model you prefer — just point `--model` in the next step at the downloaded file.

## 5. Start the LLM server

```bash
python -m llama_cpp.server \
  --model models/Qwen3.5-9B-Q4_K_M.gguf \
  --host 0.0.0.0 \
  --port 8080
```

Leave this running in its own terminal. Verify it's up:

```bash
curl http://localhost:8080/v1/models
```

### stop  the server
```bash

sleep 1; curl -s -m 2 http://localhost:8080/v1/models || echo "port 8080 is free"
```

## 6. Update the frontend config

Open [src/config.js](src/config.js) and update `LLM_MODEL` to match what you loaded (the exact string only matters if you run multiple models behind the same server — otherwise it can be left as-is):

```js
export const LLM_URL    = 'http://localhost:8080/v1/chat/completions'; // already correct
export const LLM_MODEL  = 'qwen2.5-7b-instruct'; // match your model name
```

## 7. Serve the frontend

Browsers block `fetch`/ES modules from `file://` pages, so serve the folder over HTTP (in a second terminal, from the project root):

```bash
python3 -m http.server 5500
```

## 8. Open the app

Visit **http://localhost:5500** in your browser. You should see the "Cloud & Tom" characters; typing a message should get a reply from the local LLM server.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Blank page / console CORS or module errors | You opened `index.html` directly via `file://` — use step 7's HTTP server instead. |
| Chat requests fail / network error | LLM server (step 5) isn't running, or isn't on port 8080. |
| Very slow replies | Running on CPU — expected for 7B+ models; consider a smaller quantized model or GPU acceleration. |
