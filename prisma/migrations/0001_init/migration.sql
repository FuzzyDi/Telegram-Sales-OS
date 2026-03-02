-- CreateEnum
CREATE TYPE "TenantStatus" AS ENUM ('ACTIVE', 'SUSPENDED');
CREATE TYPE "UserRole" AS ENUM ('OWNER', 'OPERATOR', 'COURIER', 'VIEWER');
CREATE TYPE "AvailabilityMode" AS ENUM ('IN_STOCK', 'PREORDER', 'ON_REQUEST');
CREATE TYPE "OrderStatus" AS ENUM ('PLACED', 'ACCEPTED', 'PICKING', 'NEEDS_CONFIRMATION', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'EXPIRED');
CREATE TYPE "OrderItemStatus" AS ENUM ('OK', 'OUT_OF_STOCK', 'REPLACED', 'REMOVED', 'RETURNED_PARTIAL');
CREATE TYPE "DeliveryScope" AS ENUM ('LOCAL', 'NATIONAL', 'INTERNATIONAL');
CREATE TYPE "DeliveryMethod" AS ENUM ('PICKUP', 'COURIER_OWN', 'COURIER_3P', 'POSTAL');
CREATE TYPE "ShipmentStatus" AS ENUM ('LABEL_CREATED', 'PACKED', 'HANDED_TO_CARRIER', 'IN_TRANSIT', 'DELIVERED', 'RETURNED', 'CANCELLED');
CREATE TYPE "MessagePurpose" AS ENUM ('SYSTEM', 'MARKETING');

CREATE TABLE "Tenant" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "planCode" TEXT NOT NULL DEFAULT 'FREE',
  "status" "TenantStatus" NOT NULL DEFAULT 'ACTIVE',
  "timezone" TEXT NOT NULL DEFAULT 'Asia/Tashkent',
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE "Store" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "code" TEXT NOT NULL UNIQUE,
  "name" TEXT NOT NULL,
  "address" TEXT,
  "timezone" TEXT NOT NULL DEFAULT 'Asia/Tashkent',
  "botTokenEncrypted" TEXT,
  "botUsername" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX "Store_tenantId_idx" ON "Store"("tenantId");

CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" "UserRole" NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE("tenantId", "email")
);

CREATE TABLE "Customer" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "tgUserId" TEXT,
  "phone" TEXT,
  "name" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE("tenantId", "tgUserId")
);

CREATE TABLE "Product" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "category" TEXT,
  "mediaJson" JSONB,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX "Product_tenantId_idx" ON "Product"("tenantId");

CREATE TABLE "SKU" (
  "id" TEXT PRIMARY KEY,
  "productId" TEXT NOT NULL REFERENCES "Product"("id") ON DELETE CASCADE,
  "skuCode" TEXT NOT NULL UNIQUE,
  "barcode" TEXT,
  "attrsJson" JSONB,
  "weightGrams" INTEGER,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE "Offer" (
  "id" TEXT PRIMARY KEY,
  "storeId" TEXT NOT NULL REFERENCES "Store"("id") ON DELETE CASCADE,
  "skuId" TEXT NOT NULL REFERENCES "SKU"("id") ON DELETE CASCADE,
  "priceAmount" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "availabilityMode" "AvailabilityMode" NOT NULL,
  "stockQty" INTEGER,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX "Offer_storeId_idx" ON "Offer"("storeId");

CREATE TABLE "Order" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "storeId" TEXT NOT NULL REFERENCES "Store"("id") ON DELETE CASCADE,
  "customerId" TEXT NOT NULL REFERENCES "Customer"("id") ON DELETE CASCADE,
  "status" "OrderStatus" NOT NULL DEFAULT 'PLACED',
  "fulfillmentScope" "DeliveryScope" NOT NULL,
  "fulfillmentMethod" "DeliveryMethod" NOT NULL,
  "itemsSum" INTEGER NOT NULL,
  "deliveryFee" INTEGER NOT NULL DEFAULT 0,
  "tryonFee" INTEGER NOT NULL DEFAULT 0,
  "discountSum" INTEGER NOT NULL DEFAULT 0,
  "loyaltyRedeemAmount" INTEGER NOT NULL DEFAULT 0,
  "finalSum" INTEGER NOT NULL,
  "comment" TEXT,
  "contactPhone" TEXT,
  "contactName" TEXT,
  "deliveryAddressJson" JSONB,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX "Order_tenant_store_status_idx" ON "Order"("tenantId","storeId","status");

CREATE TABLE "OrderItem" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
  "skuId" TEXT NOT NULL REFERENCES "SKU"("id") ON DELETE RESTRICT,
  "titleSnapshot" TEXT NOT NULL,
  "attrsSnapshotJson" JSONB,
  "unitPriceSnapshot" INTEGER NOT NULL,
  "qtyOrdered" INTEGER NOT NULL,
  "qtyConfirmed" INTEGER NOT NULL DEFAULT 0,
  "qtyReturned" INTEGER NOT NULL DEFAULT 0,
  "itemStatus" "OrderItemStatus" NOT NULL DEFAULT 'OK'
);
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

CREATE TABLE "OrderEvent" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL REFERENCES "Order"("id") ON DELETE CASCADE,
  "type" TEXT NOT NULL,
  "payloadJson" JSONB,
  "actorUserId" TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX "OrderEvent_orderId_createdAt_idx" ON "OrderEvent"("orderId","createdAt");

CREATE TABLE "DeliveryZone" (
  "id" TEXT PRIMARY KEY,
  "storeId" TEXT NOT NULL REFERENCES "Store"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "feeAmount" INTEGER NOT NULL,
  "etaMin" INTEGER NOT NULL,
  "etaMax" INTEGER NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE "Shipment" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL UNIQUE REFERENCES "Order"("id") ON DELETE CASCADE,
  "storeId" TEXT NOT NULL REFERENCES "Store"("id") ON DELETE CASCADE,
  "scope" "DeliveryScope" NOT NULL,
  "method" "DeliveryMethod" NOT NULL DEFAULT 'POSTAL',
  "carrierName" TEXT,
  "trackingNumber" TEXT,
  "trackingUrl" TEXT,
  "weightGrams" INTEGER,
  "declaredValue" INTEGER,
  "feeAmount" INTEGER,
  "status" "ShipmentStatus" NOT NULL DEFAULT 'LABEL_CREATED',
  "metaJson" JSONB,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE "CustomsDeclaration" (
  "id" TEXT PRIMARY KEY,
  "shipmentId" TEXT NOT NULL UNIQUE REFERENCES "Shipment"("id") ON DELETE CASCADE,
  "contentsType" TEXT NOT NULL,
  "contentsDescription" TEXT NOT NULL,
  "totalValue" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'UZS'
);

CREATE TABLE "CustomsItem" (
  "id" TEXT PRIMARY KEY,
  "declarationId" TEXT NOT NULL REFERENCES "CustomsDeclaration"("id") ON DELETE CASCADE,
  "description" TEXT NOT NULL,
  "qty" INTEGER NOT NULL,
  "weightGrams" INTEGER NOT NULL,
  "value" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "originCountry" TEXT NOT NULL,
  "hsCodeNullable" TEXT
);

CREATE TABLE "Payment" (
  "id" TEXT PRIMARY KEY,
  "orderId" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "providerPaymentId" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "amount" INTEGER NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'UZS',
  "metaJson" JSONB,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE("provider","providerPaymentId")
);
CREATE INDEX "Payment_orderId_idx" ON "Payment"("orderId");

CREATE TABLE "LoyaltyProgram" (
  "id" TEXT PRIMARY KEY,
  "storeId" TEXT NOT NULL UNIQUE REFERENCES "Store"("id") ON DELETE CASCADE,
  "enabled" BOOLEAN NOT NULL DEFAULT FALSE,
  "earnRate" INTEGER NOT NULL DEFAULT 10,
  "minOrderAmount" INTEGER,
  "redeemEnabled" BOOLEAN NOT NULL DEFAULT TRUE,
  "redeemRate" INTEGER NOT NULL DEFAULT 1,
  "redeemMaxPercent" INTEGER NOT NULL DEFAULT 20,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE "LoyaltyAccount" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL,
  "customerId" TEXT NOT NULL UNIQUE REFERENCES "Customer"("id") ON DELETE CASCADE,
  "pointsBalanceCached" INTEGER NOT NULL DEFAULT 0,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE "LoyaltyLedger" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "customerId" TEXT NOT NULL REFERENCES "Customer"("id") ON DELETE CASCADE,
  "storeId" TEXT NOT NULL,
  "orderId" TEXT,
  "type" TEXT NOT NULL,
  "pointsDelta" INTEGER NOT NULL,
  "reason" TEXT NOT NULL,
  "metaJson" JSONB,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX "LoyaltyLedger_tenant_customer_createdAt_idx" ON "LoyaltyLedger"("tenantId","customerId","createdAt");

CREATE TABLE "UsageCounter" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "periodYyyymm" TEXT NOT NULL,
  "metricCode" TEXT NOT NULL,
  "value" INTEGER NOT NULL DEFAULT 0,
  UNIQUE("tenantId","periodYyyymm","metricCode")
);

CREATE TABLE "MessageLog" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "storeId" TEXT NOT NULL REFERENCES "Store"("id") ON DELETE CASCADE,
  "customerId" TEXT,
  "orderId" TEXT,
  "purpose" "MessagePurpose" NOT NULL,
  "templateCode" TEXT NOT NULL,
  "metaJson" JSONB,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);


CREATE TABLE "AuditLog" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "actorUserId" TEXT,
  "action" TEXT NOT NULL,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "payloadJson" JSONB,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX "AuditLog_tenantId_createdAt_idx" ON "AuditLog"("tenantId","createdAt");

CREATE TABLE "Plan" (
  "planCode" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "features" JSONB NOT NULL,
  "limits" JSONB NOT NULL
);

CREATE TABLE "Subscription" (
  "id" TEXT PRIMARY KEY,
  "tenantId" TEXT NOT NULL REFERENCES "Tenant"("id") ON DELETE CASCADE,
  "planCode" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "startAt" TIMESTAMP NOT NULL,
  "endAt" TIMESTAMP,
  "trialEndAt" TIMESTAMP
);
CREATE INDEX "Subscription_tenantId_idx" ON "Subscription"("tenantId");
