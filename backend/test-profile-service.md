# Profile Service Test Plan

## Overview
The profile service provides comprehensive user profile and address management functionality for the e-commerce platform.

## Architecture
```
Client → API Gateway → Profile Service (Redis)
```

## Database Setup
1. Create database: `profile_service`
2. Tables will be auto-created by TypeORM synchronize

## Prerequisites
1. Start MySQL database
2. Start Redis server (`redis-server`)
3. Start the profile service: `npm run start:dev:profile`
4. Start the API gateway: `npm run start:dev:api-gateway`

## Service Endpoints

### User Profile Management

#### 1. Create Profile
- **URL**: `POST /profiles`
- **Auth**: Required
- **Body**:
```json
{
  "fullName": "John Doe",
  "email": "john.doe@example.com",
  "phone": "+1234567890"
}
```

#### 2. Get My Profile
- **URL**: `GET /profiles/me`
- **Auth**: Required

#### 3. Get My Profile with Addresses
- **URL**: `GET /profiles/me/with-addresses`
- **Auth**: Required

#### 4. Update My Profile
- **URL**: `PATCH /profiles/me`
- **Auth**: Required
- **Body**: Partial update fields

#### 5. Delete My Profile
- **URL**: `DELETE /profiles/me`
- **Auth**: Required

### Admin Profile Management

#### 6. Get User Profile (Admin)
- **URL**: `GET /profiles/:userId`
- **Auth**: Required (Admin)

#### 7. Get User Profile with Addresses (Admin)
- **URL**: `GET /profiles/:userId/with-addresses`
- **Auth**: Required (Admin)

#### 8. Update User Profile (Admin)
- **URL**: `PATCH /profiles/:userId`
- **Auth**: Required (Admin)

#### 9. Delete User Profile (Admin)
- **URL**: `DELETE /profiles/:userId`
- **Auth**: Required (Admin)

#### 10. Search Profiles (Admin)
- **URL**: `GET /profiles?q=john`
- **Auth**: Required (Admin)

#### 11. Get Profile Statistics (Admin)
- **URL**: `GET /profiles/stats`
- **Auth**: Required (Admin)

### Address Management

#### 12. Create Address
- **URL**: `POST /profiles/me/addresses`
- **Auth**: Required
- **Body**:
```json
{
  "street": "123 Main St",
  "city": "New York",
  "zip": "10001",
  "country": "USA",
  "isDefault": true
}
```

#### 13. Get My Addresses
- **URL**: `GET /profiles/me/addresses`
- **Auth**: Required

#### 14. Get My Address
- **URL**: `GET /profiles/me/addresses/:addressId`
- **Auth**: Required

#### 15. Update My Address
- **URL**: `PATCH /profiles/me/addresses/:addressId`
- **Auth**: Required
- **Body**: Partial update fields

#### 16. Delete My Address
- **URL**: `DELETE /profiles/me/addresses/:addressId`
- **Auth**: Required

#### 17. Set Default Address
- **URL**: `POST /profiles/me/addresses/:addressId/set-default`
- **Auth**: Required

#### 18. Get Default Address
- **URL**: `GET /profiles/me/addresses/default`
- **Auth**: Required

### Admin Address Management

#### 19. Get User Addresses (Admin)
- **URL**: `GET /profiles/:userId/addresses`
- **Auth**: Required (Admin)

#### 20. Get User Address (Admin)
- **URL**: `GET /profiles/:userId/addresses/:addressId`
- **Auth**: Required (Admin)

#### 21. Update User Address (Admin)
- **URL**: `PATCH /profiles/:userId/addresses/:addressId`
- **Auth**: Required (Admin)

#### 22. Delete User Address (Admin)
- **URL**: `DELETE /profiles/:userId/addresses/:addressId`
- **Auth**: Required (Admin)

## Test Scenarios

### 1. Profile Creation Tests
- Create profile with all fields
- Create profile with partial fields
- Try to create duplicate profile (should fail)
- Create profile with invalid email format
- Create profile with invalid phone format

### 2. Profile Retrieval Tests
- Get own profile
- Get profile with addresses
- Get non-existent profile (should fail)
- Get profile as admin for any user
- Get profile as non-admin for other user (should fail)

### 3. Profile Update Tests
- Update profile fields
- Update profile with invalid data
- Update non-existent profile (should fail)
- Update profile as admin
- Update profile as non-admin for other user (should fail)

### 4. Profile Deletion Tests
- Delete own profile
- Delete profile as admin
- Delete non-existent profile (should fail)
- Verify soft delete (data not actually removed)

### 5. Address Management Tests
- Create address with all fields
- Create address with partial fields
- Create first address (should be default)
- Create multiple addresses
- Set address as default
- Update address fields
- Delete address
- Delete default address (should set another as default)

### 6. Address Validation Tests
- Create address for non-existent profile (should fail)
- Update non-existent address (should fail)
- Delete non-existent address (should fail)
- Set non-existent address as default (should fail)

### 7. Admin Functionality Tests
- Search profiles by name/email/phone
- Get profile statistics
- Manage any user's profile
- Manage any user's addresses
- Access admin endpoints without admin role (should fail)

### 8. Data Integrity Tests
- Profile-user relationship integrity
- Address-profile relationship integrity
- Default address uniqueness per profile
- Soft delete functionality
- Data validation and sanitization

## Integration Tests

### 1. Order Service Integration
- Use profile addresses for shipping
- Validate address belongs to user during order creation
- Update address information

### 2. Auth Service Integration
- Profile creation after user registration
- Profile validation during authentication
- User profile synchronization

### 3. Cart Service Integration
- Use profile information for cart operations
- Address validation for delivery options

## Error Handling Tests
- Invalid profile data format
- Invalid address data format
- Database connection errors
- Service communication errors
- Authorization errors
- Validation errors

## Performance Tests
- Handle multiple concurrent profile operations
- Efficient profile and address lookups
- Database query optimization
- Bulk profile operations

## Security Tests
- Admin-only endpoint protection
- User data isolation
- Input validation and sanitization
- SQL injection prevention
- Authorization checks

## Test Data Setup

### Sample Users
```json
[
  {
    "id": "1",
    "email": "john.doe@example.com",
    "password": "password123"
  },
  {
    "id": "2", 
    "email": "jane.smith@example.com",
    "password": "password123"
  }
]
```

### Sample Profiles
```json
[
  {
    "userId": "1",
    "fullName": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890"
  },
  {
    "userId": "2",
    "fullName": "Jane Smith", 
    "email": "jane.smith@example.com",
    "phone": "+1987654321"
  }
]
```

### Sample Addresses
```json
[
  {
    "profileId": "1",
    "street": "123 Main St",
    "city": "New York",
    "zip": "10001",
    "country": "USA",
    "isDefault": true
  },
  {
    "profileId": "1",
    "street": "456 Oak Ave",
    "city": "Los Angeles", 
    "zip": "90210",
    "country": "USA",
    "isDefault": false
  }
]
```

## Expected Responses

### Successful Profile Creation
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

### Profile with Addresses
```json
{
  "profile": {
    "id": "1",
    "userId": "1",
    "fullName": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890"
  },
  "addresses": [
    {
      "id": "1",
      "profileId": "1",
      "street": "123 Main St",
      "city": "New York",
      "zip": "10001",
      "country": "USA",
      "isDefault": true
    }
  ]
}
```

### Profile Statistics
```json
{
  "totalProfiles": 100,
  "profilesWithAddresses": 75,
  "profilesWithCompleteInfo": 60
}
```

## Monitoring and Logging
- Track profile creation and update patterns
- Monitor address management operations
- Log admin actions for audit trail
- Alert on unusual profile activities
- Performance metrics for profile operations
- Data integrity monitoring 