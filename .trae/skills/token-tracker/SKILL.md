---
name: token-tracker
description: "Tracks and records token usage per interaction and cumulative totals. Invoke at the end of each conversation turn to log tokens, or when user asks about token usage, cost, or consumption stats."
---

# Token Tracker

This skill tracks token usage for each interaction and maintains cumulative totals across sessions.

## How It Works

Token usage data is stored in `.trae/token-usage.json` at the project root.

### Data File Structure

```json
{
  "total_input_tokens": 0,
  "total_output_tokens": 0,
  "total_tokens": 0,
  "session_count": 0,
  "records": [
    {
      "timestamp": "2024-01-01T00:00:00.000Z",
      "turn_id": "uuid",
      "summary": "Brief description of what was done",
      "input_tokens": 0,
      "output_tokens": 0,
      "total_tokens": 0
    }
  ]
}
```

## When to Record

**MUST record token usage at the end of EVERY assistant turn** that involves tool calls or substantial responses. Do NOT record for trivial conversational turns (greetings, simple confirmations).

## How to Estimate Tokens

Since exact token counts may not always be available:

1. **If token count is visible** in the system metadata or tool results, use that exact number.
2. **If not available**, estimate using the rough rule: **1 token ≈ 4 characters** for English, **1 token ≈ 1.5-2 characters** for Chinese.
3. Count both **input tokens** (user messages + tool results sent to model) and **output tokens** (assistant response text + tool call parameters).

## Recording Procedure

At the end of each qualifying turn:

1. Read the existing `.trae/token-usage.json` file (create it if it doesn't exist).
2. Calculate or estimate the token usage for the current turn.
3. Append a new record to the `records` array.
4. Update the cumulative totals (`total_input_tokens`, `total_output_tokens`, `total_tokens`).
5. Increment `session_count` only if this is the first turn of a new session.
6. Write the updated JSON back to the file.

## How to Query Stats

When the user asks about token usage, read `.trae/token-usage.json` and display:

- **Current session**: tokens used in the latest record
- **Cumulative totals**: total input, output, and combined tokens
- **Session count**: number of recorded sessions
- **Recent history**: last 5-10 records with summaries

### Display Format

```
📊 Token Usage Report
─────────────────────
本次交互: X tokens (输入: X, 输出: X)
累计总量: X tokens (输入: X, 输出: X)
总会话数: X
─────────────────────
最近记录:
  1. [时间] 描述 - X tokens
  2. [时间] 描述 - X tokens
  ...
```

## Reset

When user says "reset token stats" or "清零 token 统计", reset the JSON file to initial values but keep a backup at `.trae/token-usage.backup.json`.

## Important Notes

- Always use the `Read` tool to read the JSON file before updating.
- Always use the `Write` tool to write the updated JSON.
- Use `RunCommand` with `powershell -c "Get-Date -Format o"` to get ISO timestamp if needed.
- Be consistent: record EVERY qualifying turn, not just some.
- The `turn_id` can be a simple incrementing number or timestamp-based.
