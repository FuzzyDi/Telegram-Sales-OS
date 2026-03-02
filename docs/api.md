# API Quickstart

## 1) Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H 'content-type: application/json' \
  -d '{"tenantId":"demo_tenant","email":"owner@demo.uz","password":"owner123"}'
```

## 2) Create order
```bash
curl -X POST http://localhost:3000/orders \
  -H "authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' \
  -d '{
    "tenantId":"demo_tenant",
    "storeId":"<store-id>",
    "customerId":"<customer-id>",
    "fulfillmentScope":"LOCAL",
    "fulfillmentMethod":"COURIER_OWN",
    "deliveryFee":20000,
    "items":[{"skuId":"<sku-id>","title":"Футболка","unitPrice":99000,"qty":1}]
  }'
```

## 3) Transition order status
```bash
curl -X POST http://localhost:3000/orders/<order-id>/accept -H "authorization: Bearer $TOKEN"
curl -X POST http://localhost:3000/orders/<order-id>/start-picking -H "authorization: Bearer $TOKEN"
curl -X POST http://localhost:3000/orders/<order-id>/mark-ready -H "authorization: Bearer $TOKEN"
```

## 4) Billing usage
```bash
curl -X GET "http://localhost:3000/billing/usage?tenantId=demo_tenant&period=202603" -H "authorization: Bearer $TOKEN"
```
