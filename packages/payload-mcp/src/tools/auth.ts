/**
 * Auth tools (5): login, me, refresh, forgot password, reset password
 */

import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { mcpError, mcpSuccess } from "@cmsmcp/shared";
import type { PayloadClient } from "../api/client.js";
import {
  AuthLoginSchema,
  AuthMeSchema,
  AuthRefreshSchema,
  AuthForgotPasswordSchema,
  AuthResetPasswordSchema,
} from "../schemas/index.js";

export function registerAuthTools(server: McpServer, client: PayloadClient): void {
  // ─── 1. payload_login ─────────────────────────────────────────────
  server.tool(
    "payload_login",
    "Authenticate a user with email and password. Returns JWT token and user data.",
    AuthLoginSchema.shape,
    async (params) => {
      try {
        const { collection, email, password } = AuthLoginSchema.parse(params);
        const result = await client.login(collection, { email, password });
        return mcpSuccess({
          ...result,
          message: `Logged in as ${email}`,
        });
      } catch (error) {
        return mcpError(error, "payload_login");
      }
    },
  );

  // ─── 2. payload_me ────────────────────────────────────────────────
  server.tool(
    "payload_me",
    "Get the currently authenticated user's data and token.",
    AuthMeSchema.shape,
    async (params) => {
      try {
        const { collection } = AuthMeSchema.parse(params);
        const result = await client.me(collection);
        return mcpSuccess(result);
      } catch (error) {
        return mcpError(error, "payload_me");
      }
    },
  );

  // ─── 3. payload_refresh_token ─────────────────────────────────────
  server.tool(
    "payload_refresh_token",
    "Refresh the authentication token using the current JWT.",
    AuthRefreshSchema.shape,
    async (params) => {
      try {
        const { collection } = AuthRefreshSchema.parse(params);
        const result = await client.refreshToken(collection);
        return mcpSuccess({
          ...result,
          message: "Token refreshed",
        });
      } catch (error) {
        return mcpError(error, "payload_refresh_token");
      }
    },
  );

  // ─── 4. payload_forgot_password ───────────────────────────────────
  server.tool(
    "payload_forgot_password",
    "Request a password reset email for a user.",
    AuthForgotPasswordSchema.shape,
    async (params) => {
      try {
        const { collection, email } = AuthForgotPasswordSchema.parse(params);
        const result = await client.forgotPassword(collection, { email });
        return mcpSuccess({
          ...result,
          message: `Password reset email sent to ${email}`,
        });
      } catch (error) {
        return mcpError(error, "payload_forgot_password");
      }
    },
  );

  // ─── 5. payload_reset_password ────────────────────────────────────
  server.tool(
    "payload_reset_password",
    "Reset a user's password using a reset token.",
    AuthResetPasswordSchema.shape,
    async (params) => {
      try {
        const { collection, password, token } = AuthResetPasswordSchema.parse(params);
        const result = await client.resetPassword(collection, { password, token });
        return mcpSuccess({
          ...result,
          message: "Password reset successful",
        });
      } catch (error) {
        return mcpError(error, "payload_reset_password");
      }
    },
  );
}
