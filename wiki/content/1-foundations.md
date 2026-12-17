# 01 Transformer architectures

How does a Transformer decide which words to pay attention to? Explore the three main architectures and see how each one handles the same sequence of tokens.

::architecture::

## Three ways to process text

Imagine you’re building a product catalogue. You have a description, `red mug holds 300 ml`. Depending on the task, you might want to classify the item, continue the sentence or turn the description into a short title.

### Encoder-only

An encoder reads the whole input. The representation of “mug” can use “red” on its left and “holds” on its right. Pool the token representations and train a classifier to predict a category such as **drinkware**. You'll build this classifier in [tutorial 15](#/15).

### Decoder-only

A causal decoder predicts what comes next. At the position “mug” it can read “red” and “mug”. The next token, “holds”, must stay hidden at this position during training. A causal mask lets us train on the whole sequence at once without giving away future answers. This is the architecture for [your first SLM](#/09).

### Encoder–decoder

An encoder reads the source description. A decoder writes the title one token at a time. The decoder uses **cross-attention** to read the encoder's representations while retaining causal attention over the title so far. If the title starts with “Red”, the next word might be “mug”. You'll connect both parts in [tutorial 16](#/16).

## Attention masks

An attention mask controls which positions a token may read. The pattern of allowed connections is separate from the weights a model learns to assign to those connections.

Suppose all allowed attention scores are equal. The value vectors are just the numbers 2, 4 and 12. What changes at “mug” if you replace the last value with 120?

::mask::

> [!TIP]
> For the second position, the encoder averages all three values. The causal decoder averages only the first two. Masking before softmax makes the weights over allowed positions sum to one.

## Try it in PyTorch

Use a Python environment with PyTorch installed. Start with a grid where every row is a query and every column is a key. Here, True means the connection is allowed.

```python
import torch

scores = torch.zeros(3, 3)
allowed = torch.ones(3, 3, dtype=torch.bool).tril()
masked = scores.masked_fill(~allowed, float("-inf"))
weights = masked.softmax(dim=-1)

for last in (12., 120.):
    values = torch.tensor([2., 4., last])
    print((weights @ values)[1].item())
```

Both lines should print `3.0`. Remove `.tril()` and run again. Now expect `6.0` and `42.0`. Finally, change one of the allowed scores. Which weights change? In [self-attention](#/07) you’ll calculate those scores from queries and keys.

## Check your understanding

::quiz::

Before continuing, draw the allowed connections for four tokens. Count the entries in the full and causal masks. You should find 16 and 10. For cross-attention, draw two output queries reading four input keys. Notice that the grid is rectangular.

# 02 Hardware and tensors

Inspect the machine, tensor shapes, dtype, device, gradient and a single optimiser update. Time a small matrix multiplication.

## What to check

Memory estimate versus observed usage, CPU threads, device transfer and compute time. Explain shared and dedicated memory.

## What to keep

`device_report.json`, timer utility

## AWS lab · Could I rent a better machine?

1. Compare the hardware report with two example machine configurations. Estimate weight bytes, an allowance for training state and an experiment duration. Record what remains unknown.
2. Identify the AWS account, region, temporary identity, job role, S3 input/output locations and resource quotas. Review an example job specification before creating resources.
3. Price one short CPU run and one accelerator run using dated, region-specific rates. Explain the utilisation each would need to justify the cost. Do this first exercise on paper.
4. Save the estimate, time limit, resource owner and cleanup plan. Compare actual elapsed time in C2.

# 03 Bigram language models

Turn short catalogue titles into character transitions, count bigrams, smooth probabilities and sample with a fixed seed

## What to check

Transition heat map, manual probability calculation, rows summing to one, odd generated strings

## What to keep

First text generator and baseline loss

# 04 Tokenisation

Compare character, word and subword encodings. Hand-merge frequent pairs, then fit a small tokenizer on training data.

## What to check

Follow `M17`, `300 ml` and unseen text through IDs and decoding. Measure sequence length and verify round-trip behaviour.

## What to keep

Tokenizer, vocabulary, special tokens and revision

# 05 Training data and loss

Build shifted windows, padding and loss masking. Flatten logits and targets for cross-entropy. Fit an embedding-based neural bigram.

## What to check

Align each input with the following target. Show per-token losses and prove ignored padding contributes nothing.

## What to keep

Data loader, loss tests and neural baseline

# 06 Embeddings and positions

Implement token and learned positional embeddings. Trace a batch from IDs to vectors.

## What to check

Inspect shape changes and swap word order. Explain why the same token can have different position information.

## What to keep

Input embedding module

# 07 Self-attention

Compute queries, keys and values by hand, then implement scaled dot-product attention from tensor operations

## What to check

Draw the score matrix before and after scaling and masking. Compare with a library reference with dropout off.

## What to keep

Tested single attention head

# 08 Multi-head attention

Reshape into multiple heads, apply the causal mask, concatenate, project and add a pre-norm residual block with an MLP

## What to check

Annotate every shape. Test head divisibility, future leakage and the residual identity with branch outputs zeroed.

## What to keep

Reusable decoder block

# 09 Your first SLM

Stack blocks, add final normalisation and vocabulary projection. Overfit one tiny batch and generate from random initialisation and after training.

## What to check

Plot the loss on eight examples. Inspect the top five next tokens and sample a continuation. Explain why memorisation is useful here.

## What to keep

First working Transformer SLM and generation function

# 10 Training and checkpoints

Train on the actual split, log validation loss, clip gradients, checkpoint optimiser and random state, interrupt and resume

## What to check

Plot training and validation curves. Compare the next update after restoration on a deterministic CPU fixture.

## What to keep

Resumable run directory and best validation checkpoint

## AWS lab · Can my training job move?

1. Refactor the notebook to call a single script taking input, output, seed, step budget and device settings. Verify one CPU update locally. Keep filesystem paths in configuration.
2. Package the same code for a trainer, upload only the training and validation data and pin the container version. For a custom container use ECR for the image and S3 for data and weights. Map the trainer's input channel and write the final bundle to [the SageMaker model output directory](https://docs.aws.amazon.com/sagemaker/latest/dg/your-algorithms-training-algo-output.html). Save resumable training state separately from the portable inference bundle.
3. Run a bounded job. Plot loss against useful tokens, compare training time with provisioning and data transfer, and collect the output URI and job status. A small CPU job is enough to teach this.
4. Download the bundle. Verify its checksum, restore on the laptop and compare predictions from the same saved weights on a fixed prompt. Compare independently trained runs by metrics rather than requiring identical bytes.
5. Confirm the job has ended and reconcile all retained storage and logs. Use only the local bundle in 12. If offline, read a recorded job description, match the paths and restore the supplied output.

# 11 Text generation

Compare greedy, temperature, top-k and nucleus sampling under fixed prompts. Then vary depth in a separate training experiment.

## What to check

Probability bars, repetition, validation loss versus tokens seen, elapsed time and memory. Separate decoding from learning.

## What to keep

Generation comparison and architecture report

# 12 Packaging your model

Package the tokenizer, configuration, weights, evaluation script, model card and command-line interface. Reload in a fresh process.

## What to check

Match a reference logit slice within tolerance, run a reserved test once and show one clear limitation.

## What to keep

Versioned SLM v1, reusable inference interface and release record
