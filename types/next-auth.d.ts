import { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id?: string;
            role?: string;
        } & DefaultSession["user"];
    }

    interface User extends DefaultUser {
        role?: string;
    }

    interface Profile {
        picture?: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role?: string;
        email?: string;
        name?: string | null;
        picture?: string | null;
    }
}
