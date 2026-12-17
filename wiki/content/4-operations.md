# 33 Hosting on SageMaker AI

Package v1 with a SageMaker-compatible handler, run a batch workload and a short-lived real-time endpoint

## What to check

Local versus hosted prediction parity, request path and resource lifetime

## What to keep

Hosted-model run, comparison and cleanup log

## AWS lab · Host our own model

- Load the approved tokenizer and checkpoint from 12. Package the handler with the exact model code. Wrap the local API for [SageMaker's inference container contract](https://docs.aws.amazon.com/sagemaker/latest/dg/your-algorithms-inference-code.html). Test readiness on `/ping` and prediction on `/invocations` at port 8080 before uploading.
- Run a fixed file through Batch Transform. Compare input IDs, output count and greedy completions against local results. Expose a temporary real-time endpoint, send a small bounded sample and collect client and service timings.
- Discuss [real-time, batch, asynchronous and serverless inference](https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model-options.html) by changing the workload. Try a queued image task, a nightly catalogue and sporadic requests. Check support for the desired hardware and payload before choosing a mode.
- Save the comparison, remove the temporary endpoint and lab-specific configuration, and check for retained artefacts. Offline learners execute the container contract tests and analyse a recorded invocation.

# 34 Lambda and Bedrock

Build an authenticated HTTP route through API Gateway and Lambda to Bedrock. Reuse the client from 32.

## What to check

Sequence diagram, token usage, latency breakdown and invalid-request path

## What to keep

Managed-model service and contract tests

## AWS lab · Serve a managed LLM to an application

Use the 32 client with a stable `POST /describe` interface. Start with an authenticated API Gateway route, a Lambda handler and the C3 Bedrock adapter. Supply a product ID and a short approved fact set. Keep the backend selection in application configuration. Apply input length, output token, concurrency and timeout limits. Return text, evidence references if supplied, request ID, model alias and usage when available.

Test a correct request, missing item, invalid body, downstream timeout and a simulated throttling event. Record which failures reached the billable backend. Compare direct Bedrock latency with the complete route. As an extension, point the same handler at the 33 endpoint in a new bounded session. Remove temporary routes, functions, roles created for the exercise and log groups according to the lab retention plan.

# 35 Asynchronous inference

Process a file of product records asynchronously. Compare queue-driven processing with managed batch inference.

## What to check

Queue depth, retries, duplicate delivery, progress and failed rows

## What to keep

Replayable job with one result per input ID

## AWS lab · A file arrives with thousands of descriptions

Send S3 object notifications to SQS. Let a Lambda worker call Bedrock and write results to a separate prefix. Route repeatedly failing messages to a dead-letter queue.

Use a small fixture first. Queue one message per object, each containing a bounded group of rows. Give every row a stable key combining input revision, item ID and generation configuration. Use a result ledger such as DynamoDB for conditional writes. Simulate duplicate delivery and a failure halfway through a group. Check for one committed result per key, then discuss how a failure after inference but before saving can still cause duplicate charges. [Lambda's SQS integration](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html) requires handling repeat delivery.

Compare this with [Bedrock batch inference](https://docs.aws.amazon.com/bedrock/latest/userguide/batch-inference.html) using a supported model and an eligible input size, or a saved job. Distinguish it from the own-model batch job in 33. Plot completion time and cost per successful row. Disable triggers first, then reconcile queues, workers, storage and the ledger.

# 36 Cost and scaling

Compare deployment cost, basic autoscaling and latency for two demand patterns

## What to check

Throughput against p95, idle cost, scaling delay, cost per 1,000 successful outputs

## What to keep

Deployment decision with assumptions and limits

## AWS lab · Price the workload and choose capacity

Run equal input sets at low steady demand and a short burst. Use saved traces to explore sustained load. For a supported endpoint, inspect an [autoscaling policy](https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling.html) with explicit minimum and maximum capacity. Compare response time during scale-out with warm performance.

| Worksheet row | Calculation |
|---|---|
| Metered model invocation | Input and output counts × their respective rates in matching units, plus applicable request or feature charges |
| Hosted model | Sum of billable instance time × applicable rates for each capacity interval, including idle periods |
| Shared application | Gateway, function, queue, vector store, storage, monitoring and transfer costs attributable to the interval |
| Cost per 1,000 successes | `1000 × total interval cost / successful responses` |
| Cost per acceptable output | `total interval cost / responses that pass the task rubric` on a fully assessed sample |

For example, 2.40 currency units for 1,000 HTTP successes and 800 acceptable descriptions gives 2.40 per thousand HTTP successes and 3.00 per thousand acceptable descriptions. These figures are invented for practice. Record zero successful outputs as a failed run. Separate model comparisons from deployment comparisons. When weights differ, report a whole-system outcome.

# 37 MLOps pipelines

Automate checks from data validation to registry promotion using a small CI workflow and an experiment tracker

## What to check

Pipeline graph. Inject a tokenizer mismatch and prove promotion is blocked.

## What to keep

Reproducible MLOps release and previous version

## AWS extension

Map the process to [SageMaker Pipelines](https://docs.aws.amazon.com/sagemaker/latest/dg/define-pipeline.html) and [Model Registry](https://docs.aws.amazon.com/sagemaker/latest/dg/model-registry.html). Reject a mismatched bundle and recover the approved one.

# 38 LLMOps evaluation

Version prompts, adapters, retrieval index, tool schema and evaluation cases. Compare a candidate against the approved assistant.

## What to check

Case-level change report for factuality, citations, abstention, format, time and cost

## What to keep

LLMOps release check and rollback manifest

## AWS extension

Replay saved Bedrock responses in CI. Use a separately bounded live evaluation to test current behaviour. Generate a case-level change report.

# 39 Monitoring and AIOps

Build an operational dashboard. Compare a historical threshold and Isolation Forest on a chronological incident replay.

## What to check

Correlated service metrics and delayed quality labels, false alerts, missed incidents and detection lag

## What to keep

AIOps timeline and alert review

## AWS extension

Compare [Bedrock metrics](https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-runtime-metrics.html) and [SageMaker metrics](https://docs.aws.amazon.com/sagemaker/latest/dg/monitoring-cloudwatch.html) with application events. Mark alert onset, false positives and time to diagnosis.

# 40 Incident investigation

Investigate a stale specification incident. Hold the model fixed, swap index versions and verify the correction before recommending release.

## What to check

Overlay latency with supported claims. Show evidence for and against each suspected cause.

## What to keep

Working app, incident report, recovery proof and portfolio demo

## AWS extension

Verify the current M17 claim, a distractor and an unknown SKU. Distinguish index restoration from model rollback. For model release failures, explore [SageMaker deployment guardrails](https://docs.aws.amazon.com/sagemaker/latest/dg/deployment-guardrails.html).
