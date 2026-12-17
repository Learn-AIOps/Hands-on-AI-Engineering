# 25 Model profiling

Separate preprocessing, model execution, generation and post-processing. Benchmark CPU threads and accelerator runs with fixed inputs.

## What to check

Operator timeline, warm and cold latency distributions, host RAM versus device memory

## What to keep

Raw timings, workload and profiler trace

# 26 INT8 quantisation

Write a small symmetric INT8 quantiser, dequantise and measure error. Compare dynamic INT8 and a calibrated static path on a supported classifier.

## What to check

Quantisation bins, outliers, clipping, class flips and model bytes. Keep calibration separate from test data.

## What to keep

Quantisation notebook and candidate report

# 27 Low-bit LLM inference

Compare floating-point and supported 8-bit or 4-bit LLM inference. Examine weight-only storage and memory overhead.

## What to check

Memory waterfall for weights, activations, cache and temporary allocations. Compare supported answers and generation rate.

## What to keep

Laptop fit report with actual backend and dtype

# 28 Distillation and pruning

Compare a small student trained on labels with one distilled from a teacher. Apply structured pruning in a separate example.

## What to check

Size, latency and quality chart. Distinguish zero weights from reduced execution time.

## What to keep

Compression decision and preserved baseline

# 29 ONNX runtime

Export the classifier to ONNX and run it with ONNX Runtime. Optionally compare compiled PyTorch on the same inputs.

## What to check

Graph before and after export, numerical parity at different lengths and padding, timing after warm-up

## What to keep

Tested runtime candidate

# 30 KV caching

Implement a simple key/value cache for the v1 decoder. Compare cached versus full-prefix decoding before exploring a pretrained model's cache.

## What to check

Cache growth with context, first-token versus subsequent-token delay and matching greedy outputs

## What to keep

Cached generator, equivalence tests and memory formula

# 31 Batching and streaming

Compare streaming, batching and bounded concurrency for fixed prompt and output lengths. Replay a CPU and GPU run.

## What to check

Latency/throughput curves, time to first token, tokens per second, p95 and failures

## What to keep

Recommended interactive and offline configurations

# 32 Serving with FastAPI

Expose the selected model and the assistant through a small FastAPI service. Add validation, health, model information, request IDs, streaming where supported and a Docker build.

## What to check

Request trace from client to model. Check invalid payloads, model reload and container parity.

## What to keep

Local service, thin demo client and repeatable load test
