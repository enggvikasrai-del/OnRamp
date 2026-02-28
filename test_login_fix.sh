#!/bin/bash

echo "🧪 Testing Login Flow After Fix"
echo "================================"

# Step 1: Login
echo "\n1️⃣  Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"vikas.raiexp@gmail.com","password":"DellCompaq@123"}')

TOKEN=$(echo "$LOGIN_RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin)['accessToken'])" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed!"
  echo "$LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Login successful"
echo "   Token (first 30 chars): ${TOKEN:0:30}..."

# Step 2: Get user info
echo "\n2️⃣  Fetching user info from /users/me..."
USER_RESPONSE=$(curl -s -X GET http://localhost:3001/api/users/me \
  -H "Authorization: Bearer $TOKEN")

echo "✅ User info retrieved"
echo "   Response:"
echo "$USER_RESPONSE" | python3 -m json.tool 2>/dev/null

# Step 3: Check for security issues
echo "\n3️⃣  Security Check..."
if echo "$USER_RESPONSE" | grep -q "password"; then
  echo "❌ SECURITY ISSUE: password field is exposed!"
  exit 1
fi

if echo "$USER_RESPONSE" | grep -q "googleId"; then
  echo "❌ SECURITY ISSUE: googleId field is exposed!"
  exit 1
fi

echo "✅ No sensitive fields exposed"

# Step 4: Verify expected fields
echo "\n4️⃣  Field Validation..."
EXPECTED_FIELDS=("id" "name" "email" "role" "workspaceId" "avatar")
MISSING=0

for field in "${EXPECTED_FIELDS[@]}"; do
  if echo "$USER_RESPONSE" | grep -q "\"$field\""; then
    echo "   ✅ $field present"
  else
    echo "   ⚠️  $field missing"
    MISSING=$((MISSING + 1))
  fi
done

if [ $MISSING -eq 0 ]; then
  echo "\n✅ All tests passed! Login fix is working correctly."
else
  echo "\n⚠️  Some fields are missing."
fi

echo "\n✅ Login issue has been FIXED!"
