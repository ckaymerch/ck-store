# Webhook templates — Zapier / Make.com / n8n

When **Admin → Marketing & Automations → Auto-post** is ON and a webhook URL is set, every product create/update POSTs JSON like this.

## Payload shape

```json
{
  "event": "product.created",
  "store": "C & K",
  "siteUrl": "https://your-domain.com",
  "product": {
    "id": "ck-abc123",
    "title": "Corduroy Wide-Leg Pants",
    "description": "...",
    "price": 42,
    "compareAtPrice": 70,
    "category": "Clothing",
    "stock": 1,
    "condition": "Excellent",
    "tags": ["denim", "wide-leg"],
    "size": "L",
    "images": ["https://..."],
    "url": "https://your-domain.com/product/ck-abc123",
    "featured": true,
    "isNewArrival": true
  },
  "marketing": {
    "captions": {
      "instagram": "✨ NEW DROP...",
      "tiktok": "POV: ...",
      "x": "🆕 ...",
      "facebook": "New at C & K..."
    },
    "classifieds": {
      "facebook_marketplace": "TITLE + body...",
      "kijiji": "TITLE: ...",
      "craigslist": "..."
    },
    "hashtags": ["#CandK", "#Kamloops"],
    "lowStockStory": "🚨 LAST ONE — ...",
    "allCaptions": { },
    "allClassifieds": { }
  },
  "platforms": ["instagram", "tiktok", "kijiji", "owner_notify"],
  "autoPost": true,
  "generatedAt": "2026-07-15T12:00:00.000Z"
}
```

Low-stock only event:

```json
{
  "event": "product.low_stock",
  "product": { "id": "...", "title": "...", "stock": 1, "url": "..." },
  "story": "🚨 LAST ONE — ..."
}
```

---

## Zapier (5 steps)

1. **Trigger:** Webhooks by Zapier → Catch Hook → copy URL into Admin.
2. **Filter (optional):** Only continue if `event` is `product.created`.
3. **Action — Facebook Pages / Instagram** (or Buffer / Later):  
   Message = `marketing.captions.instagram`
4. **Action — Email by Zapier:** To = your Gmail; Body = classifieds + product URL.
5. **Action — SMS (optional):** Twilio → `marketing.lowStockStory` when stock ≤ 2.

Test: add a product in `/admin` with Auto-post ON.

---

## Make.com

1. **Custom webhook** module → copy address → paste in Admin.
2. **Router** by `event`.
3. **HTTP / Facebook / Instagram** modules map:
   - `marketing.captions.instagram`
   - `marketing.classifieds.kijiji`
   - `product.images[1]` (Make is 1-indexed)
4. Schedule nothing — webhook is real-time on product save.

---

## n8n

1. **Webhook** node (POST) → Production URL → Admin secondary webhook field.
2. **IF** node: `{{$json.autoPost}} === true`
3. **Set** node to extract captions.
4. **Discord / Slack / Email / HTTP Request** to Meta Graph API.

Import starter (copy into n8n):

```json
{
  "name": "C&K Product Marketing",
  "nodes": [
    {
      "parameters": { "httpMethod": "POST", "path": "ck-product" },
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1,
      "position": [0, 0]
    },
    {
      "parameters": {
        "values": {
          "string": [
            { "name": "ig", "value": "={{$json.marketing.captions.instagram}}" },
            { "name": "url", "value": "={{$json.product.url}}" }
          ]
        }
      },
      "name": "Extract",
      "type": "n8n-nodes-base.set",
      "typeVersion": 1,
      "position": [260, 0]
    }
  ],
  "connections": {
    "Webhook": { "main": [[{ "node": "Extract", "type": "main", "index": 0 }]] }
  }
}
```

---

## Abandoned cart sequence (optional Zap)

Hit `POST /api/abandoned-cart` from a scheduled Zap with:

```json
{
  "email": "customer@email.com",
  "itemCount": 2,
  "subtotal": 74,
  "productIds": ["ck-001", "ck-010"],
  "stage": 1
}
```

Stages: `1` (~2h), `2` (~24h), `3` (~48h). Response includes subject/body/SMS copy.

---

## Safety defaults

| Setting | Default | Why |
|--------|---------|-----|
| Master automations | ON | Generate kits + log |
| Auto-post | **OFF** | Nothing leaves server until Kay opts in |
| Webhook URLs | empty / env | Paste Catch Hooks when ready |
