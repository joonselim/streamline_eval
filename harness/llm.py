"""Thin Claude client used by both the agent and the judge.

One structured-output call helper. Structured outputs (output_config.format)
guarantee the response validates against our schema, so the decision and the
judge verdict are machine-gradable without defensive parsing.
"""

from __future__ import annotations

import json
import os

_client = None


def have_api_key() -> bool:
    return bool(os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN"))


def _get_client():
    global _client
    if _client is None:
        import anthropic

        _client = anthropic.Anthropic()
    return _client


def structured_call(model: str, system: str, user: str, schema: dict) -> dict:
    """Single-shot call constrained to `schema`. Returns the parsed object."""
    client = _get_client()
    resp = client.messages.create(
        model=model,
        max_tokens=1024,
        system=system,
        messages=[{"role": "user", "content": user}],
        output_config={"format": {"type": "json_schema", "schema": schema}},
    )
    text = next((b.text for b in resp.content if b.type == "text"), "")
    return json.loads(text)
