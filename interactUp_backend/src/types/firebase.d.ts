import type { DecodedIdToken } from "firebase-admin/auth";

declare global {
  namespace Express {
    interface Request {
      firebaseIdentity?: DecodedIdToken;
    }
  }
}

export {};
