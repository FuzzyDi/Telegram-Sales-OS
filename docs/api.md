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


## 5) Core SaaS CRUD
```bash
curl -X POST http://localhost:3000/tenants -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' -d '{"name":"New Tenant","planCode":"START"}'
curl -X POST http://localhost:3000/stores -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' -d '{"tenantId":"demo_tenant","code":"BR1","name":"Branch 1"}'
curl -X POST http://localhost:3000/users -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' -d '{"tenantId":"demo_tenant","email":"op@demo.uz","password":"secret123","role":"OPERATOR"}'
curl -X GET "http://localhost:3000/audit-logs?tenantId=demo_tenant" -H "authorization: Bearer $TOKEN"

curl -X PUT http://localhost:3000/stores/<store-id> -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' -d '{"name":"Branch 1 Updated"}'
curl -X DELETE http://localhost:3000/users/<user-id> -H "authorization: Bearer $TOKEN"
```
