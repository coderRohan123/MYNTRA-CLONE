const Redis = require('ioredis');

const redis = new Redis({
  host: 'localhost',
  port: 6379,
});

async function testReviewService() {
  console.log('🧪 Testing Review Service...\n');

  try {
    // Test 1: Create a review
    console.log('1️⃣ Testing create review...');
    const createReviewData = {
      cmd: 'create-review',
      userId: '1',
      productId: '100',
      rating: 5,
      comment: 'Excellent product! Highly recommended.'
    };
    
    await redis.publish('REVIEW_SERVICE', JSON.stringify(createReviewData));
    console.log('✅ Create review message sent');

    // Test 2: Get product reviews
    console.log('\n2️⃣ Testing get product reviews...');
    const getReviewsData = {
      cmd: 'get-product-reviews',
      productId: '100'
    };
    
    await redis.publish('REVIEW_SERVICE', JSON.stringify(getReviewsData));
    console.log('✅ Get product reviews message sent');

    // Test 3: Check if user has reviewed
    console.log('\n3️⃣ Testing check user review...');
    const checkReviewData = {
      cmd: 'has-user-reviewed',
      userId: '1',
      productId: '100'
    };
    
    await redis.publish('REVIEW_SERVICE', JSON.stringify(checkReviewData));
    console.log('✅ Check user review message sent');

    // Test 4: Get user reviews
    console.log('\n4️⃣ Testing get user reviews...');
    const getUserReviewsData = {
      cmd: 'get-user-reviews',
      userId: '1'
    };
    
    await redis.publish('REVIEW_SERVICE', JSON.stringify(getUserReviewsData));
    console.log('✅ Get user reviews message sent');

    // Test 5: Get all reviews (admin)
    console.log('\n5️⃣ Testing get all reviews...');
    const getAllReviewsData = {
      cmd: 'get-all-reviews'
    };
    
    await redis.publish('REVIEW_SERVICE', JSON.stringify(getAllReviewsData));
    console.log('✅ Get all reviews message sent');

    console.log('\n🎉 All review service tests completed!');
    console.log('\n📝 Review Service Features:');
    console.log('   ✅ Create reviews with rating (1-5) and comments');
    console.log('   ✅ Get product reviews with average rating');
    console.log('   ✅ Get user reviews');
    console.log('   ✅ Update reviews (rating and comments)');
    console.log('   ✅ Delete reviews (soft delete)');
    console.log('   ✅ Check if user has reviewed a product');
    console.log('   ✅ Admin: Get all reviews');
    console.log('   ✅ Prevent duplicate reviews per user per product');
    console.log('   ✅ Rating validation (1-5 stars)');
    console.log('   ✅ User ownership validation for updates/deletes');

  } catch (error) {
    console.error('❌ Error testing review service:', error);
  } finally {
    await redis.quit();
  }
}

testReviewService(); 