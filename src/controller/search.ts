import Product from "../models/Product.js";
import { Request, Response } from "express";

export const searchProducts = async (req: Request, res: Response) => {
  try {
    const { q, page = "1", limit = "10" } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        businessAction: "ProductDiscoveryError",
        message: "Search query (q) is required",
      });
    }

    const pageNumber = parseInt(page as string);
    const pageSize = parseInt(limit as string);
    const skip = (pageNumber - 1) * pageSize;

    const [items, total] = await Promise.all([
      Product.find(
        { $text: { $search: q as string } },
        { score: { $meta: "textScore" } }
      )
        .sort({ score: { $meta: "textScore" } })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Product.countDocuments({ $text: { $search: q as string } }),
    ]);

    return res.json({
      success: true,
      businessAction: "ProductDiscoveryResult",
      totalResults: total,
      totalPages: Math.ceil(total / pageSize),
      currentPage: pageNumber,
      pageSize,
      items,
    });
  } catch (error) {
    console.error("Search error:", error);
    return res.status(500).json({
      success: false,
      businessAction: "ProductDiscoveryFailure",
      message: "Search service crashed",
    });
  }
};

// =========================
// Autocomplete / Suggest
// =========================
export const suggestProducts = async (req: Request, res: Response) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        businessAction: "ProductSuggestError",
        message: "Query parameter 'q' is required",
      });
    }

    const keyword = String(q).trim();

    // Prefix regex: يبدأ بالكلمة المدخلة، case-insensitive
    const regex = new RegExp(`^${keyword}`, "i");

    // نرجع فقط العنوان والسعر، ونحدد عدد النتائج
    const suggestions = await Product.find(
      { title: regex },
      { title: 1, price: 1 }
    )
      .limit(6) // عدد الاقتراحات
      .lean();

    return res.json({
      success: true,
      businessAction: "ProductSearchSuggestions",
      suggestions,
    });
  } catch (error) {
    console.error("Suggest error:", error);
    return res.status(500).json({
      success: false,
      businessAction: "ProductSuggestFailure",
      message: "Suggest service crashed",
    });
  }
};