# 13 Inside a pretrained LLM

Inspect a small pretrained base model with Hugging Face Transformers. Walk its configuration, named modules, tokens and output logits alongside v1.

## What to check

Align learned positions with a rotary example, LayerNorm with RMSNorm, MLP with gated MLP and multi-head with grouped-query attention where present.

## What to keep

Annotated model diagram, parameter and memory comparison

# 14 Local and hosted LLMs

Compare a base checkpoint, its instruction-tuned variant and a larger hosted LLM. Use the correct chat template for each chat model. Try Bedrock Converse.

## What to check

Compare the same task on format, factual support, delay and usage. Inspect a malformed prompt.

## What to keep

Local and managed generation adapters plus recorded responses

## AWS lab · The first Bedrock request

Select a messages-capable model for the chosen [region](https://docs.aws.amazon.com/bedrock/latest/userguide/models-regions.html). Check [model access and prerequisites](https://docs.aws.amazon.com/bedrock/latest/userguide/model-access.html) and current pricing before the call. Keep model identifiers and inference profiles configurable. The first request should fit on one screen.

```python
# Illustrative live exercise. Requires a configured identity and a supported model.
import os
import boto3

runtime = boto3.client("bedrock-runtime", region_name=os.environ["AWS_REGION"])
response = runtime.converse(
    modelId=os.environ["BEDROCK_MODEL_ID"],
    messages=[{"role": "user", "content": [{"text":
        "Write one short title using only these facts. M17, red mug, 300 ml."
    }]}],
    inferenceConfig={"maxTokens": 64},
)
text = "".join(part.get("text", "") for part in response["output"]["message"]["content"])
print(text, response["stopReason"], response["usage"])
```

Inspect the [Converse response fields](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_Converse.html). Show how a length stop differs from a complete answer. Compare against the local model using the same product facts and task. Measure client time and token usage. Extend with ConverseStream on a supported model and measure first text separately. Start streaming with the direct client. Validate any end-to-end streaming integration separately in 34.

# 15 Encoder transfer learning

Revisit the encoder. Pool valid embeddings and classify product type. Compare a frozen head, unfreezing one block and full adjustment on a small model.

## What to check

Confusion matrix, class imbalance, trainable weight counts, per-class recall and errors on rare products

## What to keep

Text classifier and embedding baseline

# 16 Encoder–decoder models

Build a small encoder–decoder using the earlier attention code for attribute-to-title generation. Use teacher forcing and shifted target tokens.

## What to check

Rectangular cross-attention and triangular target mask. Shuffle source records and measure the effect.

## What to keep

Working sequence-to-sequence example and mask tests

# 17 Instruction tuning

Prepare instruction/response pairs, run a prompt-only baseline and supervise only response tokens on a small model

## What to check

Highlight targets with loss enabled. Check schema validity separately from supported claims on held-out cases.

## What to keep

Supervised fine-tuning run and answer rubric

# 18 LoRA and QLoRA

Use low-rank adaptation (LoRA) on the same task. Compare with full tuning. Offer QLoRA on a compatible device or inspect a supplied run.

## What to check

Show the low-rank update, trainable fraction, peak memory and change after adapter reload.

## What to keep

Adapter, base revision and comparative report

# 19 Vision Transformers

Turn small images into patches and positions, implement a tiny vision Transformer, then transfer a pretrained visual encoder to the same task

## What to check

Patch grid, embeddings, errors by viewpoint and performance on unseen product identities

## What to keep

Image encoder, label mapping and visual test set

# 20 Image–text retrieval

Pair images and text. Compare a pretrained contrastive model with a small trained projection over cached features.

## What to check

Image–text similarity matrix, nearest neighbours and recall at k versus shuffled pairs

## What to keep

Searchable visual catalogue

# 21 Vision-language models

Map frozen visual features into prefix embeddings for a small frozen decoder. Train the projection on short captions. Compare with a pretrained VLM.

## What to check

Trace prefix length and loss mask. Swap photos while fixing the prompt. Check colour and object predictions, including blank-image controls.

## What to keep

Basic generative VLM, image-dependence report and failure gallery

# 22 Vector search

Implement keyword retrieval, exact vector search and a small FAISS index. Test chunking, item filters and document revisions.

## What to check

Ranked results with passage IDs, Hit@3 on answerable questions and near misses between similar products

## What to keep

Versioned index and retrieval tests

# 23 Retrieval-augmented generation

Add retrieval-augmented generation (RAG), evidence IDs and abstention. Compare with Bedrock Knowledge Bases on the same questions.

## What to check

Show retrieved text, claims and sources together. Replace retrieval with the gold passage to isolate errors.

## What to keep

Grounded assistant and evaluation set

## AWS lab · Does managed retrieval fix a wrong answer?

Index a tiny collection of product sheets or use a pre-recorded index. Compare the local retriever with [Retrieve](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_Retrieve.html) before adding generation. Inspect returned passages, version metadata and relevance for M17 and its 500 ml distractor. Pass those passages to the same generator so the retriever is the main change. Then try [RetrieveAndGenerate](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_RetrieveAndGenerate.html) as an end-to-end alternative. Track citation support and abstention. Itemise embedding, storage, retrieval and model costs. Include the backing vector store in cleanup.

# 24 Tool calling

Add a bounded tool loop for a read-only catalogue lookup. Validate arguments and stop on missing IDs, conflicting evidence or a call limit.

## What to check

Draw tool requests, results and termination. Test invalid output and instructions embedded in retrieved text.

## What to keep

End-to-end local prototype with per-request traces

## AWS lab · Can a model request a tool safely?

Provide one read-only lookup and a small set of synthetic records. For a model supporting [tool use](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use.html), inspect the tool request, validate its name and SKU against the application rules, execute locally and send the result back. Deliberately withhold the SKU. The application should request clarification or stop. Evaluate a timeout and a duplicate request. Optionally add [Bedrock Guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html) to compare policy filtering with the separate factuality check. Save a redacted event sequence.
