# وثائق واجهة برمجة تطبيقات البحث (Search API Documentation)

## مقدمة
هذه الوثائق تشرح كيفية تواصل واجهة الأمامية (React و Flutter) مع نقاط النهاية البحث للخلفية في مشروع Pawsh. النقاط المتاحة تسمح بتنفيذ عمليات البحث الكاملة والتوصيات التلقائية.

## نقاط النهاية المتاحة
جميع النقاط تتبع المسار الأساسي: `https://pawsh-pets-back-end-api.vercel.app/api` (استبدل PORT بمنفذ الخلفية الحقيقي)

### 1. نقطة النهاية للتوصيات التلقائية (Autocomplete Suggestions)
- **المسار**: `/search/suggest`
- **الطريقة**: GET
- **معلمات الطلب (Query Params)**:
  - `q` (مطلوب): النص الذي يبحث عنه المستخدم (مثال: "dry food")
- **استجابة النجاح**:
  ```json
  {
    "success": true,
    "businessAction": "ProductSearchSuggestions",
    "suggestions": [
      { "_id": "...", "title": "...", "price": ... }
    ]
  }
  ```
- **استجابة الخطأ**:
  ```json
  {
    "success": false,
    "businessAction": "ProductSuggestError",
    "message": "Query parameter 'q' is required"
  }
  ```

### 2. نقطة النهاية للبحث الكامل (Full Search)
- **المسار**: `/search`
- **الطريقة**: GET
- **معلمات الطلب (Query Params)**:
  - `q` (مطلوب): النص الذي يبحث عنه المستخدم
  - `page` (اختياري): رقم الصفحة (القيمة الافتراضية: 1)
  - `limit` (اختياري): عدد النتائج لكل صفحة (القيمة الافتراضية: 10)
- **استجابة النجاح**:
  ```json
  {
    "success": true,
    "businessAction": "ProductDiscoveryResult",
    "totalResults": ...,
    "totalPages": ...,
    "currentPage": ...,
    "pageSize": ...,
    "items": [
      { "_id": "...", "title": "...", "description": "...", "price": ..., "image": "..." }
    ]
  }
  ```
- **استجابة الخطأ**:
  ```json
  {
    "success": false,
    "businessAction": "ProductDiscoveryError",
    "message": "Search query (q) is required"
  }
  ```

## أمثلة للتواصل من الواجهة الأمامية

### مثال لـ React (باستخدام axios)
```javascript
import axios from 'axios';

// طلب توصيات تلقائية
const fetchSuggestions = async (query) => {
  try {
    const response = await axios.get('https://pawsh-pets-back-end-api.vercel.app/api/search/suggest', {
      params: { q: query }
    });
    return response.data.suggestions;
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    return [];
  }
};

// طلب بحث كامل
const fetchSearchResults = async (query, page = 1, limit = 10) => {
  try {
    const response = await axios.get('https://pawsh-pets-back-end-api.vercel.app/api/search', {
      params: { q: query, page, limit }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching search results:', error);
    return null;
  }
};
```

### مثال لـ Flutter (باستخدام حزمة http)
```dart
import 'dart:convert';
import 'package:http/http.dart' as http;

// طلب توصيات تلقائية
Future<List<dynamic>> fetchSuggestions(String query) async {
  final response = await http.get(
    Uri.parse('https://pawsh-pets-back-end-api.vercel.app/api/search/suggest?q=$query'),
  );
  if (response.statusCode == 200) {
    final data = json.decode(response.body);
    return data['suggestions'];
  } else {
    throw Exception('Failed to load suggestions');
  }
}

// طلب بحث كامل
Future<dynamic> fetchSearchResults(String query, {int page = 1, int limit = 10}) async {
  final response = await http.get(
    Uri.parse('https://pawsh-pets-back-end-api.vercel.app/api/search?q=$query&page=$page&limit=$limit'),
  );
  if (response.statusCode == 200) {
    return json.decode(response.body);
  } else {
    throw Exception('Failed to load search results');
  }
}
```