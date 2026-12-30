package com.medicart.common.exception;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.*;

@WebMvcTest(controllers = GlobalExceptionHandlerTest.FailingController.class)
@Import(GlobalExceptionHandlerTest.FailingController.class)
class GlobalExceptionHandlerTest {

    @Autowired private MockMvc mockMvc;

    @Test
    void apiExceptionReturnItsOwnCode() throws Exception {
        mockMvc.perform(get("/test/api-error"))
                .andExpect(status().isConflict())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(header().exists("X-Request-ID"))
                .andExpect(jsonPath("$.code").value(ErrorCode.EMAIL_ALREADY_REGISTERED.toString()))
                .andExpect(jsonPath("$.detail").value("Email already registered"))
                .andExpect(jsonPath("$.instance").value("/test/api-error"))
                .andExpect(jsonPath("$.requestId").isNotEmpty());
    }

    @Test
    void unexpectedExceptionHidesTheRealMessage() throws Exception {

        mockMvc.perform(get("/test/bug"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value(ErrorCode.INTERNAL_ERROR.toString()))
                .andExpect(jsonPath("$.detail").value("Something went wrong. Please try again"));
    }

    @Test
    void invalidFieldIsListedInError() throws Exception {
        mockMvc.perform(
                        post("/test/body")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"name\": \"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(ErrorCode.VALIDATION_FAILED.toString()))
                .andExpect(jsonPath("$.errors[0].field").value("name"))
                .andExpect(jsonPath("$.errors[0].message").value("Enter a valid name"));
    }

    @RestController
    static class FailingController {

        record TestBody(@NotBlank(message = "Enter a valid name") String name) {}

        @GetMapping("/test/api-error")
        public void apiError() {
            throw new ApiException(ErrorCode.EMAIL_ALREADY_REGISTERED, "Email already registered");
        }

        @GetMapping("/test/bug")
        public void testBug() {
            throw new NullPointerException("Null pointer exception");
        }

        @PostMapping("/test/body")
        public void testBody(@Valid @RequestBody TestBody body) {
            // this only trigger bean validation
        }
    }
}
