import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  
  //lets the login cookie travel between port 5173 and port 3000.
  fetchOptions: { credentials: "include" },
  plugins: [
    inferAdditionalFields({
    /*
    input: false means the client never sends role.
    required: false makes role optional in the type, so it is no longer demanded.
    I use both on purpose, so one of them is enough even if the other behaves differently in your version.
    profileCategory is required: true, the same as on the server.
    */ 
      user: {
        role: { type: "string", required: false, input: false },
        profileCategory: { type: "string", required: true },
      },
    }),
  ],
});