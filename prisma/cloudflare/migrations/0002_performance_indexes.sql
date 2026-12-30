CREATE INDEX IF NOT EXISTS "Order_userId_idx"
ON "Order" ("userId");

CREATE INDEX IF NOT EXISTS "Order_customerPhone_idx"
ON "Order" ("customerPhone");

CREATE INDEX IF NOT EXISTS "Order_customerEmail_idx"
ON "Order" ("customerEmail");

CREATE INDEX IF NOT EXISTS "Order_status_createdAt_idx"
ON "Order" ("status", "createdAt");

CREATE INDEX IF NOT EXISTS "Order_paymentStatus_idx"
ON "Order" ("paymentStatus");

CREATE INDEX IF NOT EXISTS "OrderItem_orderId_idx"
ON "OrderItem" ("orderId");

CREATE INDEX IF NOT EXISTS "OrderItem_productId_idx"
ON "OrderItem" ("productId");

CREATE INDEX IF NOT EXISTS "Session_userId_idx"
ON "Session" ("userId");

CREATE INDEX IF NOT EXISTS "Session_expiresAt_idx"
ON "Session" ("expiresAt");

CREATE INDEX IF NOT EXISTS "PasswordResetToken_userId_idx"
ON "PasswordResetToken" ("userId");

CREATE INDEX IF NOT EXISTS "Address_userId_idx"
ON "Address" ("userId");

CREATE INDEX IF NOT EXISTS "Review_productId_idx"
ON "Review" ("productId");

CREATE INDEX IF NOT EXISTS "Product_category_inStock_idx"
ON "Product" ("category", "inStock");
