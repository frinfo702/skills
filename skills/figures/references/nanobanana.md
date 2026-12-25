# Nano Banana (Gemini image generation)

For drafts when the agent has no built-in image generation tool. Needs `GEMINI_API_KEY`. The prompt leaves the machine, so ask before sending unpublished research or internal material.

## Model

`gemini-nano-banana-3` by default; `gemini-3-pro-image` for text-heavy or complex figures. If a call rejects the model, check the current IDs at https://ai.google.dev/gemini-api/docs/image-generation.

## Call

```sh
jq -n --rawfile p prompt.txt '{model: "gemini-nano-banana-3",
  input: [{type: "text", text: $p}],
  response_format: {type: "image", mime_type: "image/png", aspect_ratio: "16:9", image_size: "2K"}}' |
curl -sS --fail-with-body https://generativelanguage.googleapis.com/v1beta/interactions \
  -H "x-goog-api-key: $GEMINI_API_KEY" -H "Content-Type: application/json" \
  -H "Api-Revision: 2026-05-20" -d @- -o resp.json
jq -er '[.steps[] | select(.type == "model_output") | .content[] | select(.type == "image")][0].data' resp.json | base64 -d > round_0.png
```

`image_size` takes an uppercase K (`1K`, `2K`, `4K`). To edit or polish an image, add `{type: "image", mime_type: "image/png", data: $img}` to `input` before the text, reading the base64 with `--rawfile img img.b64` (too large for an argument).

An image delivered as final carries a SynthID watermark; for a paper, check the venue's policy on AI-generated figures.
