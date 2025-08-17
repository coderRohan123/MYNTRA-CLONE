# Profile Service - Step by Step Testing Guide

## Prerequisites
1. Start MySQL database
2. Start Redis server (`redis-server`)
3. Start all microservices:
   ```bash
   npm run start:dev:auth
   npm run start:dev:api-gateway
   npm run start:dev:profile
   ```

## Step 1: User Registration and Login
1. Register a new user:
   ```bash
   POST http://localhost:3000/auth/register
   {
     "email": "john.doe@example.com",
     "password": "password123",
     "fullName": "John Doe"
   }
   ```

2. Login to get JWT token:
   ```bash
   POST http://localhost:3000/auth/login
   {
     "email": "john.doe@example.com",
     "password": "password123"
   }
   ```

3. Save the JWT token for subsequent requests

## Step 2: Profile Creation
1. Create a profile for the user:
   ```bash
   POST http://localhost:3000/profiles
   Authorization: Bearer <JWT_TOKEN>
   {
     "fullName": "John Doe",
     "email": "john.doe@example.com",
     "phone": "+1234567890"
   }
   ```

**Expected Response:**
```json
{
  "id": "1",
  "userId": "1",
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

## Step 3: Profile Retrieval
1. Get user's own profile:
   ```bash
   GET http://localhost:3000/profiles/me
   Authorization: Bearer <JWT_TOKEN>
   ```

2. Get profile with addresses:
   ```bash
   GET http://localhost:3000/profiles/me/with-addresses
   Authorization: Bearer <JWT_TOKEN>
   ```

## Step 4: Address Management
1. Create first address (will be default):
   ```bash
   POST http://localhost:3000/profiles/me/addresses
   Authorization: Bearer <JWT_TOKEN>
   {
     "street": "123 Main St",
     "city": "New York",
     "zip": "10001",
     "country": "USA"
   }
   ```

**Expected Response:**
```json
{
  "id": "1",
  "profileId": "1",
  "street": "123 Main St",
  "city": "New York",
  "zip": "10001",
  "country": "USA",
  "isDefault": true,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

2. Create second address:
   ```bash
   POST http://localhost:3000/profiles/me/addresses
   Authorization: Bearer <JWT_TOKEN>
   {
     "street": "456 Oak Ave",
     "city": "Los Angeles",
     "zip": "90210",
     "country": "USA"
   }
   ```

3. Get all addresses:
   ```bash
   GET http://localhost:3000/profiles/me/addresses
   Authorization: Bearer <JWT_TOKEN>
   ```

4. Set second address as default:
   ```bash
   POST http://localhost:3000/profiles/me/addresses/2/set-default
   Authorization: Bearer <JWT_TOKEN>
   ```

5. Get default address:
   ```bash
   GET http://localhost:3000/profiles/me/addresses/default
   Authorization: Bearer <JWT_TOKEN>
   ```

## Step 5: Profile Updates
1. Update profile information:
   ```bash
   PATCH http://localhost:3000/profiles/me
   Authorization: Bearer <JWT_TOKEN>
   {
     "fullName": "John Michael Doe",
     "phone": "+1987654321"
   }
   ```

2. Update address:
   ```bash
   PATCH http://localhost:3000/profiles/me/addresses/1
   Authorization: Bearer <JWT_TOKEN>
   {
     "street": "789 Pine St",
     "city": "Chicago"
   }
   ```

## Step 6: Admin Functionality
1. Create admin role (if not exists):
   ```bash
   POST http://localhost:3000/auth/roles
   Authorization: Bearer <JWT_TOKEN>
   {
     "name": "admin",
     "description": "Administrator role"
   }
   ```

2. Assign admin role to user:
   ```bash
   POST http://localhost:3000/auth/assign-role
   Authorization: Bearer <JWT_TOKEN>
   {
     "userId": "1",
     "roleName": "admin"
   }
   ```

3. Search profiles (admin only):
   ```bash
   GET http://localhost:3000/profiles?q=john
   Authorization: Bearer <JWT_TOKEN>
   ```

4. Get profile statistics (admin only):
   ```bash
   GET http://localhost:3000/profiles/stats
   Authorization: Bearer <JWT_TOKEN>
   ```

5. Get any user's profile (admin only):
   ```bash
   GET http://localhost:3000/profiles/1
   Authorization: Bearer <JWT_TOKEN>
   ```

6. Get any user's addresses (admin only):
   ```bash
   GET http://localhost:3000/profiles/1/addresses
   Authorization: Bearer <JWT_TOKEN>
   ```

## Step 7: Error Handling Tests
1. Try to create duplicate profile:
   ```bash
   POST http://localhost:3000/profiles
   Authorization: Bearer <JWT_TOKEN>
   {
     "fullName": "John Doe",
     "email": "john.doe@example.com"
   }
   ```
   **Expected:** 409 Conflict

2. Try to access non-existent profile:
   ```bash
   GET http://localhost:3000/profiles/999
   Authorization: Bearer <JWT_TOKEN>
   ```
   **Expected:** 404 Not Found

3. Try to update non-existent address:
   ```bash
   PATCH http://localhost:3000/profiles/me/addresses/999
   Authorization: Bearer <JWT_TOKEN>
   {
     "street": "New Street"
   }
   ```
   **Expected:** 404 Not Found

4. Try to access admin endpoint without admin role:
   ```bash
   GET http://localhost:3000/profiles/stats
   Authorization: Bearer <NON_ADMIN_JWT_TOKEN>
   ```
   **Expected:** 403 Forbidden

## Step 8: Data Validation Tests
1. Create profile with invalid email:
   ```bash
   POST http://localhost:3000/profiles
   Authorization: Bearer <JWT_TOKEN>
   {
     "email": "invalid-email"
   }
   ```
   **Expected:** 400 Bad Request

2. Create address with invalid data:
   ```bash
   POST http://localhost:3000/profiles/me/addresses
   Authorization: Bearer <JWT_TOKEN>
   {
     "street": "",
     "city": "A".repeat(101)
   }
   ```
   **Expected:** 400 Bad Request

## Step 9: Integration Tests
1. Create order with profile address:
   ```bash
   POST http://localhost:3000/orders
   Authorization: Bearer <JWT_TOKEN>
   {
     "shippingAddressId": "1",
     "items": [
       {
         "productId": "1",
         "variantId": "1",
         "quantity": 2
       }
     ]
   }
   ```

2. Verify address validation in order creation

## Step 10: Cleanup Tests
1. Delete address:
   ```bash
   DELETE http://localhost:3000/profiles/me/addresses/2
   Authorization: Bearer <JWT_TOKEN>
   ```

2. Delete profile:
   ```bash
   DELETE http://localhost:3000/profiles/me
   Authorization: Bearer <JWT_TOKEN>
   ```

3. Verify soft delete (data still exists in database but marked as deleted)

## Test Scenarios Summary

### ✅ Basic Profile Operations
- [ ] Create profile
- [ ] Get profile
- [ ] Update profile
- [ ] Delete profile (soft delete)

### ✅ Address Management
- [ ] Create address
- [ ] Get addresses
- [ ] Update address
- [ ] Delete address
- [ ] Set default address
- [ ] Get default address

### ✅ Admin Functionality
- [ ] Search profiles
- [ ] Get profile statistics
- [ ] Manage any user's profile
- [ ] Manage any user's addresses

### ✅ Error Handling
- [ ] Duplicate profile creation
- [ ] Non-existent resource access
- [ ] Invalid data validation
- [ ] Authorization checks

### ✅ Data Integrity
- [ ] Profile-user relationship
- [ ] Address-profile relationship
- [ ] Default address uniqueness
- [ ] Soft delete functionality

## Expected Database State After Tests

### Profiles Table
```sql
SELECT * FROM profiles WHERE deleted_at IS NULL;
```

### Addresses Table
```sql
SELECT * FROM addresses WHERE deleted_at IS NULL;
```

## Performance Considerations
- Profile lookups should be fast (indexed by userId)
- Address queries should be efficient (indexed by profileId)
- Bulk operations should handle multiple profiles
- Search functionality should use proper indexing

## Security Considerations
- JWT token validation on all endpoints
- Admin role verification for admin endpoints
- User data isolation (users can only access their own data)
- Input validation and sanitization
- SQL injection prevention through TypeORM 