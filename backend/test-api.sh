#!/bin/bash

# Test Authentication API
echo "==================================="
echo "Testing Subscription Tracker API"
echo "==================================="
echo ""

# Test 1: Register a new user
echo "1. Testing User Registration..."
echo "POST /api/auth/register"
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }')

echo "Response:"
echo "$REGISTER_RESPONSE" | jq '.' 2>/dev/null || echo "$REGISTER_RESPONSE"
echo ""

# Extract token from register response
TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.token' 2>/dev/null)

if [ "$TOKEN" != "null" ] && [ -n "$TOKEN" ]; then
    echo "✅ Registration successful! Token received."
    echo "Token: ${TOKEN:0:50}..."
else
    echo "❌ Registration failed or token not found"
fi

echo ""
echo "-----------------------------------"
echo ""

# Test 2: Login with the same user
echo "2. Testing User Login..."
echo "POST /api/auth/login"
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }')

echo "Response:"
echo "$LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
echo ""

# Extract token from login response
LOGIN_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token' 2>/dev/null)

if [ "$LOGIN_TOKEN" != "null" ] && [ -n "$LOGIN_TOKEN" ]; then
    echo "✅ Login successful! Token received."
    echo "Token: ${LOGIN_TOKEN:0:50}..."
else
    echo "❌ Login failed or token not found"
fi

echo ""
echo "-----------------------------------"
echo ""

# Test 3: Try to login with wrong password
echo "3. Testing Login with Wrong Password..."
echo "POST /api/auth/login (should fail)"
WRONG_LOGIN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "wrongpassword"
  }')

echo "Response:"
echo "$WRONG_LOGIN" | jq '.' 2>/dev/null || echo "$WRONG_LOGIN"

if echo "$WRONG_LOGIN" | grep -q "error\|401\|403\|Bad credentials"; then
    echo "✅ Correctly rejected wrong password"
else
    echo "⚠️  Unexpected response for wrong password"
fi

echo ""
echo "-----------------------------------"
echo ""

# Test 4: Try to access protected endpoint without token
echo "4. Testing Access Without Token (should fail)..."
echo "This will be tested once we have protected endpoints"
echo ""

echo "==================================="
echo "API Tests Complete!"
echo "==================================="
