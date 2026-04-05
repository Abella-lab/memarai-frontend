from __future__ import annotations

from fastapi import HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


def _error_response(code: str, message: str, status_code: int, details: str | None = None) -> JSONResponse:
    payload: dict = {"error": {"code": code, "message": message}}
    if details:
        payload["error"]["details"] = details
    return JSONResponse(status_code=status_code, content=payload)


async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
    code = "HTTP_ERROR"
    if exc.status_code == 400:
        code = "BAD_REQUEST"
    elif exc.status_code == 401:
        code = "AUTH_INVALID_TOKEN"
    elif exc.status_code == 404:
        code = "NOT_FOUND"
    elif exc.status_code == 409:
        code = "CONFLICT"
    elif exc.status_code == 429:
        code = "RATE_LIMIT_EXCEEDED"

    message = str(exc.detail) if exc.detail else "Request failed"
    return _error_response(code=code, message=message, status_code=exc.status_code)


async def validation_exception_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    return _error_response(
        code="VALIDATION_ERROR",
        message="Request validation failed",
        status_code=422,
        details=str(exc.errors()),
    )


async def unhandled_exception_handler(_request: Request, _exc: Exception) -> JSONResponse:
    return _error_response(
        code="INTERNAL_SERVER_ERROR",
        message="Unexpected server error",
        status_code=500,
    )

