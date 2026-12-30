CREATE TRIGGER IF NOT EXISTS coupon_usage_guard
BEFORE INSERT ON "CouponUsage"
FOR EACH ROW
WHEN NOT EXISTS (
  SELECT 1 FROM "CouponUsage"
  WHERE orderId = NEW.orderId
)
BEGIN

  SELECT CASE WHEN NOT EXISTS (
    SELECT 1
    FROM "Coupon" c
    JOIN "Order" o ON o.id = NEW.orderId
    WHERE c.id = NEW.couponId
      AND c.code = o.couponCode
      AND c.active = 1
      AND (
        c.expiresAt IS NULL
        OR julianday(c.expiresAt) > julianday('now')
      )
      AND (
        c.minOrderValue IS NULL
        OR o.subtotal >= c.minOrderValue
      )
  ) THEN RAISE(ABORT, 'COUPON_INVALID') END;

  SELECT CASE WHEN EXISTS (
    SELECT 1 FROM "Coupon" c
    WHERE c.id = NEW.couponId
      AND c.usageLimit IS NOT NULL
      AND (
        SELECT COUNT(*)
        FROM "CouponUsage" u
        WHERE u.couponId = c.id
      ) >= c.usageLimit
  ) THEN RAISE(ABORT, 'COUPON_LIMIT_REACHED') END;

  SELECT CASE WHEN EXISTS (
    SELECT 1
    FROM "Coupon" c
    JOIN "Order" current_order
      ON current_order.id = NEW.orderId
    JOIN "Order" previous_order
      ON previous_order.id <> current_order.id
    WHERE c.id = NEW.couponId
      AND c.firstOrderOnly = 1
      AND (
        previous_order.userId = current_order.userId
        OR previous_order.customerPhone = current_order.customerPhone
        OR (
          current_order.customerEmail IS NOT NULL
          AND LOWER(previous_order.customerEmail) =
              LOWER(current_order.customerEmail)
        )
      )
  ) THEN RAISE(ABORT, 'COUPON_FIRST_ORDER_ONLY') END;

END;

CREATE TRIGGER IF NOT EXISTS coupon_delete_guard
BEFORE DELETE ON "Coupon"
FOR EACH ROW
WHEN EXISTS (
  SELECT 1 FROM "CouponUsage"
  WHERE couponId = OLD.id
)
OR EXISTS (
  SELECT 1 FROM "Order"
  WHERE couponCode = OLD.code
)
BEGIN
  SELECT RAISE(ABORT, 'COUPON_HISTORY_PROTECTED');
END;

CREATE TRIGGER IF NOT EXISTS coupon_code_guard
BEFORE UPDATE OF code ON "Coupon"
FOR EACH ROW
WHEN NEW.code <> OLD.code
AND (
  EXISTS (
    SELECT 1 FROM "CouponUsage"
    WHERE couponId = OLD.id
  )
  OR EXISTS (
    SELECT 1 FROM "Order"
    WHERE couponCode = OLD.code
  )
)
BEGIN
  SELECT RAISE(ABORT, 'COUPON_CODE_PROTECTED');
END;
