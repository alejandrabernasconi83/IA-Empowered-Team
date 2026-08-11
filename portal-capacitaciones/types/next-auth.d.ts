import type { DefaultSession } from "next-auth";
import type { PortalRole } from "@/types/factorial";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      roles: PortalRole[];
      legajo?: number;
      equipoDirectoIds: number[];
      fullName?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    roles?: PortalRole[];
    legajo?: number;
    equipoDirectoIds?: number[];
    fullName?: string;
  }
}
