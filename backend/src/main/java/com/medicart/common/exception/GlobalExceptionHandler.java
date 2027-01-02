package com.medicart.common.exception;

import com.medicart.common.filter.RequestIdFilter;

import org.jspecify.annotations.Nullable;
import org.slf4j.MDC;
import org.springframework.http.*;
import org.springframework.validation.FieldError;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.net.URI;
import java.util.List;
import java.util.Locale;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private record ValidationErrors(String field, String message) {}

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Object> handleApiException(ApiException ex, WebRequest request) {
        return respond(ex.getCode(), ex.getMessage(), List.of(), new HttpHeaders(), request);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleUnexpectedException(Exception ex, WebRequest request) {
        logger.error("Unexpected error", ex);
        return respond(
                ErrorCode.INTERNAL_ERROR,
                "Something went wrong. Please try again",
                List.of(),
                new HttpHeaders(),
                request);
    }

    @ExceptionHandler(RateLimitedException.class)
    public ResponseEntity<Object> handleRateLimitedException(RateLimitedException ex, WebRequest request){
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.RETRY_AFTER, String.valueOf(ex.getRetryAfterSeconds()));
        return respond(ErrorCode.RATE_LIMITED,ex.getMessage(),List.of(),headers,request);
    }

    @ExceptionHandler(OtpInvalidException.class)
    public ResponseEntity<Object> handleOtpInvalid(OtpInvalidException ex, WebRequest request) {
        ResponseEntity<Object> response =
                respond(ex.getCode(), ex.getMessage(), List.of(), new HttpHeaders(), request);
        if (response.getBody() instanceof ProblemDetail problem) {
            problem.setProperty("attemptsRemaining", ex.getAttemptsRemaining());
        }
        return response;
    }


    /**
     * Internal handler method that all others in this class delegate to, for common handling, and
     * for the creation of a {@link ResponseEntity}.
     *
     * <p>The default implementation does the following:
     *
     * <ul>
     *   <li>return {@code null} if response is already committed
     *   <li>set the {@code "jakarta.servlet.error.exception"} request attribute if the response
     *       status is 500 (INTERNAL_SERVER_ERROR) and there is nobody.
     *   <li>record the exception as the error of the current HTTP server observation, if any, when
     *       the response status is a 5xx server error, since it signals a server failure.
     *       Exceptions resulting in other statuses, for example, 4xx client errors, are not
     *       recorded as errors.
     *   <li>extract the {@link ErrorResponse#getBody() body} from {@link ErrorResponse} exceptions,
     *       if the {@code body} is {@code null}.
     * </ul>
     *
     * @param ex the exception to handle
     * @param body the body to use for the response
     * @param headers the headers to use for the response
     * @param statusCode the status code to use for the response
     * @param request the current request
     * @return a {@code ResponseEntity} for the response to use, possibly {@code null} when the
     *     response is already committed
     */
    @Override
    protected @Nullable ResponseEntity<Object> handleExceptionInternal(
            Exception ex,
            @Nullable Object body,
            HttpHeaders headers,
            HttpStatusCode statusCode,
            WebRequest request) {
        ErrorCode errorCode =
                switch (statusCode.value()) {
                    case 404 -> ErrorCode.NOT_FOUND;
                    case 405 -> ErrorCode.METHOD_NOT_ALLOWED;
                    case 415 -> ErrorCode.UNSUPPORTED_MEDIA_TYPE;
                    default ->
                            statusCode.is5xxServerError()
                                    ? ErrorCode.INTERNAL_ERROR
                                    : ErrorCode.MALFORMED_REQUEST;
                };

        if(errorCode == ErrorCode.INTERNAL_ERROR){
            logger.error("Spring could not handle the request", ex);
        }

        return respond(errorCode, errorCode.getTitle(), List.of(), headers, request);
    }

    /**
     * Customize the handling of {@link MethodArgumentNotValidException}.
     *
     * <p>This method delegates to {@link #handleExceptionInternal}.
     *
     * @param ex the exception to handle
     * @param headers the headers to be written to the response
     * @param status the selected response status
     * @param request the current request
     * @return a {@code ResponseEntity} for the response to use, possibly {@code null} when the
     *     response is already committed
     */
    @Override
    protected @Nullable ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request) {

        List<ValidationErrors> errors =
                ex.getBindingResult().getFieldErrors().stream()
                        .map(this::toValidationError)
                        .toList();

        return respond(
                ErrorCode.VALIDATION_FAILED,
                "One or more fields are invalid",
                errors,
                headers,
                request);
    }

    private ValidationErrors toValidationError(FieldError error) {
        return new ValidationErrors(error.getField(), error.getDefaultMessage());
    }

    private ResponseEntity<Object> respond(
            ErrorCode errorCode,
            String details,
            List<ValidationErrors> validationErrors,
            HttpHeaders httpHeaders,
            WebRequest request) {

        String slug = errorCode.name().toLowerCase(Locale.ROOT).replace("_", "-");
        String path = ((ServletWebRequest) request).getRequest().getRequestURI();

        ProblemDetail problemDetail =
                ProblemDetail.forStatusAndDetail(errorCode.getStatus(), details);

        problemDetail.setType(URI.create("https://medicart.test/problems/" + slug));
        problemDetail.setTitle(errorCode.getTitle());
        problemDetail.setInstance(URI.create(path));
        problemDetail.setProperty("code", errorCode.name());
        problemDetail.setProperty("requestId", MDC.get(RequestIdFilter.MDC_KEY));
        problemDetail.setProperty("errors", validationErrors);

        return ResponseEntity.status(errorCode.getStatus())
                .headers(httpHeaders)
                .contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .body(problemDetail);
    }
}
