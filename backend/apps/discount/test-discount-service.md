# Discount Service Test Plan

## Overview
The discount service provides discount code management, validation, and application functionality for the e-commerce platform.

## Database Setup
1. Create database: `discount_service`
2. Tables will be auto-created by TypeORM synchronize

## Service Endpoints

### Admin Endpoints (Require Admin Role)

#### 1. Create Discount
- **URL**: `POST /discounts`
- **Auth**: Required (Admin)
- **Body**:
```json
{
  "code": "SAVE20",
  "type": "percentage",
  "value": 20,
  "productId": 1,
  "categoryId": 1,
  "minPurchaseAmount": 100,
  "usageLimit": 100,
  "expiresAt": "2024-12-31T23:59:59Z"
}
```

#### 2. List All Discounts
- **URL**: `GET /discounts`
- **Auth**: Required (Admin)

#### 3. Get Expired Discounts
- **URL**: `GET /discounts/expired`
- **Auth**: Required (Admin)

#### 4. Get Discount by ID
- **URL**: `GET /discounts/:id`
- **Auth**: Required (Admin)

#### 5. Get Discount Statistics
- **URL**: `GET /discounts/:id/stats`
- **Auth**: Required (Admin)

#### 6. Update Discount
- **URL**: `PATCH /discounts/:id`
- **Auth**: Required (Admin)
- **Body**: Partial update fields

#### 7. Delete Discount
- **URL**: `DELETE /discounts/:id`
- **Auth**: Required (Admin)

### Public Endpoints

#### 8. Get Active Discounts
- **URL**: `GET /discounts/active`
- **Auth**: Required

#### 9. Get Discount by Code
- **URL**: `GET /discounts/code/:code`
- **Auth**: Required

#### 10. Validate Discount
- **URL**: `POST /discounts/validate`
- **Auth**: Required
- **Body**:
```json
{
  "code": "SAVE20",
  "userId": 1,
  "productId": 1,
  "categoryId": 1,
  "totalAmount": 150
}
```

#### 11. Apply Discount
- **URL**: `POST /discounts/:id/apply/:userId`
- **Auth**: Required (User can only apply to own account)

#### 12. Get User Discount Usage
- **URL**: `GET /discounts/user/:userId/usage`
- **Auth**: Required (User can only view own usage)

## Test Scenarios

### 1. Discount Creation Tests
- Create percentage discount
- Create fixed amount discount
- Create discount with product restriction
- Create discount with category restriction
- Create discount with minimum purchase amount
- Create discount with usage limit
- Create discount with expiration date
- Try to create duplicate discount code (should fail)

### 2. Discount Validation Tests
- Validate valid discount code
- Validate expired discount
- Validate discount with insufficient minimum purchase
- Validate discount for wrong product
- Validate discount for wrong category
- Validate discount with exceeded usage limit
- Validate discount already used by user
- Validate non-existent discount code

### 3. Discount Application Tests
- Apply valid discount
- Apply discount to wrong user (should fail)
- Apply expired discount (should fail)
- Apply discount with exceeded usage limit (should fail)

### 4. Discount Calculation Tests
- Calculate percentage discount
- Calculate fixed amount discount
- Ensure discount doesn't exceed total amount
- Verify final amount calculation

### 5. Admin Functionality Tests
- List all discounts (admin only)
- Get discount statistics (admin only)
- Update discount (admin only)
- Delete discount (admin only)
- Access admin endpoints without admin role (should fail)

### 6. User Usage Tracking Tests
- Track user discount usage
- Prevent multiple uses by same user
- View user usage history

## Integration Tests

### 1. Order Service Integration
- Apply discount during order creation
- Validate discount before order placement
- Update discount usage after successful order

### 2. Cart Service Integration
- Apply discount to cart total
- Validate discount against cart items
- Show discount preview in cart

## Error Handling Tests
- Invalid discount code format
- Invalid discount value (negative, too high)
- Invalid expiration date
- Database connection errors
- Validation errors

## Performance Tests
- Handle multiple concurrent discount validations
- Efficient discount code lookups
- Database query optimization

## Security Tests
- Admin-only endpoint protection
- User data isolation
- Input validation and sanitization
- SQL injection prevention

## Test Data Setup

### Sample Discounts
```json
[
  {
    "code": "SAVE20",
    "type": "percentage",
    "value": 20,
    "minPurchaseAmount": 100,
    "usageLimit": 100
  },
  {
    "code": "FLAT50",
    "type": "fixed",
    "value": 50,
    "minPurchaseAmount": 200,
    "usageLimit": 50
  },
  {
    "code": "PRODUCT10",
    "type": "percentage",
    "value": 10,
    "productId": 1,
    "usageLimit": 25
  },
  {
    "code": "CATEGORY15",
    "type": "percentage",
    "value": 15,
    "categoryId": 1,
    "usageLimit": 75
  }
]
```

## Expected Responses

### Successful Discount Validation
```json
{
  "isValid": true,
  "discount": {
    "id": "1",
    "code": "SAVE20",
    "type": "percentage",
    "value": "20.00"
  },
  "discountAmount": 30,
  "finalAmount": 120
}
```

### Failed Discount Validation
```json
{
  "isValid": false,
  "message": "Discount code has expired"
}
```

## Monitoring and Logging
- Track discount usage patterns
- Monitor validation success/failure rates
- Log admin actions for audit trail
- Alert on unusual discount usage patterns 