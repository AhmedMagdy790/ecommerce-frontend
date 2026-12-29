export interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
  error?: string;
  error_description?: string;
}

export interface GoogleCodeResponse {
  code?: string;
  scope?: string;
  state?: string;
  error?: string;
  error_description?: string;
}

export type GoogleErrorType =
  | "popup_failed_to_open"
  | "popup_closed"
  | "unknown";

export interface GoogleCallbackError {
  type?: GoogleErrorType | string;
  message?: string;
}

export interface GoogleTokenClient {
  requestAccessToken: (overrideConfig?: {
    prompt?: "" | "none" | "consent" | "select_account";
    hint?: string;
  }) => void;
}

export interface GoogleCodeClient {
  requestCode: () => void;
}

export interface GoogleCredentialResponse {
  credential: string;
  select_by?: string;
  client_id?: string;
}

export interface GoogleIdInitializeConfig {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  nonce?: string;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
  use_fedcm_for_button?: boolean;
  itp_support?: boolean;
  ux_mode?: "popup" | "redirect";
  login_uri?: string;
  context?: "signin" | "signup" | "use";
}

export interface GoogleButtonOptions {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signup";
  shape?: "rectangular" | "pill" | "circle" | "square";
  width?: number;
  logo_alignment?: "left" | "center";
  locale?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: GoogleIdInitializeConfig) => void;
          prompt: (
            momentListener?: (notification: {
              isDisplayMoment: () => boolean;
              isDisplayed: () => boolean;
              isNotDisplayed: () => boolean;
              getNotDisplayedReason: () => string;
              isSkippedMoment: () => boolean;
              getSkippedReason: () => string;
              isDismissedMoment: () => boolean;
              getDismissedReason: () => string;
            }) => void,
          ) => void;
          renderButton: (parent: HTMLElement, options: GoogleButtonOptions) => void;
          cancel: () => void;
          disableAutoSelect: () => void;
          revoke: (
            hint: string,
            done: (response: { successful: boolean; error?: string }) => void,
          ) => void;
        };
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleTokenResponse) => void;
            error_callback?: (error: GoogleCallbackError) => void;
          }) => GoogleTokenClient;
          initCodeClient: (config: {
            client_id: string;
            scope: string;
            ux_mode?: "popup" | "redirect";
            redirect_uri?: string;
            state?: string;
            callback: (response: GoogleCodeResponse) => void;
            error_callback?: (error: GoogleCallbackError) => void;
          }) => GoogleCodeClient;
        };
      };
    };
  }
}