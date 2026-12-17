# A01 Memory-efficient training

Which combination of gradient accumulation, mixed precision and activation checkpointing fits a larger model? Show peak memory and convergence at fixed effective batch.

## Starting point

10 training script

# A02 Distributed training

Compare single-device, DDP and FSDP on a shared workload. Explain scaling efficiency with a communication trace.

## Starting point

A01 run

# A03 Modern attention

Implement rotary positions and grouped-query attention in a branch. Compare cache bytes and loss under an equal training budget.

## Starting point

13 model diagram and 30 cache

# A04 Preference learning

Construct preference pairs, try direct preference optimisation and inspect held-out preferences alongside factual errors.

## Starting point

17–18 tuned model

# A05 High-throughput inference

Compare fixed and continuous batching with a compatible serving engine such as vLLM. Defend a concurrency setting.

## Starting point

31 load test

# A06 Hardware-specific optimisation

Use a GPU timeline to select a bottleneck, then measure compilation or kernel changes including startup cost.

## Starting point

25 profile

# A07 Infrastructure as code

Rebuild a disposable environment with Terraform or AWS CDK and demonstrate repeatable cleanup.

## Starting point

33–35 deployment

# A08 Capacity planning

Simulate tenfold demand, cold capacity and queue limits. Report cost under a latency objective.

## Starting point

36 cost report

# A09 Progressive delivery

Simulate a canary, inject a quality failure and compare rollback time with blue-green deployment.

## Starting point

37–38 manifests

# A10 Drift and delayed labels

Separate input drift from changed outcomes. Defend an investigation, data refresh or retraining decision.

## Starting point

39 events

# A11 Operational analytics

Join traces across services and group related alerts into one evidence-backed incident timeline.

## Starting point

39 dashboard

# A12 Recovery and portability

Exercise bounded recovery and port one inference adapter to a second provider. Reuse the same inputs, quality checks and cost worksheet.

## Starting point

40 application
