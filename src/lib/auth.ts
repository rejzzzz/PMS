import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: true,
        }),
    ],
    callbacks: {
        async signIn({ user, account, profile }: any) {
            // Validate email domain
            const email = (user.email || profile?.email || "").toLowerCase();

            try {
                const dbConnect = (await import("@/lib/dbConnect")).default;
                const Admin = (await import("@/models/Admin")).default;

                await dbConnect();
                const isAdmin = await Admin.findOne({ email });

                // Admin-only access
                return !!isAdmin;
            } catch (error) {
                console.error("Error during sign in:", error);
                return false;
            }
        },

        async jwt({ token, account, profile, user }: any) {
            // On initial sign-in, capture user info
            if (account && user) {
                const email = (
                    user.email ||
                    profile?.email ||
                    ""
                ).toLowerCase();

                token.email = email;
                token.name = user.name || profile?.name;
                token.picture = user.image || profile?.picture;
            }

            // Always check admin status on every token refresh
            // This ensures admins with @iiits.in emails get the correct role,
            // and also picks up newly added/removed admins
            if (token.email) {
                try {
                    const dbConnect = (await import("@/lib/dbConnect")).default;
                    const Admin = (await import("@/models/Admin")).default;

                    await dbConnect();
                    const isAdmin = await Admin.findOne({ email: token.email });

                    if (isAdmin) {
                        token.role = "admin";
                    } else {
                        token.role = "unauthorized";
                    }
                } catch (error) {
                    console.error("Error setting user role:", error);
                    // On DB error, preserve previously determined role if available.
                    if (!token.role) {
                        token.role = "unauthorized";
                    }
                }
            }

            return token;
        },

        async session({ session, token }: any) {
            if (session.user) {
                session.user.role = token.role || "unauthorized";
                session.user.id = token.sub;
            }
            return session;
        },

        async redirect({ url, baseUrl }: { url: string; baseUrl: string }) {
            // If the url is relative, prefix it with the base url
            if (url.startsWith("/")) return `${baseUrl}${url}`;
            // If the url is on the same origin, allow it
            if (new URL(url).origin === baseUrl) return url;
            // Default to /admin for authenticated users
            return `${baseUrl}/admin`;
        },
    },

    pages: {
        signIn: "/login",
        error: "/login",
    },

    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },

    jwt: {
        secret: process.env.NEXTAUTH_SECRET,
    },

    secret: process.env.NEXTAUTH_SECRET,
};
