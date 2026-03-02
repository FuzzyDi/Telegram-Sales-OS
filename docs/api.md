# API Quickstart
```bash
curl -X POST http://localhost:3000/auth/login -H 'content-type: application/json' -d '{"tenantId":"demo_tenant","email":"owner@demo.uz","password":"owner123"}'
```

## E2E scenario
1) Login -> token
2) Import catalog
3) Create order
4) Accept/pick/ready/handoff/delivered/complete
5) View reports and billing usage
