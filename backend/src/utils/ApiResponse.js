class ApiResponse {
  static success(res, { statusCode = 200, data = {}, message = "OK" }) {
    return res.status(statusCode).json({
      success: true,
      message,
      ...(data && typeof data === "object" ? data : { data }),
    });
  }
}

export default ApiResponse;
