---
title: "Offline Evaluation Harnesses for Tool-Using Agents"
description: "Draft scaffold ready for your first AWS Builder Center cross-post."
published: 2026-12-29
category: "Tech"
tags: ["ai-evals", "agents", "testing"]
crossPostedAt: "AWS Builder Center"
draft: true
---

> [!NOTE] Draft template
> Flip `draft: false` above when ready to publish. Your canonical URL will automatically resolve to `https://heyinwong.github.io/posts/offline-eval-harnesses-draft/` (rename the filename to set the final slug).

## Why live runs make noisy benchmarks

Replace this section with your notes on capturing fixtures and isolating deterministic checks from LLM-as-a-judge grading.

```mermaid caption="Offline harness architecture"
flowchart LR
  F["Frozen Fixtures"] --> R["Agent Runner"]
  R --> H["Deterministic Checks"]
  H --> J["LLM Judge Rubric"]
```

```python title="eval_runner.py"
def score_trace(trace, fixture):
    if trace.tool_names != fixture.expected_tools:
        return {"passed": False, "reason": "tool_sequence_mismatch"}
    return grade_rubric(trace.output, fixture.rubric)
```
